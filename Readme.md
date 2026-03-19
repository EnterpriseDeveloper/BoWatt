# BOWATT INSTAGRAM

Test task for Bowatt compant. Implemented Instagram application with ability to deploy images on backend with title and tags. Added validation input and serach by title with scroll pagination loading.
Tech stack:

- Front-end: TypeScript, Next.js, Tailwind
- Back-end: Golang, Echo, Gorm ORM, Swagger
- Database: Posrgres
- DevOps: Docker, Docker compose

## RUN

```
    docker-compose up --build
```

Usefull link:

- Swagger: http://localhost:8080/swagger/index.html

## Architecture

![My Screenshot](./front/public/arhitecture.png)

## Future TODOs:

- Move image storage from local filesystem to cloud storage (e.g., AWS S3) for scalability and durability
- Add image compression and optimization (e.g., resizing, WebP conversion) to reduce storage usage and improve performance
- Introduce Redis for caching frequently accessed data to reduce database load
- Use Redis Pub/Sub (or similar) to support horizontal scaling of WebSocket notifications across multiple instances
- Implement authentication and authorization (e.g., JWT) for secure uploads
- Add rate limiting to protect the API from abuse
- Add structured logging and monitoring (e.g., Prometheus, Grafana)
