# Pedidos360 — Plataforma Cloud Native Distribuida

Arquitectura distribuida de microservicios para la gestión de pedidos, catálogo, notificaciones, reportes y auditoría, desplegada sobre AWS EC2 con Docker Compose, autenticación OAuth2/OIDC (Microsoft Entra ID), mensajería con RabbitMQ (clúster HA) y streaming de eventos con Apache Kafka.

## URLs de Acceso
* **Aplicación Web (Frontend + BFF Gateway):** `https://debating-shininess-manned.ngrok-free.dev`
* **RabbitMQ Management UI (`ec2-mq`):** `http://<IP_EC2_MQ>:15672` (Nodo 2: `:15673`)
* **Kafka UI (`ec2-kafka`):** `http://<IP_EC2_KAFKA>:8090`
* **Mailpit SMTP Web UI (`ec2-apps`):** `http://localhost:8025`

## Tabla de Servicios y Puertos

| Nodo / Instancia | Servicio / Contenedor | Puerto(s) | Descripción |
| :--- | :--- | :--- | :--- |
| **`ec2-apps`** | `pedidos360-frontend` | `80`, `443` | SPA Angular + Proxy inverso Nginx hacia BFF |
| **`ec2-apps`** | `ms-pedidos360-bff` | `8080` | Backend For Frontend / API Gateway con validación JWT |
| **`ec2-apps`** | `ms-pedidos360-orders` | `8081` | Gestión de ciclo de vida de pedidos |
| **`ec2-apps`** | `ms-pedidos360-catalog` | `8082` | Gestión de productos, stock y tickets de cocina |
| **`ec2-apps`** | `ms-pedidos360-notify` | `8083` | Consumidor de notificaciones por correo (`Mailpit`) |
| **`ec2-apps`** | `ms-pedidos360-report` | `8084` | Reportes operativos y tiempos de atención |
| **`ec2-apps`** | `ms-pedidos360-audit` | `8085` | Trazabilidad inmutable de eventos desde Kafka |
| **`ec2-apps`** | `ms-pedidos360-kafka-admin` | `8087` | Administración REST de tópicos Kafka |
| **`ec2-apps`** | `postgres` / `orders` / `audit` / `report` | `5432`–`5435` | Bases de datos PostgreSQL 17 aisladas por dominio |
| **`ec2-apps`** | `mailpit` | `1025`, `8025` | Servidor SMTP de pruebas y visor web de correos |
| **`ec2-mq`** | `rabbitmq` / `rabbitmq-2` | `5672`, `5673`, `15672`, `15673` | Clúster RabbitMQ de 2 nodos con colas y DLQ |
| **`ec2-mq`** | `ms-pedidos360-mq-admin` | `8086` | Administración REST de exchanges, colas y DLQ |
| **`ec2-kafka`** | `zookeeper-1` / `2` / `3` | `2181`, `2182`, `2183` | Ensamble Zookeeper de 3 nodos |
| **`ec2-kafka`** | `kafka` / `kafka-2` / `kafka-3` | `9092`, `9093`, `9094` | Clúster Apache Kafka de 3 brokers |
| **`ec2-kafka`** | `kafka-ui` | `8090` | Consola web de administración de Kafka |

## Comandos para Levantar el Sistema

1. **Configurar variables de entorno:** `cp .env.example .env`
2. **Levantar clúster Kafka (`ec2-kafka`):** `docker compose -f compose.kafka.yml up -d`
3. **Levantar clúster RabbitMQ (`ec2-mq`):** `docker compose -f compose.rabbitmq.yml up -d`
4. **Levantar microservicios (`ec2-apps`):** `docker compose -p apps -f compose.postgres.yml -f compose.orders.yml -f compose.catalog.yml -f compose.report.yml -f compose.audit.yml -f compose.notify.yml -f compose.kafka-admin.yml up -d`
5. **Levantar Frontend y túnel Ngrok (`ec2-apps`):** `docker run -d --name pedidos360-frontend --network apps_default -p 80:80 -p 443:443 pedidos360-frontend` y `ngrok http --url=debating-shininess-manned.ngrok-free.dev 80`
