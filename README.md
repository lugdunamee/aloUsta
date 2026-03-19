# Alousta-Platform (Spring Boot Microservices)

Microservice architecture with API Gateway, service discovery and secure authentication.

## 🏗 Architecture Overview

* **Discovery Server (Eureka):** Acts as a service registry where all microservices are registered.
* **API Gateway:** The single entry point for all clients. Handles routing and security.
* **Auth Service:** Manages user registration, login, and JWT token generation.
* **Infrastructure:** Uses PostgreSQL for data, Redis for caching, and RabbitMQ for messaging.



---

## 🚀 Port Mapping

| Service | Port | Description |
| :--- | :--- | :--- |
| **Discovery Server** | `8761` | Eureka Dashboard |
| **API Gateway** | `9091` | Main Entry Point |
| **Auth Service** | `8080` | Authentication & Users |
| **PostgreSQL** | `5432` | Database |
| **Redis** | `6379` | Cache & Tokens |
| **RabbitMQ** | `5672` | Message Broker |

---

## 🛠 Setup and Launch Order

Follow this exact order to ensure all services connect correctly:

1.  **Infrastructure:** Start Docker containers (Postgres, Redis, RabbitMQ).
2.  **Discovery Server:** Run `DiscoveryServerApplication`. Wait for the dashboard to be available at `http://localhost:8761`.
3.  **Auth Service:** Run `SpringBoot3xv2secondwayApplication`. Check Eureka dashboard to see it registered as `AUTH-SERVICE`.
4.  **API Gateway:** Run `ApiGatewayApplication`. Check Eureka to see it registered as `API-GATEWAY`.

---

## 🔒 Security & Routing

The **API Gateway** uses a custom `AuthenticationFilter` to protect routes:

* **Public Routes:** `/auth/register`, `/auth/login` (Accessible without token).
* **Protected Routes:** `/auth/**` (Requires a valid JWT token in `Authorization: Bearer <token>` header or a Cookie).

Routing is dynamic and uses **Load Balancing (lb://)** through Eureka.

---

## 📝 Example Request

**Register a new user through Gateway:**
- **URL:** `POST http://localhost:9091/auth/register`
- **Body:**
```json
{
  "username": "tester",
  "password": "password123"
}
