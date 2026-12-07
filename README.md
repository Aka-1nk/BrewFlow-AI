# BrewFlow AI – Intelligent Inventory Management System

BrewFlow AI is an AI-powered inventory management platform designed to simplify stock tracking, monitor inventory health, and support data-driven operational decisions.

## Features

- **Product Management:** Add, update, search, and manage inventory products.
- **Stock Movement Tracking:** Record stock-in and stock-out transactions with validation.
- **Inventory Analytics:** Monitor total products, available units, inventory value, and low-stock items.
- **Inventory Risk Analysis:** Classify products into CRITICAL, HIGH, MODERATE, and HEALTHY risk levels.
- **AI Assistant:** Ask inventory-related questions and receive context-aware recommendations using live inventory data.
- **Movement Analytics:** Visualize daily stock-in and stock-out activity.
- **Data Integrity:** Prevent duplicate products and preserve inventory movement history.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Java 17, Spring Boot |
| Database | MySQL |
| AI Integration | Google Gemini API |
| Charts | Recharts |
| HTTP Client | Axios |

## Architecture

React Frontend → Spring Boot REST API → MySQL Database

The AI assistant integrates with the Google Gemini API and uses current inventory information to generate relevant responses.

## Getting Started

### Prerequisites

- Java 17+
- Node.js and npm
- MySQL 8+
- Google Gemini API key

### Backend Setup

1. Create a MySQL database named `brewflow_db`.
2. Configure the database connection in `backend/src/main/resources/application.properties`.
3. Set the required environment variables:

```powershell
$env:DB_PASSWORD="your_mysql_password"
$env:GEMINI_API_KEY="your_gemini_api_key"
```

4. Start the backend:

```powershell
cd backend
.\mvnw spring-boot:run
```

The backend runs at `http://localhost:8080`.

### Frontend Setup

```powershell
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

## Security

API keys and database passwords are supplied through environment variables and should never be committed to version control.

## Future Enhancements

- Demand forecasting
- Inventory anomaly detection
- Supplier and procurement management
- Advanced operational analytics

## Author

Developed as a full-stack software engineering project to explore inventory management, backend development, data analytics, and AI integration.
## Application Screenshots

### Dashboard Overview
![Dashboard Overview](screenshots/dashboard-overview.png)

### Product Risk Details
![Product Risk Details](screenshots/dashboard-product-risk.png)

### Stock In vs Stock Out
![Stock In vs Stock Out](screenshots/dashboard-stock-flow.png)

### Inventory by Category & Recent Stock Movements
![Inventory by Category & Recent Stock Movements](screenshots/dashboard-category-movements.png)

### Inventory Management
![Inventory Management](screenshots/inventory.png)

### Stock Movements
![Stock Movements](screenshots/stock-movements.png)

### AI Assistant
![AI Assistant](screenshots/ai-assistant.png)
