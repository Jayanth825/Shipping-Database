const express = require('express');
const cors = require('cors');
const path = require('path');
const { poolPromise } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Basic error handler
const asyncHandler = fn => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

// API Routes

// Dashboard stats
app.get('/api/dashboard', asyncHandler(async (req, res) => {
    const pool = await poolPromise;
    const shipmentsResult = await pool.request().query('SELECT COUNT(*) AS total FROM Shipments');
    const pendingResult = await pool.request().query("SELECT COUNT(*) AS pending FROM Shipments WHERE Status = 'Pending'");
    const clientsResult = await pool.request().query('SELECT COUNT(*) AS total FROM Clients');
    const invoicesResult = await pool.request().query("SELECT COUNT(*) AS unpaid FROM Invoices WHERE Status = 'Unpaid'");

    res.json({
        totalShipments: shipmentsResult.recordset[0].total,
        pendingShipments: pendingResult.recordset[0].pending,
        totalClients: clientsResult.recordset[0].total,
        unpaidInvoices: invoicesResult.recordset[0].unpaid
    });
}));

// Clients
app.get('/api/clients', asyncHandler(async (req, res) => {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT * FROM Clients ORDER BY ClientID DESC');
    res.json(result.recordset);
}));

app.post('/api/clients', asyncHandler(async (req, res) => {
    const { FullName, Email, Phone, Address, Type } = req.body;
    const pool = await poolPromise;
    await pool.request()
        .input('FullName', FullName)
        .input('Email', Email)
        .input('Phone', Phone)
        .input('Address', Address)
        .input('Type', Type)
        .query('INSERT INTO Clients (FullName, Email, Phone, Address, Type) VALUES (@FullName, @Email, @Phone, @Address, @Type)');
    res.status(201).json({ message: 'Client created successfully' });
}));

app.put('/api/clients/:id', asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { FullName, Email, Phone, Address, Type } = req.body;
    const pool = await poolPromise;
    await pool.request()
        .input('id', id)
        .input('FullName', FullName)
        .input('Email', Email)
        .input('Phone', Phone)
        .input('Address', Address)
        .input('Type', Type)
        .query('UPDATE Clients SET FullName=@FullName, Email=@Email, Phone=@Phone, Address=@Address, Type=@Type WHERE ClientID=@id');
    res.json({ message: 'Client updated successfully' });
}));

app.delete('/api/clients/:id', asyncHandler(async (req, res) => {
    const { id } = req.params;
    const pool = await poolPromise;
    await pool.request().input('id', id).query('DELETE FROM Clients WHERE ClientID=@id');
    res.json({ message: 'Client deleted successfully' });
}));

// Shipments
app.get('/api/shipments', asyncHandler(async (req, res) => {
    const pool = await poolPromise;
    const result = await pool.request().query(`
        SELECT s.*, c.FullName AS ClientName, p1.PortName AS OriginPort, p2.PortName AS DestinationPort 
        FROM Shipments s
        LEFT JOIN Clients c ON s.ClientID = c.ClientID
        LEFT JOIN Ports p1 ON s.OriginPortID = p1.PortID
        LEFT JOIN Ports p2 ON s.DestinationPortID = p2.PortID
        ORDER BY s.ShipmentID DESC
    `);
    res.json(result.recordset);
}));

app.post('/api/shipments', asyncHandler(async (req, res) => {
    const { ClientID, CarrierID, OriginPortID, DestinationPortID, ShipmentDate, EstimatedArrival, Status } = req.body;
    const pool = await poolPromise;
    await pool.request()
        .input('ClientID', ClientID)
        .input('CarrierID', CarrierID)
        .input('OriginPortID', OriginPortID)
        .input('DestinationPortID', DestinationPortID)
        .input('ShipmentDate', ShipmentDate)
        .input('EstimatedArrival', EstimatedArrival)
        .input('Status', Status || 'Pending')
        .query(`
            INSERT INTO Shipments (ClientID, CarrierID, OriginPortID, DestinationPortID, ShipmentDate, EstimatedArrival, Status) 
            VALUES (@ClientID, @CarrierID, @OriginPortID, @DestinationPortID, @ShipmentDate, @EstimatedArrival, @Status)
        `);
    res.status(201).json({ message: 'Shipment created successfully' });
}));

