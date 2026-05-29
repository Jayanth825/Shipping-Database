# Import/Export Shipping Management System

A full-stack web application for managing import and export shipping operations. 
Built with a Node.js + Express backend, a clean modern HTML/CSS/JS frontend, and Microsoft SQL Server.

## Features
- **Dashboard**: High-level metrics for Total Shipments, Pending Shipments, Clients, and Unpaid Invoices.
- **Clients Management**: Keep track of Importers and Exporters.
- **Shipments Management**: Create shipments linking clients, carriers, and ports.
- **Cargo Management**: Track detailed cargo weight, volume, and categories.
- **Invoices & Payments**: Full financial tracking for each shipment.
- **Shipment Tracking**: Visual timeline to track the status of a shipment.

## Technology Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Database**: Microsoft SQL Server
- **Dependencies**: `mssql` for DB connection, `dotenv` for environment variables, `cors` for cross-origin requests.

## Setup Instructions

### 1. Database Setup
1. Open Microsoft SQL Server Management Studio (SSMS) or Azure Data Studio.
2. Ensure you have an active SQL Server instance running.
3. Open the `database/setup.sql` file.
4. Execute the script to create the `ShippingDB` (uncomment the CREATE DATABASE lines if needed), the tables, and the sample data.

### 2. Backend Setup
1. Open a terminal in the project root directory.
2. Run `npm install` to install all dependencies from `package.json`.
3. Create a `.env` file based on `.env.example`.
4. Update the `.env` variables with your SQL Server connection details. Note: If using Windows Authentication locally, set `DB_TRUSTED_CONNECTION=true`.

### 3. Running the Application
1. Start the server by running:
   ```bash
   npm run dev
   ```
   (Or `npm start` for production).
2. The server will start on port 3000 (or the port specified in your `.env`).
3. Open `http://localhost:3000` in your web browser to access the dashboard.
