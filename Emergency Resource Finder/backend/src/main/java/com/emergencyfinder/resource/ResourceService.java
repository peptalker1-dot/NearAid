package com.emergencyfinder.resource;
import com.fasterxml.jackson.databind.JsonNode;
import java.time.Duration;
import java.util.*;
import org.slf4j.*;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClient;

@Service
public class ResourceService {
    private static final Logger log = LoggerFactory.getLogger(ResourceService.class);
    private static final Map<String,String> KINDS = Map.of("hospital","Hospital", "clinic","Clinic", "pharmacy","Pharmacy",
        "police","Police", "fire_station","Fire", "blood_bank","Blood bank", "blood_donation","Blood bank", "shelter","Shelter");
    private final ResourceRepository repository;
    private final RestClient http;

    ResourceService(ResourceRepository repository) {
        this.repository = repository;
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5));
        factory.setReadTimeout(Duration.ofSeconds(25));
        http = RestClient.builder().requestFactory(factory).defaultHeader("User-Agent", "EmergencyResourceFinder-portfolio/0.1").build();
    }
    /** Refreshes from OpenStreetMap, then searches PostGIS. Stored places are used if the refresh fails. */
    List<Place> nearby(double lat, double lon, int km) {
        try { refresh(lat, lon, km); }
        catch (Exception e) { log.warn("OpenStreetMap refresh failed: {}", e.getMessage()); }
        return repository.nearby(lat, lon, km);
    }
    private void refresh(double lat, double lon, int km) {
        String at = "(around:" + km * 1000 + "," + lat + "," + lon + ");";
        var form = new LinkedMultiValueMap<String,String>();
        form.add("data", "[out:json][timeout:20];(nwr[amenity~\"^(hospital|clinic|pharmacy|police|fire_station|blood_bank)$\"]" + at
            + "nwr[healthcare=blood_donation]" + at + "nwr[social_facility=shelter]" + at + ");out center;");
        JsonNode data = http.post().uri("https://overpass-api.de/api/interpreter")
            .contentType(MediaType.APPLICATION_FORM_URLENCODED).body(form).retrieve().body(JsonNode.class);
        for (JsonNode e : data.path("elements")) {
            JsonNode tags = e.path("tags"), point = e.has("center") ? e.get("center") : e;
            String category = null;
            for (String tag : new String[] {"amenity", "healthcare", "social_facility"})
                if (category == null) category = KINDS.get(tags.path(tag).asText(""));
            if (category == null || !point.has("lat")) continue;
            String phone = tags.path("phone").asText(tags.path("contact:phone").asText(null));
            repository.save(e.path("type").asText() + e.path("id").asText(), tags.path("name").asText("Unnamed " + category.toLowerCase()),
                category, phone, tags.path("opening_hours").asText(null), point.get("lat").asDouble(), point.get("lon").asDouble());
        }
    }
}
