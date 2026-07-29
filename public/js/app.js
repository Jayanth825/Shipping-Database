const pkMap = {
    clients: 'client_id',
    shipments: 'shipment_id',
    cargo: 'cargo_id',
    invoices: 'invoice_id',
    payments: 'payment_id',
    carriers: 'carrier_id',
    ports: 'port_id',
    countries: 'country_id'
};

// Utility to fetch data using Supabase Client
async function fetchData(endpoint) {
    try {
        if (endpoint === '/dashboard') {
            const [
                { count: totalShipments, error: errS },
                { count: pendingShipments, error: errP },
                { count: totalClients, error: errC },
                { count: unpaidInvoices, error: errI }
            ] = await Promise.all([
                supabase.from('shipments').select('*', { count: 'exact', head: true }),
                supabase.from('shipments').select('*', { count: 'exact', head: true }).eq('status', 'Pending'),
                supabase.from('clients').select('*', { count: 'exact', head: true }),
                supabase.from('invoices').select('*', { count: 'exact', head: true }).eq('status', 'Unpaid')
            ]);
            if (errS || errP || errC || errI) {
                console.error('Error fetching dashboard stats:', { errS, errP, errC, errI });
                return null;
            }
            return {
                totalShipments,
                pendingShipments,
                totalClients,
                unpaidInvoices
            };
        }

        if (endpoint === '/clients') {
            const { data, error } = await supabase.from('clients').select('*').order('client_id', { ascending: false });
            if (error) throw error;
            return data;
        }

        if (endpoint === '/shipments') {
            try {
                const { data, error } = await supabase.from('shipments')
                    .select(`
                        *,
                        clients (full_name),
                        origin_port:ports!origin_port_id (port_name),
                        destination_port:ports!destination_port_id (port_name)
                    `)
                    .order('shipment_id', { ascending: false });
                if (error) throw error;
                return data.map(s => ({
                    ...s,
                    client_name: s.clients ? s.clients.full_name : '-',
                    origin_port_name: s.origin_port ? s.origin_port.port_name : '-',
                    destination_port_name: s.destination_port ? s.destination_port.port_name : '-'
                }));
            } catch (e) {
                console.warn('Direct join select failed, using client-side fallback join:', e);
                const [shipmentsRes, clientsRes, portsRes] = await Promise.all([
                    supabase.from('shipments').select('*').order('shipment_id', { ascending: false }),
                    supabase.from('clients').select('client_id, full_name'),
                    supabase.from('ports').select('port_id, port_name')
                ]);
                if (shipmentsRes.error) throw shipmentsRes.error;
                const clientsMap = new Map(clientsRes.data?.map(c => [c.client_id, c.full_name]));
                const portsMap = new Map(portsRes.data?.map(p => [p.port_id, p.port_name]));
                return shipmentsRes.data.map(s => ({
                    ...s,
                    client_name: clientsMap.get(s.client_id) || '-',
                    origin_port_name: portsMap.get(s.origin_port_id) || '-',
                    destination_port_name: portsMap.get(s.destination_port_id) || '-'
                }));
            }
        }

        if (endpoint === '/carriers') {
            const { data, error } = await supabase.from('carriers').select('*').order('carrier_id', { ascending: false });
            if (error) throw error;
            return data;
        }

        if (endpoint === '/ports') {
            const { data, error } = await supabase.from('ports').select('*');
            if (error) throw error;
            return data;
        }

        if (endpoint === '/cargo') {
            const { data, error } = await supabase.from('cargo').select('*').order('cargo_id', { ascending: false });
            if (error) throw error;
            return data;
        }

        if (endpoint === '/invoices') {
            const { data, error } = await supabase.from('invoices').select('*').order('invoice_id', { ascending: false });
            if (error) throw error;
            return data;
        }

        if (endpoint === '/payments') {
            const { data, error } = await supabase.from('payments').select('*').order('payment_id', { ascending: false });
            if (error) throw error;
            return data;
        }

        if (endpoint.startsWith('/tracking/')) {
            const shipmentId = endpoint.split('/').pop();
            const { data, error } = await supabase.from('shipment_status_history')
                .select('*')
                .eq('shipment_id', shipmentId)
                .order('updated_at', { ascending: false });
            if (error) throw error;
            return data;
        }

        throw new Error('Unsupported fetch endpoint: ' + endpoint);
    } catch (error) {
        console.error('Error fetching data:', error);
        return null;
    }
}