app.put('/api/shipments/:id', asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { ClientID, CarrierID, OriginPortID, DestinationPortID, ShipmentDate, EstimatedArrival, Status } = req.body;
    const pool = await poolPromise;
    await pool.request()
        .input('id', id)
        .input('ClientID', ClientID)
        .input('CarrierID', CarrierID)
        .input('OriginPortID', OriginPortID)
        .input('DestinationPortID', DestinationPortID)
        .input('ShipmentDate', ShipmentDate)
        .input('EstimatedArrival', EstimatedArrival)
        .input('Status', Status)
        .query(`
            UPDATE Shipments SET ClientID=@ClientID, CarrierID=@CarrierID, OriginPortID=@OriginPortID, 
            DestinationPortID=@DestinationPortID, ShipmentDate=@ShipmentDate, EstimatedArrival=@EstimatedArrival, Status=@Status 
            WHERE ShipmentID=@id
        `);
    res.json({ message: 'Shipment updated successfully' });
}));

app.delete('/api/shipments/:id', asyncHandler(async (req, res) => {
    const { id } = req.params;
    const pool = await poolPromise;
    await pool.request().input('id', id).query('DELETE FROM Shipments WHERE ShipmentID=@id');
    res.json({ message: 'Shipment deleted successfully' });
}));

// Cargo
app.get('/api/cargo', asyncHandler(async (req, res) => {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT * FROM Cargo ORDER BY CargoID DESC');
    res.json(result.recordset);
}));

app.post('/api/cargo', asyncHandler(async (req, res) => {
    const { ShipmentID, Description, WeightKG, VolumeM3, Category } = req.body;
    const pool = await poolPromise;
    await pool.request()
        .input('ShipmentID', ShipmentID)
        .input('Description', Description)
        .input('WeightKG', WeightKG)
        .input('VolumeM3', VolumeM3)
        .input('Category', Category)
        .query('INSERT INTO Cargo (ShipmentID, Description, WeightKG, VolumeM3, Category) VALUES (@ShipmentID, @Description, @WeightKG, @VolumeM3, @Category)');
    res.status(201).json({ message: 'Cargo added successfully' });
}));

app.put('/api/cargo/:id', asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { ShipmentID, Description, WeightKG, VolumeM3, Category } = req.body;
    const pool = await poolPromise;
    await pool.request()
        .input('id', id)
        .input('ShipmentID', ShipmentID)
        .input('Description', Description)
        .input('WeightKG', WeightKG)
        .input('VolumeM3', VolumeM3)
        .input('Category', Category)
        .query('UPDATE Cargo SET ShipmentID=@ShipmentID, Description=@Description, WeightKG=@WeightKG, VolumeM3=@VolumeM3, Category=@Category WHERE CargoID=@id');
    res.json({ message: 'Cargo updated successfully' });
}));

app.delete('/api/cargo/:id', asyncHandler(async (req, res) => {
    const { id } = req.params;
    const pool = await poolPromise;
    await pool.request().input('id', id).query('DELETE FROM Cargo WHERE CargoID=@id');
    res.json({ message: 'Cargo deleted successfully' });
}));

// Invoices
app.get('/api/invoices', asyncHandler(async (req, res) => {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT * FROM Invoices ORDER BY InvoiceID DESC');
    res.json(result.recordset);
}));

app.post('/api/invoices', asyncHandler(async (req, res) => {
    const { ShipmentID, Amount, Currency, IssuedDate, DueDate, Status } = req.body;
    const pool = await poolPromise;
    await pool.request()
        .input('ShipmentID', ShipmentID)
        .input('Amount', Amount)
        .input('Currency', Currency || 'USD')
        .input('IssuedDate', IssuedDate)
        .input('DueDate', DueDate)
        .input('Status', Status || 'Unpaid')
        .query('INSERT INTO Invoices (ShipmentID, Amount, Currency, IssuedDate, DueDate, Status) VALUES (@ShipmentID, @Amount, @Currency, @IssuedDate, @DueDate, @Status)');
    res.status(201).json({ message: 'Invoice created successfully' });
}));

app.put('/api/invoices/:id', asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { ShipmentID, Amount, Currency, IssuedDate, DueDate, Status } = req.body;
    const pool = await poolPromise;
    await pool.request()
        .input('id', id)
        .input('ShipmentID', ShipmentID)
        .input('Amount', Amount)
        .input('Currency', Currency)
        .input('IssuedDate', IssuedDate)
        .input('DueDate', DueDate)
        .input('Status', Status)
        .query('UPDATE Invoices SET ShipmentID=@ShipmentID, Amount=@Amount, Currency=@Currency, IssuedDate=@IssuedDate, DueDate=@DueDate, Status=@Status WHERE InvoiceID=@id');
    res.json({ message: 'Invoice updated successfully' });
}));

