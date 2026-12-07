# Pedidos360 — Plataforma Cloud Native Distribuida

Arquitectura distribuida de microservicios para la gestión de pedidos, catálogo, notificaciones, reportes y auditoría, desplegada sobre AWS EC2 con Docker Compose, autenticación OAuth2/OIDC (Microsoft Entra ID), mensajería con RabbitMQ (clúster HA) y streaming de eventos con Apache Kafka.

## URLs de Acceso

* **Aplicación Web (Frontend + BFF Gateway):** `https://debating-shininess-manned.ngrok-free.dev`
* **RabbitMQ Management UI (`ec2-mq`):** `http://<IP_EC2_MQ>:15672` (Nodo 2: `:15673`)
* **Kafka UI (`ec2-kafka`):** `http://<IP_EC2_KAFKA>:8090`
* **Mailpit SMTP Web UI (`ec2-apps`):** `http://localhost:8025`

## Credenciales de Prueba (Microsoft Entra ID / IDaaS)

Para evaluar el flujo de autenticación OAuth2/OIDC y el control de acceso basado en roles (RBAC), utilice cualquiera de las siguientes cuentas habilitadas en el tenant de Microsoft Entra ID:

| Rol | Usuario / Correo | Contraseña | Permisos |
| :--- | :--- | :--- | :--- |
| **`ADMIN`** | `Prueba1@cristopherbarrueto3gmail.onmicrosoft.com` | `Duoc.20260` | Acceso completo (Catálogo, Pedidos, Reportes, Auditoría, Kafka y RabbitMQ) |
| **`Cliente`** | `Prueba2@cristopherbarrueto3gmail.onmicrosoft.com` | `Duoc.20260` | Creación y seguimiento de pedidos propios (sin acceso a Auditoría) |
| **`Auditor`** | `Prueba3@cristopherbarrueto3gmail.onmicrosoft.com` | `Duoc.20260` | Consulta de trazabilidad y eventos inmutables de auditoría |
Como arvertencia profesor le va a pedir que agrege la cuenta a autenticador por las nuevas politicas de seguridad de microsoft 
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

## Comandos para Levantar y Operar el Sistema

### 1. Configurar variables de entorno (en las 3 instancias)

```bash
cp .env.example .env
# Editar .env con las credenciales de PostgreSQL, RabbitMQ, Kafka y Microsoft Entra ID
```

### 2. Levantar clúster Kafka (`ec2-kafka`)

```bash
# Levantar ensamble de 3 Zookeeper, 3 brokers Kafka y Kafka UI
docker compose -f compose.kafka.yml up -d

# Verificar estado de contenedores
docker compose -f compose.kafka.yml ps

# Listar tópicos creados
docker exec pedidos360-kafka-1 kafka-topics --bootstrap-server kafka:19092 --list
```

### 3. Levantar clúster RabbitMQ y `mq-admin` (`ec2-mq`)

```bash
# Levantar clúster de 2 nodos RabbitMQ y microservicio mq-admin
docker compose -f compose.rabbitmq.yml up -d

# Verificar estado de contenedores y unión del clúster
docker compose -f compose.rabbitmq.yml ps
docker exec pedidos360-local-rabbitmq-1 rabbitmqctl cluster_status
```

### 4. Levantar bases de datos y microservicios (`ec2-apps`)

```bash
# Levantar PostgreSQL (4 instancias), Mailpit y los 7 microservicios Java
docker compose -p apps \
  -f compose.postgres.yml \
  -f compose.orders.yml \
  -f compose.catalog.yml \
  -f compose.report.yml \
  -f compose.audit.yml \
  -f compose.notify.yml \
  -f compose.kafka-admin.yml up -d --build

# Verificar estado de los 12 servicios
docker compose -p apps \
  -f compose.postgres.yml \
  -f compose.orders.yml \
  -f compose.catalog.yml \
  -f compose.report.yml \
  -f compose.audit.yml \
  -f compose.notify.yml \
  -f compose.kafka-admin.yml ps

# Verificar salud del BFF Gateway
curl -s http://localhost:8080/actuator/health
```

### 5. Compilar, levantar Frontend Angular y túnel Ngrok (`ec2-apps`)

```bash
# Compilar Angular en modo producción
cd frontend-pedidos360
npm ci && npx ng build --configuration production
docker build -t pedidos360-frontend .
cd ..

# Levantar contenedor Nginx en la red apps_default
docker run -d \
  --name pedidos360-frontend \
  --network apps_default \
  -p 80:80 -p 443:443 \
  pedidos360-frontend

# Exponer dominio fijo HTTPS con Ngrok
nohup ngrok http --url=debating-shininess-manned.ngrok-free.dev 80 > ~/ngrok.log 2>&1 &
```

### 6. Comandos de Pruebas y Detención

```bash
# Ejecutar pruebas unitarias Maven de cada microservicio
for svc in ms-pedidos360-bff ms-pedidos360-orders ms-pedidos360-catalog ms-pedidos360-report ms-pedidos360-audit ms-pedidos360-notify ms-pedidos360-kafka-admin; do
  (cd "$svc" && ./mvnw clean test)
done

# Detener servicios en ec2-apps
docker compose -p apps \
  -f compose.postgres.yml \
  -f compose.orders.yml \
  -f compose.catalog.yml \
  -f compose.report.yml \
  -f compose.audit.yml \
  -f compose.notify.yml \
  -f compose.kafka-admin.yml down
```# Pedidos360 — Frontend Angular

Aplicación web SPA desarrollada en Angular con autenticación OAuth2 / OpenID Connect mediante **Microsoft Entra ID (MSAL)** y control de acceso basado en roles (`ADMIN`, `Cliente`, `Auditor`).

## URLs y Puertos

* **URL Pública (Ngrok):** `https://debating-shininess-manned.ngrok-free.dev`
* **Servidor Local de Desarrollo (`ng serve`):** `http://localhost:4200`
* **Contenedor Nginx Producción (`pedidos360-frontend`):** Puertos `80` (HTTP) y `443` (HTTPS), con proxy inverso `/api/` hacia `http://bff:8080`.

## Credenciales de Prueba (Microsoft Entra ID / IDaaS)

| Rol | Usuario / Correo | Contraseña | Permisos |
| :--- | :--- | :--- | :--- |
| **`ADMIN`** | `Prueba1@cristopherbarrueto3gmail.onmicrosoft.com` | `Duoc.20260` | Acceso completo a todas las vistas y consolas |
| **`Cliente`** | `Prueba2@cristopherbarrueto3gmail.onmicrosoft.com` | `Duoc.20260` | Creación y consulta de pedidos propios |
| **`Auditor`** | `Prueba3@cristopherbarrueto3gmail.onmicrosoft.com` | `Duoc.20260` | Consulta de trazabilidad y auditoría |

## Comandos de Compilación y Ejecución

### Desarrollo local

```bash
npm install
npx ng serve
```

### Compilación de producción y despliegue en Docker

```bash
npm ci
npx ng build --configuration production
docker build -t pedidos360-frontend .
docker run -d \
  --name pedidos360-frontend \
  --network apps_default \
  -p 80:80 -p 443:443 \
  pedidos360-frontend
```