// Utility to post data using Supabase Client
async function postData(endpoint, data) {
    try {
        const tableName = endpoint.replace('/', '');
        const { data: inserted, error } = await supabase.from(tableName).insert([data]).select();
        if (error) throw error;
        return { message: 'Successfully saved', data: inserted };
    } catch (error) {
        console.error('Error posting data:', error);
        alert('Failed to save data. Please check console for details.');
        return null;
    }
}

// Utility to put (update) data using Supabase Client
async function putData(endpoint, data) {
    try {
        const parts = endpoint.split('/').filter(Boolean);
        const tableName = parts[0];
        const id = parts[1];
        const pkField = pkMap[tableName];
        if (!pkField) throw new Error('Unknown table: ' + tableName);

        const { data: updated, error } = await supabase.from(tableName)
            .update(data)
            .eq(pkField, id)
            .select();
        if (error) throw error;
        return { message: 'Successfully updated', data: updated };
    } catch (error) {
        console.error('Error updating data:', error);
        alert('Failed to update data. Please check console for details.');
        return null;
    }
}

// Utility to delete data using Supabase Client
async function deleteData(endpoint, callback) {
    if (!confirm('Are you sure you want to delete this?')) return;
    
    try {
        const parts = endpoint.split('/').filter(Boolean);
        const tableName = parts[0];
        const id = parts[1];
        const pkField = pkMap[tableName];
        if (!pkField) throw new Error('Unknown table: ' + tableName);

        const { error } = await supabase.from(tableName)
            .delete()
            .eq(pkField, id);
        if (error) throw error;
        
        alert('Successfully deleted');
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
            <td>${client.client_id}</td>
            <td>${client.full_name}</td>
            <td>${client.email}</td>
            <td>${client.phone || '-'}</td>
            <td><span class="badge">${client.client_type}</span></td>
            <td class="action-buttons">
                <button class="btn btn-sm btn-edit" onclick='openEditClient(${JSON.stringify(client).replace(/'/g, "&#39;")})'>Edit</button>
                <button class="btn btn-sm btn-delete" onclick="deleteData('/clients/${client.client_id}', loadClients)">Delete</button>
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
            <td>${shipment.shipment_id}</td>
            <td>${shipment.client_name}</td>
            <td>${shipment.origin_port_name}</td>
            <td>${shipment.destination_port_name}</td>
            <td>${formatDate(shipment.shipment_date)}</td>
            <td><span class="badge ${getStatusBadgeClass(shipment.status)}">${shipment.status}</span></td>
            <td class="action-buttons">
                <button class="btn btn-sm btn-edit" onclick='openEditShipment(${JSON.stringify(shipment).replace(/'/g, "&#39;")})'>Edit</button>
                <button class="btn btn-sm btn-delete" onclick="deleteData('/shipments/${shipment.shipment_id}', loadShipments)">Delete</button>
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
    const clientsSelect = document.getElementById('client_id');
    const carriersSelect = document.getElementById('carrier_id');
    const originSelect = document.getElementById('origin_port_id');
    const destSelect = document.getElementById('destination_port_id');

    if (clientsSelect) {
        const clients = await fetchData('/clients');
        clientsSelect.innerHTML = '';
        clients?.forEach(c => clientsSelect.add(new Option(c.full_name, c.client_id)));
    }
    
    if (carriersSelect) {
        const carriers = await fetchData('/carriers');
        carriersSelect.innerHTML = '';
        carriers?.forEach(c => carriersSelect.add(new Option(c.carrier_name, c.carrier_id)));
    }
    
    if (originSelect && destSelect) {
        const ports = await fetchData('/ports');
        originSelect.innerHTML = '';
        destSelect.innerHTML = '';
        ports?.forEach(p => {
            originSelect.add(new Option(p.port_name, p.port_id));
            destSelect.add(new Option(p.port_name, p.port_id));
        });
    }
}

// Call appropriate load functions based on current page
document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname;
    
    if (path.endsWith('index.html') || path === '/' || path.endsWith('/')) {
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
