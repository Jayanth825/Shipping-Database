# 🚢 Import/Export Shipping Management System

A full stack web application built to help shipping companies manage their entire operations digitally — from clients and shipments to cargo, invoices, and payments.

I built this system to solve a real problem — many small to medium shipping companies still manage their operations manually using spreadsheets and paper. This platform digitalizes the entire shipping workflow, giving companies a centralized system to manage everything in one place.

---

## ✨ Features

- **Dashboard** — high level metrics for total shipments, pending shipments, active clients, and unpaid invoices
- **Clients Management** — keep track of importers and exporters
- **Shipments Management** — create shipments linking clients, carriers, and ports
- **Cargo Management** — track detailed cargo weight, volume, and categories
- **Invoices & Payments** — full financial tracking for each shipment
- **Shipment Tracking** — visual timeline to track the status of any shipment

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js + Express.js |
| Database | Microsoft SQL Server |
| DB Management | SQL Server Management Studio (SSMS) |
| Key Dependencies | `mssql`, `dotenv`, `cors` |
| Version Control | Git + GitHub |

---

## 🗄️ Database Structure

The system uses 9 relational tables:

```
Countries         → list of countries
Ports             → ports in each country
Clients           → importers and exporters
Carriers          → shipping companies and vessels
Shipments         → main shipment records
Cargo             → goods inside each shipment
ShipmentStatus    → status tracking history
Invoices          → billing per shipment
Payments          → payments against invoices
```

---

## ⚙️ How It Works

```
Browser (HTML/CSS/JS)
        ↕  REST API calls
Node.js + Express (Backend)
        ↕  SQL Queries
Microsoft SQL Server (Database)
```

When a user submits a form on the frontend, JavaScript sends the data to the Node.js backend via a REST API request. The backend processes it and runs a SQL query to store or retrieve data from SQL Server. The response is returned as JSON and rendered on the frontend.

---

## 🚀 Getting Started

### Prerequisites

- Node.js v18 or higher
- Microsoft SQL Server Express
- SQL Server Management Studio (SSMS)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Jayanth825/Shipping-Database.git
cd Shipping-Database
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Database Setup

1. Open **SSMS** and connect to your SQL Server instance
2. Open the `database/setup.sql` file
3. Execute the script to create `ShippingDB`, all tables, and sample data
4. Uncomment the `CREATE DATABASE` lines at the top if the database doesn't exist yet

### 4. Configure Environment Variables

Create a `.env` file in the root folder based on `.env.example`:

```
PORT=3000
DB_SERVER=localhost
DB_PORT=your_sql_server_dynamic_port
DB_DATABASE=ShippingDB
DB_USER=your_db_username
DB_PASSWORD=your_db_password
```

> Note: If using Windows Authentication locally, set `DB_TRUSTED_CONNECTION=true`

### 5. Start the Server

```bash
node server/index.js
```

### 6. Open in Browser

```
http://localhost:3000
```

---

## 🗺️ Roadmap

- [ ] JWT authentication with role based access — Admin, Manager, Client, Accountant
- [ ] Shipment tracking timeline with animated status updates
- [ ] Automated email notifications using Nodemailer
- [ ] Live shipment map using Leaflet.js
- [ ] Analytics dashboard with Chart.js
- [ ] Client portal — customers track their own shipments
- [ ] PDF invoice generation and download
- [ ] Data warehouse and EDA with Python
- [ ] Cloud deployment on Railway or Azure

---

## 🤔 Challenges I Faced

The biggest challenge was configuring the SQL Server connection. By default SQL Server Express has TCP/IP disabled, which prevented Node.js from connecting. I had to:

- Enable TCP/IP in SQL Server Configuration Manager
- Find the dynamic port the SQL Server instance was running on
- Create a dedicated SQL login with the correct permissions
- Configure the mssql connection string correctly for Windows Authentication

This taught me a lot about database networking, SQL Server authentication modes, and real world environment configuration — things you don't learn from tutorials alone.

---

## 📚 What I Learned

- Designing a relational database schema with foreign keys and relationships
- Building a REST API with Node.js and Express
- Connecting a Node.js backend to Microsoft SQL Server
- SQL Server administration and authentication modes
- Securing credentials with environment variables
- Git version control and GitHub workflows
- Debugging real world connection and configuration issues
- Full stack three tier application architecture

---

## 👤 Author

**Jayanth**
- GitHub: [@Jayanth825](https://github.com/Jayanth825)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).