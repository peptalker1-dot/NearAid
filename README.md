Emergency Resource Finder

Find nearby hospitals, clinics, pharmacies, police stations, fire stations, blood banks and shelters.

This project does not dispatch help. In an emergency in India, call 112.

Features
Search by city or area, or use your current location
Choose a distance of 2, 5, 10 or 25 km
Results sorted by straight-line distance using PostGIS
Filter by category
3D ring view and list view
Call (when a number is listed), directions and saved places
Tech stack
Layer	Technology
Backend	Java 21, Spring Boot 3, Spring JDBC, Flyway
Database	PostgreSQL with PostGIS
Frontend	React, TypeScript, Tailwind CSS, Vite
Data	OpenStreetMap (Overpass and Nominatim)
DevOps	Docker Compose
How it works
The browser turns the area name into coordinates using Nominatim.
The Spring Boot API fetches nearby places from Overpass.
Places are saved in PostGIS, which returns up to 200 of the nearest.
Run locally

You need Docker Desktop and Node.js 20 or newer.

bash
docker compose up --build

In a second terminal:

bash
cd frontend
npm install
npm run dev

Open http://localhost:5173.

API

GET /api/resources/nearby?lat=21.25&lon=81.63&km=5

km accepts 1 to 25.

Project structure
backend/     Spring Boot API and database migration
frontend/    React application
docker-compose.yml
Planned
JWT login and user roles
Admin dashboard and resource verification
Automated tests and Swagger
Redis caching
Interactive map
Data notice

Place data © OpenStreetMap contributors. It is not verified and may be incomplete, so call before you travel.