app.delete('/api/invoices/:id', asyncHandler(async (req, res) => {
    const { id } = req.params;
    const pool = await poolPromise;
    await pool.request().input('id', id).query('DELETE FROM Invoices WHERE InvoiceID=@id');
    res.json({ message: 'Invoice deleted successfully' });
}));

// Payments
app.get('/api/payments', asyncHandler(async (req, res) => {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT * FROM Payments ORDER BY PaymentID DESC');
    res.json(result.recordset);
}));

app.post('/api/payments', asyncHandler(async (req, res) => {
    const { InvoiceID, AmountPaid, PaymentDate, Method } = req.body;
    const pool = await poolPromise;
    await pool.request()
        .input('InvoiceID', InvoiceID)
        .input('AmountPaid', AmountPaid)
        .input('PaymentDate', PaymentDate)
        .input('Method', Method)
        .query('INSERT INTO Payments (InvoiceID, AmountPaid, PaymentDate, Method) VALUES (@InvoiceID, @AmountPaid, @PaymentDate, @Method)');
    res.status(201).json({ message: 'Payment recorded successfully' });
}));

app.put('/api/payments/:id', asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { InvoiceID, AmountPaid, PaymentDate, Method } = req.body;
    const pool = await poolPromise;
    await pool.request()
        .input('id', id)
        .input('InvoiceID', InvoiceID)
        .input('AmountPaid', AmountPaid)
        .input('PaymentDate', PaymentDate)
        .input('Method', Method)
        .query('UPDATE Payments SET InvoiceID=@InvoiceID, AmountPaid=@AmountPaid, PaymentDate=@PaymentDate, Method=@Method WHERE PaymentID=@id');
    res.json({ message: 'Payment updated successfully' });
}));

app.delete('/api/payments/:id', asyncHandler(async (req, res) => {
    const { id } = req.params;
    const pool = await poolPromise;
    await pool.request().input('id', id).query('DELETE FROM Payments WHERE PaymentID=@id');
    res.json({ message: 'Payment deleted successfully' });
}));

// Tracking
app.get('/api/tracking/:shipmentId', asyncHandler(async (req, res) => {
    const pool = await poolPromise;
    const { shipmentId } = req.params;
    const result = await pool.request()
        .input('ShipmentID', shipmentId)
        .query('SELECT * FROM ShipmentStatusHistory WHERE ShipmentID = @ShipmentID ORDER BY UpdatedAt DESC');
    res.json(result.recordset);
}));

// Lookup endpoints for forms
app.get('/api/ports', asyncHandler(async (req, res) => {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT * FROM Ports');
    res.json(result.recordset);
}));

app.get('/api/carriers', asyncHandler(async (req, res) => {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT * FROM Carriers ORDER BY CarrierID DESC');
    res.json(result.recordset);
}));

app.post('/api/carriers', asyncHandler(async (req, res) => {
    const { CarrierName, VesselName, ContactEmail } = req.body;
    const pool = await poolPromise;
    await pool.request()
        .input('CarrierName', CarrierName)
        .input('VesselName', VesselName)
        .input('ContactEmail', ContactEmail)
        .query('INSERT INTO Carriers (CarrierName, VesselName, ContactEmail) VALUES (@CarrierName, @VesselName, @ContactEmail)');
    res.status(201).json({ message: 'Carrier created successfully' });
}));

app.put('/api/carriers/:id', asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { CarrierName, VesselName, ContactEmail } = req.body;
    const pool = await poolPromise;
    await pool.request()
        .input('id', id)
        .input('CarrierName', CarrierName)
        .input('VesselName', VesselName)
        .input('ContactEmail', ContactEmail)
        .query('UPDATE Carriers SET CarrierName=@CarrierName, VesselName=@VesselName, ContactEmail=@ContactEmail WHERE CarrierID=@id');
    res.json({ message: 'Carrier updated successfully' });
}));

app.delete('/api/carriers/:id', asyncHandler(async (req, res) => {
    const { id } = req.params;
    const pool = await poolPromise;
    await pool.request().input('id', id).query('DELETE FROM Carriers WHERE CarrierID=@id');
    res.json({ message: 'Carrier deleted successfully' });
}));

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: err.message || 'Something broke on the server!' });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
