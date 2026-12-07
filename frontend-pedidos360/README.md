# Pedidos360 — Frontend Angular

Aplicación web SPA desarrollada en Angular con autenticación OAuth2 / OpenID Connect mediante **Microsoft Entra ID (MSAL)** y control de acceso basado en roles (`ADMIN`, `OPERADOR`, `CLIENTE`, `AUDITOR`).

## URLs y Puertos
* **URL Pública (Ngrok):** `https://debating-shininess-manned.ngrok-free.dev`
* **Desarrollo local (`ng serve`):** `http://localhost:4200`
* **Contenedor Nginx Producción (`pedidos360-frontend`):** Puertos `80` (HTTP) y `443` (HTTPS), con proxy inverso `/api/` hacia `http://bff:8080`.

## Comandos de Compilación y Ejecución
* **Desarrollo local:** `npm install && npx ng serve`
* **Compilación producción:** `npm ci && npx ng build --configuration production`
* **Contenedor Docker:** `docker build -t pedidos360-frontend . && docker run -d --name pedidos360-frontend --network apps_default -p 80:80 -p 443:443 pedidos360-frontend`
