package com.emergencyfinder.resource;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class ResourceRepository {
    private final JdbcTemplate db;
    ResourceRepository(JdbcTemplate db) { this.db = db; }

    void save(String id, String name, String category, String phone, String hours, double lat, double lon) {
        db.update("""
            insert into resources(osm_id,name,category,phone,hours,location) values(?,?,?,?,?,ST_MakePoint(?,?)::geography)
            on conflict (osm_id) do update set name=excluded.name, category=excluded.category, phone=excluded.phone,
              hours=excluded.hours, location=excluded.location, fetched_at=now()""", id, name, category, phone, hours, lon, lat);
    }
    List<Place> nearby(double lat, double lon, int km) {
        return db.query("""
            select r.*, ST_Y(r.location::geometry) lat, ST_X(r.location::geometry) lon, ST_Distance(r.location, p.here)/1000 km
            from resources r, (select ST_MakePoint(?,?)::geography here) p
            where ST_DWithin(r.location, p.here, ?) order by km limit 200""",
            (rs, i) -> {
                double away = rs.getDouble("km");
                String hours = rs.getString("hours");
                return new Place(rs.getString("osm_id"), rs.getString("name"), rs.getString("category"), rs.getString("phone"),
                    hours == null ? "Hours not listed" : "Listed hours: " + hours,
                    rs.getDouble("lat"), rs.getDouble("lon"), away, String.format(Locale.ROOT, "%.1f km", away));
            }, lon, lat, km * 1000);
    }
}
