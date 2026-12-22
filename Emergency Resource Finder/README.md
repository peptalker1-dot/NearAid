# Emergency Resource Finder
Java 21 + Spring Boot + PostGIS backend, React + TypeScript frontend.

1. Start Docker Desktop. In this folder: `docker compose up --build`
2. In a second terminal: `cd frontend && npm install && npm run dev`
3. Open http://localhost:5173

Test the API: http://localhost:8080/api/resources/nearby?lat=21.25&lon=81.63&km=5
