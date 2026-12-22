package com.emergencyfinder.resource;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController @RequestMapping("/api/resources")
public class ResourceController {
    private final ResourceService service;
    ResourceController(ResourceService service) { this.service = service; }

    @GetMapping("/nearby")
    List<Place> nearby(@RequestParam double lat, @RequestParam double lon, @RequestParam(defaultValue = "5") int km) {
        if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && km >= 1 && km <= 25))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid location or distance");
        return service.nearby(lat, lon, km);
    }
}
