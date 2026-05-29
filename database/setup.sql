-- Create Database (Run this separately if it doesn't exist)
-- CREATE DATABASE ShippingDB;
-- GO
-- USE ShippingDB;
-- GO

-- Drop tables if they exist to allow clean creation
IF OBJECT_ID('Payments', 'U') IS NOT NULL DROP TABLE Payments;
IF OBJECT_ID('Invoices', 'U') IS NOT NULL DROP TABLE Invoices;
IF OBJECT_ID('ShipmentStatusHistory', 'U') IS NOT NULL DROP TABLE ShipmentStatusHistory;
IF OBJECT_ID('Cargo', 'U') IS NOT NULL DROP TABLE Cargo;
IF OBJECT_ID('Shipments', 'U') IS NOT NULL DROP TABLE Shipments;
IF OBJECT_ID('Carriers', 'U') IS NOT NULL DROP TABLE Carriers;
IF OBJECT_ID('Clients', 'U') IS NOT NULL DROP TABLE Clients;
IF OBJECT_ID('Ports', 'U') IS NOT NULL DROP TABLE Ports;
IF OBJECT_ID('Countries', 'U') IS NOT NULL DROP TABLE Countries;

-- Create Countries Table
CREATE TABLE Countries (
    CountryID INT IDENTITY(1,1) PRIMARY KEY,
    CountryName NVARCHAR(100) NOT NULL,
    CountryCode NVARCHAR(3) NOT NULL UNIQUE
);

-- Create Ports Table
CREATE TABLE Ports (
    PortID INT IDENTITY(1,1) PRIMARY KEY,
    PortName NVARCHAR(100) NOT NULL,
    CountryID INT NOT NULL,
    FOREIGN KEY (CountryID) REFERENCES Countries(CountryID)
);

-- Create Clients Table
CREATE TABLE Clients (
    ClientID INT IDENTITY(1,1) PRIMARY KEY,
    FullName NVARCHAR(150) NOT NULL,
    Email NVARCHAR(150) NOT NULL UNIQUE,
    Phone NVARCHAR(50),
    Address NVARCHAR(255),
    Type NVARCHAR(50) CHECK (Type IN ('Importer', 'Exporter')) NOT NULL
);

-- Create Carriers Table
CREATE TABLE Carriers (
    CarrierID INT IDENTITY(1,1) PRIMARY KEY,
    CarrierName NVARCHAR(100) NOT NULL,
    VesselName NVARCHAR(100),
    ContactEmail NVARCHAR(150)
);

-- Create Shipments Table
CREATE TABLE Shipments (
    ShipmentID INT IDENTITY(1,1) PRIMARY KEY,
    ClientID INT NOT NULL,
    CarrierID INT NOT NULL,
    OriginPortID INT NOT NULL,
    DestinationPortID INT NOT NULL,
    ShipmentDate DATE NOT NULL,
    EstimatedArrival DATE,
    Status NVARCHAR(50) CHECK (Status IN ('Pending', 'In Transit', 'Arrived', 'Cancelled')) DEFAULT 'Pending',
    FOREIGN KEY (ClientID) REFERENCES Clients(ClientID),
    FOREIGN KEY (CarrierID) REFERENCES Carriers(CarrierID),
    FOREIGN KEY (OriginPortID) REFERENCES Ports(PortID),
    FOREIGN KEY (DestinationPortID) REFERENCES Ports(PortID)
);

-- Create Cargo Table
CREATE TABLE Cargo (
    CargoID INT IDENTITY(1,1) PRIMARY KEY,
    ShipmentID INT NOT NULL,
    Description NVARCHAR(255) NOT NULL,
    WeightKG DECIMAL(10, 2) NOT NULL,
    VolumeM3 DECIMAL(10, 2) NOT NULL,
    Category NVARCHAR(100),
    FOREIGN KEY (ShipmentID) REFERENCES Shipments(ShipmentID) ON DELETE CASCADE
);

-- Create ShipmentStatusHistory Table
CREATE TABLE ShipmentStatusHistory (
    StatusID INT IDENTITY(1,1) PRIMARY KEY,
    ShipmentID INT NOT NULL,
    Status NVARCHAR(50) NOT NULL,
    UpdatedAt DATETIME DEFAULT GETDATE(),
    Notes NVARCHAR(255),
    FOREIGN KEY (ShipmentID) REFERENCES Shipments(ShipmentID) ON DELETE CASCADE
);

-- Create Invoices Table
CREATE TABLE Invoices (
    InvoiceID INT IDENTITY(1,1) PRIMARY KEY,
    ShipmentID INT NOT NULL,
    Amount DECIMAL(12, 2) NOT NULL,
    Currency NVARCHAR(10) DEFAULT 'USD',
    IssuedDate DATE NOT NULL,
    DueDate DATE NOT NULL,
    Status NVARCHAR(50) CHECK (Status IN ('Unpaid', 'Paid', 'Overdue')) DEFAULT 'Unpaid',
    FOREIGN KEY (ShipmentID) REFERENCES Shipments(ShipmentID) ON DELETE CASCADE
);

-- Create Payments Table
CREATE TABLE Payments (
    PaymentID INT IDENTITY(1,1) PRIMARY KEY,
    InvoiceID INT NOT NULL,
    AmountPaid DECIMAL(12, 2) NOT NULL,
    PaymentDate DATE NOT NULL,
    Method NVARCHAR(50) CHECK (Method IN ('Bank Transfer', 'Cash', 'Card')),
    FOREIGN KEY (InvoiceID) REFERENCES Invoices(InvoiceID) ON DELETE CASCADE
);

-- Insert Sample Data
INSERT INTO Countries (CountryName, CountryCode) VALUES
('United States', 'USA'),
('China', 'CHN'),
('Germany', 'DEU');

INSERT INTO Ports (PortName, CountryID) VALUES
('Port of Los Angeles', 1),
('Port of Shanghai', 2),
('Port of Hamburg', 3);

INSERT INTO Clients (FullName, Email, Phone, Address, Type) VALUES
('Acme Imports', 'contact@acme.com', '123-456-7890', '123 Main St, NY', 'Importer'),
('Global Exports Ltd', 'sales@globalx.com', '987-654-3210', '456 Tech Park, CA', 'Exporter');

INSERT INTO Carriers (CarrierName, VesselName, ContactEmail) VALUES
('Maersk', 'Maersk Mc-Kinney Moller', 'logistics@maersk.com'),
('MSC', 'MSC Oscar', 'support@msc.com');

INSERT INTO Shipments (ClientID, CarrierID, OriginPortID, DestinationPortID, ShipmentDate, EstimatedArrival, Status) VALUES
(2, 1, 2, 1, '2023-10-01', '2023-10-25', 'In Transit'),
(1, 2, 3, 1, '2023-10-10', '2023-11-05', 'Pending');

INSERT INTO Cargo (ShipmentID, Description, WeightKG, VolumeM3, Category) VALUES
(1, 'Electronics', 1500.50, 20.5, 'Technology'),
(2, 'Auto Parts', 3000.00, 45.0, 'Automotive');

INSERT INTO ShipmentStatusHistory (ShipmentID, Status, Notes) VALUES
(1, 'Pending', 'Order received'),
(1, 'In Transit', 'Departed Port of Shanghai');

INSERT INTO Invoices (ShipmentID, Amount, IssuedDate, DueDate, Status) VALUES
(1, 5000.00, '2023-10-05', '2023-11-05', 'Unpaid'),
(2, 3500.00, '2023-10-12', '2023-11-12', 'Unpaid');

INSERT INTO Payments (InvoiceID, AmountPaid, PaymentDate, Method) VALUES
(1, 1000.00, '2023-10-15', 'Bank Transfer');
