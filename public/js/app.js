const API_URL = '/api';

// Utility to fetch data
async function fetchData(endpoint) {
    try {
        const response = await fetch(`${API_URL}${endpoint}`);
        if (!response.ok) throw new Error('Network response was not ok');
        return await response.json();
    } catch (error) {
        console.error('Error fetching data:', error);
        return null;
    }
}

// Utility to post data
async function postData(endpoint, data) {
    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Error submitting data');
        return await response.json();
    } catch (error) {
        console.error('Error posting data:', error);
        alert('Failed to save data. Please check console for details.');
        return null;
    }
}

// Utility to put (update) data
async function putData(endpoint, data) {
    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Error updating data');
        return await response.json();
    } catch (error) {
        console.error('Error updating data:', error);
        alert('Failed to update data. Please check console for details.');
        return null;
    }
}

// Utility to delete data
async function deleteData(endpoint, callback) {
    if (!confirm('Are you sure you want to delete this?')) return;
    
    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'DELETE'
        });
        if (!response.ok) throw new Error('Error deleting data');
        
        const result = await response.json();
        alert(result.message || 'Successfully deleted');
        if (callback) callback();
    } catch (error) {
        console.error('Error deleting data:', error);
        alert('Failed to delete data. Please check console for details.');
    }
}

// Modal Utilities
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('show');
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('show');
}

window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('show');
    }
});

// Format date to local string
function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString();
}

// Helper to get status badge class
function getStatusBadgeClass(status) {
    if (!status) return '';
    return status.toLowerCase().replace(' ', '-');
}

// Load Dashboard Data
async function loadDashboard() {
    const data = await fetchData('/dashboard');
    if (data) {
        document.getElementById('total-shipments').textContent = data.totalShipments;
        document.getElementById('pending-shipments').textContent = data.pendingShipments;
        document.getElementById('total-clients').textContent = data.totalClients;
        document.getElementById('unpaid-invoices').textContent = data.unpaidInvoices;
    }
}

// Load Clients
async function loadClients() {
    const clients = await fetchData('/clients');
    const tbody = document.getElementById('clients-table-body');
    if (!clients || !tbody) return;
    
    tbody.innerHTML = '';
    clients.forEach(client => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${client.ClientID}</td>
            <td>${client.FullName}</td>
            <td>${client.Email}</td>
            <td>${client.Phone || '-'}</td>
            <td><span class="badge">${client.Type}</span></td>
            <td class="action-buttons">
                <button class="btn btn-sm btn-edit" onclick='openEditClient(${JSON.stringify(client).replace(/'/g, "&#39;")})'>Edit</button>
                <button class="btn btn-sm btn-delete" onclick="deleteData('/clients/${client.ClientID}', loadClients)">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Load Shipments
async function loadShipments() {
    const shipments = await fetchData('/shipments');
    const tbody = document.getElementById('shipments-table-body');
    if (!shipments || !tbody) return;
    
    tbody.innerHTML = '';
    shipments.forEach(shipment => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${shipment.ShipmentID}</td>
            <td>${shipment.ClientName}</td>
            <td>${shipment.OriginPort}</td>
            <td>${shipment.DestinationPort}</td>
            <td>${formatDate(shipment.ShipmentDate)}</td>
            <td><span class="badge ${getStatusBadgeClass(shipment.Status)}">${shipment.Status}</span></td>
            <td class="action-buttons">
                <button class="btn btn-sm btn-edit" onclick='openEditShipment(${JSON.stringify(shipment).replace(/'/g, "&#39;")})'>Edit</button>
                <button class="btn btn-sm btn-delete" onclick="deleteData('/shipments/${shipment.ShipmentID}', loadShipments)">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Setup generic form handlers
function setupFormHandler(formId, endpoint, successCallback) {
    const form = document.getElementById(formId);
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());
            
            const result = await postData(endpoint, data);
            if (result) {
                alert(result.message || 'Successfully saved');
                form.reset();
                if (successCallback) successCallback();
            }
        });
    }
}

// Initialize Dropdowns for Shipments form
async function initShipmentForm() {
    const clientsSelect = document.getElementById('ClientID');
    const carriersSelect = document.getElementById('CarrierID');
    const originSelect = document.getElementById('OriginPortID');
    const destSelect = document.getElementById('DestinationPortID');

    if (clientsSelect) {
        const clients = await fetchData('/clients');
        clients?.forEach(c => clientsSelect.add(new Option(c.FullName, c.ClientID)));
    }
    
    if (carriersSelect) {
        const carriers = await fetchData('/carriers');
        carriers?.forEach(c => carriersSelect.add(new Option(c.CarrierName, c.CarrierID)));
    }
    
    if (originSelect && destSelect) {
        const ports = await fetchData('/ports');
        ports?.forEach(p => {
            originSelect.add(new Option(p.PortName, p.PortID));
            destSelect.add(new Option(p.PortName, p.PortID));
        });
    }
}

// Call appropriate load functions based on current page
document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname;
    
    if (path.endsWith('index.html') || path === '/') {
        loadDashboard();
    } else if (path.endsWith('clients.html')) {
        loadClients();
        setupFormHandler('add-client-form', '/clients', loadClients);
    } else if (path.endsWith('shipments.html')) {
        loadShipments();
        initShipmentForm();
        setupFormHandler('add-shipment-form', '/shipments', loadShipments);
    }
});
