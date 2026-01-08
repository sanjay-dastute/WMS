# WMS Microservices Suite 🏭

A comprehensive Warehouse Management System built with a Microservices Architecture.

- **Stack**: Node.js, Express, MongoDB, RabbitMQ, Redis, React.js (Vite), React Native (Expo).
- **Architecture**: 12 Microservices + API Gateway + Frontend + Mobile App.

---

## 🚀 Installation

### 1. Prerequisites
- **Node.js**: v18+
- **MongoDB**: Running on `localhost:27017`
- **RabbitMQ**: Running on `localhost:5672`
- **Docker** (Optional, for Container mode)

### 2. Setup (Run Once)
We have a helper script to install dependencies for all 12 microservices, the frontend, and the mobile app.

```bash
# In the root directory
npm run setup
```
*(This executes `install-all.js` to recursively install `node_modules`)*

### 3. Database Seeding 
Populate the database with 1 year of demo data (Products, Users, Orders).

```bash
npm run seed
```

---

## 🛠️ Deployment Options

Choose the mode that fits your environment.

### Option A: Docker (Containers) 🐳
Best for isolation and shipping.

1.  Start the stack:
    ```bash
    npm run docker:up
    # OR: docker-compose up --build
    ```
2.  Stop the stack:
    ```bash
    npm run docker:down
    ```
3.  Access: `http://localhost:5173`

### Option B: Local Metal (Direct Execution) 💻
Run everything on your machine's ports without containers.

1.  Ensure Mongo/RabbitMQ are running locally.
2.  Start all services:
    ```bash
    npm run start:local
    ```
3.  Access: `http://localhost:5173`

*(Note: Gateway automatically switches to `localhost` URLs in this mode)*

### Option C: Production Server (PM2) 🌐
Best for deploying to a VPS/Server (Windows/Linux) without Docker.

1.  Install global tools:
    ```bash
    npm install -g pm2 serve
    ```
2.  Build frontend:
    ```bash
    cd frontend && npm run build && cd ..
    ```
3.  Start production ecosystem:
    ```bash
    pm2 start ecosystem.config.js
    ```
4.  Monitor:
    ```bash
    pm2 list
    pm2 logs
    ```

---

## 📱 Usage

### Web Dashboard
**URL**: `http://localhost:5173`

**Login Credentials**:
- **Manager**: `manager@wms.com` / `password123`
- **Admin**: `admin@wms.com` / `password123`

**Modules**:
1.  **Analytics**: View 1-year historic charts.
2.  **Inventory**: Manage products/stock.
3.  **Orders**: Process incoming orders.
4.  **Inbound**: Receive POs/ASN.
5.  **Picking**: Assign pick tasks.
6.  **Labor**: Shift management.
7.  **Automation**: Robot fleet control.
8.  **Integration**: External connectors (Shopify/ERP).

### Mobile App (Worker)
**Path**: `/mobile`

1.  Open the mobile folder:
    ```bash
    cd mobile
    npm start
    ```
2.  Scan QR code with Expo Go app on your phone.
3.  **Login**: `picker0@wms.com` / `password123`
4.  **Use**: Select "Picking" -> "Start Task" -> Scan Mock Barcodes.

---

## 🔧 Architecture Overview

| Service | Port | Description |
| :--- | :--- | :--- |
| **Gateway** | `8000` | Unified Entry Point (Proxy) |
| Auth | `4001` | JWT Authentication |
| Inventory | `4002` | Stock Levels & Products |
| Orders | `4003` | Order Workflow |
| Inbound | `4004` | POs & Receiving |
| Picking | `4005` | Task Generation |
| Returns | `4006` | RMA Logic |
| Labor | `4007` | Worker Productivity |
| Automation| `4008` | Robot Fleet Mgmt |
| Analytics | `4009` | Reports & Forecasts |
| Integration| `4010` | 3rd Party Sync |
| Admin | `4011` | Tenant Settings |
| Audit | `4012` | Compliance Logs |
