// ============================================
// ROLE-BASED E-COMMERCE OPERATIONS PORTAL
// ============================================

// Application State
let currentUser = null;
let currentRole = null;
let editingProductId = null;
let editingUserId = null;
let editingInventoryId = null;

// Role Permissions Configuration
const rolePermissions = {
    admin: {
        dashboard: true,
        products: true,
        orders: true,
        inventory: true,
        users: true,
        reports: true,
        merchants: true,
        payments: true,
        tickets: true
    },
    manager: {
        dashboard: true,
        products: true,
        orders: true,
        inventory: true,
        users: false,
        reports: true,
        merchants: true,
        payments: true,
        tickets: true
    },
    agent: {
        dashboard: true,
        products: false,
        orders: true,
        inventory: true,
        users: false,
        reports: false,
        merchants: true,
        payments: true,
        tickets: true
    }
};

// Sample Data Storage
let products = JSON.parse(localStorage.getItem('portal_products')) || [
    { id: 1, name: "Wireless Headphones", category: "electronics", price: 99.99, stock: 45, status: "active", description: "Premium wireless headphones", image: "🎧", sku: "ELEC-001", minThreshold: 10 },
    { id: 2, name: "Smart Watch", category: "electronics", price: 249.99, stock: 23, status: "active", description: "Feature-rich smartwatch", image: "⌚", sku: "ELEC-002", minThreshold: 5 },
    { id: 3, name: "Cotton T-Shirt", category: "clothing", price: 29.99, stock: 8, status: "active", description: "Comfortable cotton t-shirt", image: "👕", sku: "CLO-001", minThreshold: 10 },
    { id: 4, name: "Denim Jeans", category: "clothing", price: 79.99, stock: 15, status: "active", description: "Classic fit denim jeans", image: "👖", sku: "CLO-002", minThreshold: 10 },
    { id: 5, name: "The Great Gatsby", category: "books", price: 12.99, stock: 32, status: "active", description: "Classic American novel", image: "📚", sku: "BOOK-001", minThreshold: 5 },
    { id: 6, name: "Coffee Maker", category: "home", price: 89.99, stock: 12, status: "active", description: "Programmable coffee maker", image: "☕", sku: "HOME-001", minThreshold: 5 }
];

let orders = JSON.parse(localStorage.getItem('portal_orders')) || [
    { id: 1001, customer: "John Doe", email: "john@example.com", date: "2024-01-15", items: [{ name: "Wireless Headphones", qty: 2, price: 99.99 }], total: 199.98, status: "processing" },
    { id: 1002, customer: "Jane Smith", email: "jane@example.com", date: "2024-01-14", items: [{ name: "Smart Watch", qty: 1, price: 249.99 }], total: 249.99, status: "shipped" },
    { id: 1003, customer: "Bob Johnson", email: "bob@example.com", date: "2024-01-13", items: [{ name: "Cotton T-Shirt", qty: 3, price: 29.99 }, { name: "Denim Jeans", qty: 1, price: 79.99 }], total: 169.96, status: "delivered" },
    { id: 1004, customer: "Alice Brown", email: "alice@example.com", date: "2024-01-12", items: [{ name: "Coffee Maker", qty: 1, price: 89.99 }], total: 89.99, status: "pending" }
];

let users = JSON.parse(localStorage.getItem('portal_users')) || [
    { id: 1, name: "Admin User", email: "admin@nstore.com", role: "admin", status: "active", lastLogin: "2024-01-15 10:30" },
    { id: 2, name: "Manager One", email: "manager@nstore.com", role: "manager", status: "active", lastLogin: "2024-01-15 09:15" },
    { id: 3, name: "Operations Agent", email: "agent@nstore.com", role: "agent", status: "active", lastLogin: "2024-01-14 16:45" },
    { id: 4, name: "Agent Two", email: "agent2@nstore.com", role: "agent", status: "active", lastLogin: "2024-01-15 11:20" }
];

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Check if user is already logged in
    const savedUser = localStorage.getItem('portal_currentUser');
    if (savedUser) {
        const userData = JSON.parse(savedUser);
        loginUser(userData.username, userData.role);
    } else {
        showLoginPage();
    }

    // Setup event listeners
    setupEventListeners();
}

function setupEventListeners() {
    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    // Sidebar toggle
    const sidebarToggle = document.getElementById('sidebarToggle');
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', toggleSidebar);
    }

    // Modal overlay
    const modalOverlay = document.getElementById('modalOverlay');
    if (modalOverlay) {
        modalOverlay.addEventListener('click', () => closeAllModals());
    }

    // Product form
    const productForm = document.getElementById('productForm');
    if (productForm) {
        productForm.addEventListener('submit', handleProductSubmit);
    }

    // User form
    const userForm = document.getElementById('userForm');
    if (userForm) {
        userForm.addEventListener('submit', handleUserSubmit);
    }

    // Inventory form
    const inventoryForm = document.getElementById('inventoryForm');
    if (inventoryForm) {
        inventoryForm.addEventListener('submit', handleInventorySubmit);
    }

    // Add product button
    const addProductBtn = document.getElementById('addProductBtn');
    if (addProductBtn) {
        addProductBtn.addEventListener('click', () => openProductModal());
    }

    // Add user button
    const addUserBtn = document.getElementById('addUserBtn');
    if (addUserBtn) {
        addUserBtn.addEventListener('click', () => openUserModal());
    }

    // Search and filters
    const productSearch = document.getElementById('productSearch');
    if (productSearch) {
        productSearch.addEventListener('input', () => renderProducts());
    }

    const productCategoryFilter = document.getElementById('productCategoryFilter');
    if (productCategoryFilter) {
        productCategoryFilter.addEventListener('change', () => renderProducts());
    }

    const orderStatusFilter = document.getElementById('orderStatusFilter');
    if (orderStatusFilter) {
        orderStatusFilter.addEventListener('change', () => renderOrders());
    }

    const reportPeriod = document.getElementById('reportPeriod');
    if (reportPeriod) {
        reportPeriod.addEventListener('change', () => renderReports());
    }

    // Notification button
    const notificationBtn = document.getElementById('notificationBtn');
    if (notificationBtn) {
        notificationBtn.addEventListener('click', showNotifications);
    }
}

// ============================================
// AUTHENTICATION
// ============================================

function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;

    if (!username || !password || !role) {
        showNotification('Please fill in all fields', 'error');
        return;
    }

    loginUser(username, role);
}

function loginUser(username, role) {
    currentUser = username;
    currentRole = role;

    // Save to localStorage
    localStorage.setItem('portal_currentUser', JSON.stringify({ username, role }));

    // Hide login page, show portal
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('portalPage').style.display = 'flex';

    // Update UI
    document.getElementById('userName').textContent = username;
    document.getElementById('userRole').textContent = role.charAt(0).toUpperCase() + role.slice(1);

    // Setup navigation based on role
    setupNavigation();
    
    // Load initial view
    showView('dashboard');
    
    showNotification(`Welcome, ${username}!`, 'success');
}

function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        currentUser = null;
        currentRole = null;
        localStorage.removeItem('portal_currentUser');
        showLoginPage();
        showNotification('Logged out successfully', 'success');
    }
}

function showLoginPage() {
    document.getElementById('loginPage').style.display = 'flex';
    document.getElementById('portalPage').style.display = 'none';
    document.getElementById('loginForm').reset();
}

// ============================================
// NAVIGATION
// ============================================

function setupNavigation() {
    const sidebarNav = document.getElementById('sidebarNav');
    const permissions = rolePermissions[currentRole] || {};

    const navItems = [
        { id: 'dashboard', label: 'Dashboard', icon: 'fa-chart-line', permission: permissions.dashboard },
        { id: 'products', label: 'Products', icon: 'fa-box', permission: permissions.products },
        { id: 'orders', label: 'Orders', icon: 'fa-shopping-cart', permission: permissions.orders },
        { id: 'inventory', label: 'Inventory', icon: 'fa-warehouse', permission: permissions.inventory },
        { id: 'users', label: 'Users', icon: 'fa-users', permission: permissions.users },
        { id: 'reports', label: 'Reports', icon: 'fa-chart-bar', permission: permissions.reports }
    ];

    sidebarNav.innerHTML = navItems
        .filter(item => item.permission)
        .map(item => `
            <a href="#" class="nav-item" onclick="showView('${item.id}'); return false;">
                <i class="fas ${item.icon}"></i>
                <span>${item.label}</span>
            </a>
        `).join('');

    // Add active class to first item
    const firstNavItem = sidebarNav.querySelector('.nav-item');
    if (firstNavItem) {
        firstNavItem.classList.add('active');
    }
}

function showView(viewId) {
    // Hide all views
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });

    // Show selected view
    const targetView = document.getElementById(`${viewId}View`);
    if (targetView) {
        targetView.classList.add('active');
    }

    // Update page title
    const titles = {
        dashboard: 'Dashboard',
        products: 'Product Management',
        orders: 'Order Management',
        inventory: 'Inventory Management',
        users: 'User Management',
        reports: 'Reports & Analytics'
    };
    document.getElementById('pageTitle').textContent = titles[viewId] || 'Dashboard';

    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    const activeNav = Array.from(document.querySelectorAll('.nav-item')).find(item => 
        item.getAttribute('onclick')?.includes(viewId)
    );
    if (activeNav) {
        activeNav.classList.add('active');
    }

    // Load view data
    switch(viewId) {
        case 'dashboard':
            renderDashboard();
            break;
        case 'products':
            renderProducts();
            break;
        case 'orders':
            renderOrders();
            break;
        case 'inventory':
            renderInventory();
            break;
        case 'users':
            renderUsers();
            break;
        case 'reports':
            renderReports();
            break;
    }
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('collapsed');
}

// ============================================
// DASHBOARD
// ============================================

function renderDashboard() {
    // Calculate statistics
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const totalProducts = products.length;
    const totalUsers = users.length;
    
    // Workflow-specific stats
    const pendingMerchants = merchants.filter(m => m.status === 'pending' || m.status === 'under_review').length;
    const pendingPayments = payments.filter(p => p.status === 'pending').length;
    const openTickets = tickets.filter(t => t.status === 'open' || t.status === 'in_progress').length;
    const pendingTasks = tasks.filter(t => t.status === 'pending').length;

    // Update stat cards
    document.getElementById('statOrders').textContent = totalOrders;
    document.getElementById('statRevenue').textContent = `$${totalRevenue.toFixed(2)}`;
    document.getElementById('statProducts').textContent = totalProducts;
    document.getElementById('statUsers').textContent = totalUsers;

    // Render recent orders
    renderRecentOrders();
    
    // Render low stock alerts
    renderLowStockAlerts();
    
    // Add workflow alerts to dashboard
    updateWorkflowAlerts(pendingMerchants, pendingPayments, openTickets, pendingTasks);
}

function renderRecentOrders() {
    const recentOrders = orders.slice(0, 5).reverse();
    const container = document.getElementById('recentOrdersList');
    
    if (recentOrders.length === 0) {
        container.innerHTML = '<p class="empty-state">No recent orders</p>';
        return;
    }

    container.innerHTML = recentOrders.map(order => `
        <div class="list-item">
            <div class="list-item-main">
                <div class="list-item-title">Order #${order.id}</div>
                <div class="list-item-subtitle">${order.customer} • ${formatDate(order.date)}</div>
                </div>
            <div class="list-item-meta">
                <span class="status-badge status-${order.status}">${order.status}</span>
                <span class="list-item-value">$${order.total.toFixed(2)}</span>
            </div>
        </div>
    `).join('');
}

function renderLowStockAlerts() {
    const lowStock = products.filter(p => p.stock <= p.minThreshold);
    const container = document.getElementById('lowStockList');
    
    if (lowStock.length === 0) {
        container.innerHTML = '<p class="empty-state">All products are well stocked</p>';
        return;
    }

    container.innerHTML = lowStock.map(product => `
        <div class="list-item">
            <div class="list-item-main">
                <div class="list-item-title">${product.image} ${product.name}</div>
                <div class="list-item-subtitle">SKU: ${product.sku}</div>
                </div>
            <div class="list-item-meta">
                <span class="stock-warning">${product.stock} left</span>
            </div>
        </div>
    `).join('');
}

function updateWorkflowAlerts(pendingMerchants, pendingPayments, openTickets, pendingTasks) {
    // Create notifications for workflow items that need attention
    if (pendingMerchants > 0 && !notifications.find(n => n.title === 'Pending Merchant Reviews' && !n.read)) {
        addNotification('Pending Merchant Reviews', `${pendingMerchants} merchant application(s) awaiting review`, 'info');
    }
    
    if (pendingPayments > 0 && !notifications.find(n => n.title === 'Pending Payments' && !n.read)) {
        addNotification('Pending Payments', `${pendingPayments} payment(s) need reconciliation`, 'warning');
    }
    
    if (openTickets > 0 && !notifications.find(n => n.title === 'Open Support Tickets' && !n.read)) {
        addNotification('Open Support Tickets', `${openTickets} ticket(s) require attention`, 'info');
    }
    
    if (pendingTasks > 0 && !notifications.find(n => n.title === 'Pending Tasks' && !n.read)) {
        addNotification('Pending Tasks', `${pendingTasks} task(s) in queue`, 'info');
    }
}

// ============================================
// PRODUCTS
// ============================================

function renderProducts() {
    const searchQuery = document.getElementById('productSearch')?.value.toLowerCase() || '';
    const categoryFilter = document.getElementById('productCategoryFilter')?.value || '';
    
    let filtered = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchQuery) ||
                            product.description?.toLowerCase().includes(searchQuery);
        const matchesCategory = !categoryFilter || product.category === categoryFilter;
        return matchesSearch && matchesCategory;
    });

    const tbody = document.getElementById('productsTableBody');
    if (!tbody) return;

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No products found</td></tr>';
        return;
    }

    tbody.innerHTML = filtered.map(product => `
        <tr>
            <td><span class="product-image-cell">${product.image || '📦'}</span></td>
            <td><strong>${product.name}</strong></td>
            <td><span class="category-badge">${product.category}</span></td>
            <td>$${product.price.toFixed(2)}</td>
            <td><span class="stock-badge ${product.stock <= product.minThreshold ? 'low-stock' : ''}">${product.stock}</span></td>
            <td><span class="status-badge status-${product.status}">${product.status}</span></td>
            <td>
                <div class="action-buttons">
                    ${canEditProducts() ? `
                        <button class="btn-icon" onclick="editProduct(${product.id})" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon btn-danger" onclick="deleteProduct(${product.id})" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    ` : '<span class="text-muted">No access</span>'}
                </div>
            </td>
        </tr>
    `).join('');
}

function openProductModal(productId = null) {
    if (!canEditProducts()) {
        showNotification('You do not have permission to edit products', 'error');
        return;
    }

    editingProductId = productId;
    const modal = document.getElementById('productModal');
    const form = document.getElementById('productForm');
    
    if (productId) {
    const product = products.find(p => p.id === productId);
        document.getElementById('productModalTitle').textContent = 'Edit Product';
        document.getElementById('productName').value = product.name;
        document.getElementById('productCategory').value = product.category;
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productStock').value = product.stock;
        document.getElementById('productDescription').value = product.description || '';
        document.getElementById('productImage').value = product.image || '';
    } else {
        document.getElementById('productModalTitle').textContent = 'Add Product';
        form.reset();
    }
    
    openModal('productModal');
}

function handleProductSubmit(e) {
    e.preventDefault();
    
    const productData = {
        name: document.getElementById('productName').value,
        category: document.getElementById('productCategory').value,
        price: parseFloat(document.getElementById('productPrice').value),
        stock: parseInt(document.getElementById('productStock').value),
        description: document.getElementById('productDescription').value,
        image: document.getElementById('productImage').value || '📦',
        status: 'active',
        sku: `SKU-${Date.now()}`,
        minThreshold: 10
    };

    if (editingProductId) {
        // Update existing
        const index = products.findIndex(p => p.id === editingProductId);
        products[index] = { ...products[index], ...productData };
        showNotification('Product updated successfully', 'success');
    } else {
        // Add new
        productData.id = Math.max(...products.map(p => p.id), 0) + 1;
        products.push(productData);
        showNotification('Product added successfully', 'success');
    }

    saveProducts();
    renderProducts();
    closeModal('productModal');
}

function editProduct(id) {
    openProductModal(id);
}

function deleteProduct(id) {
    if (!canEditProducts()) {
        showNotification('You do not have permission to delete products', 'error');
        return;
    }

    if (confirm('Are you sure you want to delete this product?')) {
        products = products.filter(p => p.id !== id);
        saveProducts();
        renderProducts();
        showNotification('Product deleted successfully', 'success');
    }
}

function canEditProducts() {
    return currentRole === 'admin' || currentRole === 'manager';
}

// ============================================
// ORDERS
// ============================================

function renderOrders() {
    const statusFilter = document.getElementById('orderStatusFilter')?.value || '';
    
    let filtered = orders;
    if (statusFilter) {
        filtered = orders.filter(order => order.status === statusFilter);
    }

    const tbody = document.getElementById('ordersTableBody');
    if (!tbody) return;

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No orders found</td></tr>';
        return;
    }

    tbody.innerHTML = filtered.map(order => `
        <tr>
            <td><strong>#${order.id}</strong></td>
            <td>
                <div>${order.customer}</div>
                <small class="text-muted">${order.email}</small>
            </td>
            <td>${formatDate(order.date)}</td>
            <td>${order.items.length} item(s)</td>
            <td><strong>$${order.total.toFixed(2)}</strong></td>
            <td><span class="status-badge status-${order.status}">${order.status}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon" onclick="viewOrder(${order.id})" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                    ${canEditOrders() ? `
                        <select class="status-select" onchange="updateOrderStatus(${order.id}, this.value)">
                            <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
                            <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Processing</option>
                            <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>Shipped</option>
                            <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Delivered</option>
                            <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                        </select>
                    ` : ''}
                </div>
            </td>
        </tr>
    `).join('');
}

function viewOrder(id) {
    const order = orders.find(o => o.id === id);
    if (!order) return;

    const modalBody = document.getElementById('orderModalBody');
    modalBody.innerHTML = `
        <div class="order-details">
            <div class="detail-section">
                <h4>Order Information</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Order ID:</label>
                        <span>#${order.id}</span>
                    </div>
                    <div class="detail-item">
                        <label>Date:</label>
                        <span>${formatDate(order.date)}</span>
                    </div>
                    <div class="detail-item">
                        <label>Status:</label>
                        <span class="status-badge status-${order.status}">${order.status}</span>
                    </div>
                    <div class="detail-item">
                        <label>Total:</label>
                        <span><strong>$${order.total.toFixed(2)}</strong></span>
                    </div>
                </div>
            </div>
            <div class="detail-section">
                <h4>Customer Information</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Name:</label>
                        <span>${order.customer}</span>
                    </div>
                    <div class="detail-item">
                        <label>Email:</label>
                        <span>${order.email}</span>
                    </div>
                </div>
            </div>
            <div class="detail-section">
                <h4>Order Items</h4>
                <table class="items-table">
                    <thead>
                        <tr>
                            <th>Item</th>
                            <th>Quantity</th>
                            <th>Price</th>
                            <th>Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${order.items.map(item => `
                            <tr>
                                <td>${item.name}</td>
                                <td>${item.qty}</td>
                                <td>$${item.price.toFixed(2)}</td>
                                <td>$${(item.qty * item.price).toFixed(2)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colspan="3"><strong>Total</strong></td>
                            <td><strong>$${order.total.toFixed(2)}</strong></td>
                        </tr>
                    </tfoot>
                </table>
            </div>
            </div>
        `;

    openModal('orderModal');
}

function updateOrderStatus(id, newStatus) {
    if (!canEditOrders()) {
        showNotification('You do not have permission to update orders', 'error');
        return;
    }

    const order = orders.find(o => o.id === id);
    if (order) {
        order.status = newStatus;
        saveOrders();
        renderOrders();
        renderDashboard(); // Update dashboard stats
        showNotification('Order status updated', 'success');
    }
}

function canEditOrders() {
    return currentRole === 'admin' || currentRole === 'manager' || currentRole === 'operator';
}

// ============================================
// INVENTORY
// ============================================

function renderInventory() {
    const tbody = document.getElementById('inventoryTableBody');
    if (!tbody) return;

    if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No inventory items</td></tr>';
        return;
    }

    tbody.innerHTML = products.map(product => {
        const isLowStock = product.stock <= product.minThreshold;
        const lastUpdated = product.lastUpdated || 'N/A';
        
        return `
            <tr>
                <td>
                    <div class="product-info-cell">
                        <span class="product-image-cell">${product.image || '📦'}</span>
                        <span><strong>${product.name}</strong></span>
                    </div>
                </td>
                <td>${product.sku || 'N/A'}</td>
                <td><span class="stock-badge ${isLowStock ? 'low-stock' : ''}">${product.stock}</span></td>
                <td>${product.minThreshold || 10}</td>
                <td><span class="status-badge ${isLowStock ? 'status-warning' : 'status-active'}">${isLowStock ? 'Low Stock' : 'In Stock'}</span></td>
                <td>${lastUpdated}</td>
                <td>
                    ${canEditInventory() ? `
                        <button class="btn-icon" onclick="openInventoryModal(${product.id})" title="Update Stock">
                            <i class="fas fa-edit"></i>
                        </button>
                    ` : '<span class="text-muted">No access</span>'}
                </td>
            </tr>
        `;
    }).join('');
}

function openInventoryModal(productId) {
    if (!canEditInventory()) {
        showNotification('You do not have permission to update inventory', 'error');
        return;
    }

    editingInventoryId = productId;
    const product = products.find(p => p.id === productId);
    
    document.getElementById('inventoryProductName').value = product.name;
    document.getElementById('inventoryCurrentStock').value = product.stock;
    document.getElementById('inventoryAdjustment').value = '';
    document.getElementById('inventoryReason').value = '';
    
    openModal('inventoryModal');
}

function handleInventorySubmit(e) {
    e.preventDefault();
    
    const adjustment = parseInt(document.getElementById('inventoryAdjustment').value);
    const reason = document.getElementById('inventoryReason').value;
    
    if (isNaN(adjustment)) {
        showNotification('Please enter a valid adjustment value', 'error');
        return;
    }

    const product = products.find(p => p.id === editingInventoryId);
    if (product) {
        const newStock = product.stock + adjustment;
        if (newStock < 0) {
            showNotification('Stock cannot be negative', 'error');
            return;
        }
        
        product.stock = newStock;
        product.lastUpdated = new Date().toLocaleString();
        
        saveProducts();
        renderInventory();
        renderDashboard(); // Update low stock alerts
        closeModal('inventoryModal');
        showNotification('Inventory updated successfully', 'success');
    }
}

function canEditInventory() {
    return currentRole === 'admin' || currentRole === 'manager' || currentRole === 'operator';
}

// ============================================
// USERS
// ============================================

function renderUsers() {
    if (!canManageUsers()) {
        document.getElementById('usersView').innerHTML = '<div class="empty-state"><p>You do not have permission to view users</p></div>';
        return;
    }

    const tbody = document.getElementById('usersTableBody');
    if (!tbody) return;

    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No users found</td></tr>';
        return;
    }

    tbody.innerHTML = users.map(user => `
        <tr>
            <td><strong>${user.name}</strong></td>
            <td>${user.email}</td>
            <td><span class="role-badge role-${user.role}">${user.role}</span></td>
            <td><span class="status-badge status-${user.status}">${user.status}</span></td>
            <td>${user.lastLogin || 'Never'}</td>
            <td>
                <div class="action-buttons">
                    ${currentRole === 'admin' ? `
                        <button class="btn-icon" onclick="editUser(${user.id})" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon btn-danger" onclick="deleteUser(${user.id})" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    ` : '<span class="text-muted">No access</span>'}
                </div>
            </td>
        </tr>
    `).join('');
}

function openUserModal(userId = null) {
    if (!canManageUsers()) {
        showNotification('You do not have permission to manage users', 'error');
        return;
    }

    editingUserId = userId;
    const modal = document.getElementById('userModal');
    
    if (userId) {
        const user = users.find(u => u.id === userId);
        document.getElementById('userModalTitle').textContent = 'Edit User';
        document.getElementById('userName').value = user.name;
        document.getElementById('userEmail').value = user.email;
        document.getElementById('userRole').value = user.role;
        document.getElementById('userStatus').value = user.status;
    } else {
        document.getElementById('userModalTitle').textContent = 'Add User';
        document.getElementById('userForm').reset();
    }
    
    openModal('userModal');
}

function handleUserSubmit(e) {
    e.preventDefault();
    
    const userData = {
        name: document.getElementById('userName').value,
        email: document.getElementById('userEmail').value,
        role: document.getElementById('userRole').value,
        status: document.getElementById('userStatus').value,
        lastLogin: 'Never'
    };

    if (editingUserId) {
        const index = users.findIndex(u => u.id === editingUserId);
        users[index] = { ...users[index], ...userData };
        showNotification('User updated successfully', 'success');
    } else {
        userData.id = Math.max(...users.map(u => u.id), 0) + 1;
        users.push(userData);
        showNotification('User added successfully', 'success');
    }

    saveUsers();
    renderUsers();
    closeModal('userModal');
}

function editUser(id) {
    openUserModal(id);
}

function deleteUser(id) {
    if (currentRole !== 'admin') {
        showNotification('Only administrators can delete users', 'error');
        return;
    }

    if (users.length <= 1) {
        showNotification('Cannot delete the last user', 'error');
        return;
    }

    if (confirm('Are you sure you want to delete this user?')) {
        users = users.filter(u => u.id !== id);
        saveUsers();
        renderUsers();
        showNotification('User deleted successfully', 'success');
    }
}

function canManageUsers() {
    return currentRole === 'admin';
}

// ============================================
// REPORTS
// ============================================

function renderReports() {
    const period = parseInt(document.getElementById('reportPeriod')?.value || 30);
    
    // Calculate sales data
    const salesData = calculateSalesData(period);
    
    // Render top products
    renderTopProducts(salesData.topProducts);
    
    // Render category performance
    renderCategoryPerformance(salesData.categoryData);
}

function calculateSalesData(period) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - period);
    
    const recentOrders = orders.filter(order => {
        const orderDate = new Date(order.date);
        return orderDate >= cutoffDate;
    });

    // Top products
    const productSales = {};
    recentOrders.forEach(order => {
        order.items.forEach(item => {
            if (!productSales[item.name]) {
                productSales[item.name] = { name: item.name, quantity: 0, revenue: 0 };
            }
            productSales[item.name].quantity += item.qty;
            productSales[item.name].revenue += item.qty * item.price;
        });
    });

    const topProducts = Object.values(productSales)
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5);

    // Category performance
    const categoryData = {};
    recentOrders.forEach(order => {
        order.items.forEach(item => {
            const product = products.find(p => p.name === item.name);
            if (product) {
                const category = product.category;
                if (!categoryData[category]) {
                    categoryData[category] = { name: category, revenue: 0, orders: 0 };
                }
                categoryData[category].revenue += item.qty * item.price;
                categoryData[category].orders += 1;
            }
        });
    });

    return {
        topProducts,
        categoryData: Object.values(categoryData)
    };
}

function renderTopProducts(topProducts) {
    const container = document.getElementById('topProductsList');
    if (!container) return;

    if (topProducts.length === 0) {
        container.innerHTML = '<p class="empty-state">No sales data available</p>';
        return;
    }

    container.innerHTML = topProducts.map((product, index) => `
        <div class="report-item">
            <div class="report-item-rank">#${index + 1}</div>
            <div class="report-item-info">
                <div class="report-item-name">${product.name}</div>
                <div class="report-item-details">
                    ${product.quantity} sold • $${product.revenue.toFixed(2)} revenue
                    </div>
                </div>
            </div>
        `).join('');
    }

function renderCategoryPerformance(categoryData) {
    const container = document.getElementById('categoryPerformance');
    if (!container) return;

    if (categoryData.length === 0) {
        container.innerHTML = '<p class="empty-state">No category data available</p>';
        return;
    }

    const maxRevenue = Math.max(...categoryData.map(c => c.revenue), 1);

    container.innerHTML = categoryData.map(category => {
        const percentage = (category.revenue / maxRevenue) * 100;
        return `
            <div class="category-performance-item">
                <div class="category-performance-header">
                    <span class="category-name">${category.name}</span>
                    <span class="category-revenue">$${category.revenue.toFixed(2)}</span>
                </div>
                <div class="category-performance-bar">
                    <div class="category-performance-fill" style="width: ${percentage}%"></div>
                </div>
                <div class="category-performance-footer">
                    ${category.orders} orders
                </div>
            </div>
        `;
    }).join('');
}

// ============================================
// MODALS
// ============================================

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    const overlay = document.getElementById('modalOverlay');
    if (modal && overlay) {
        modal.classList.add('active');
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    const overlay = document.getElementById('modalOverlay');
    if (modal && overlay) {
        modal.classList.remove('active');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
    }
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
    document.getElementById('modalOverlay').classList.remove('active');
    document.body.style.overflow = '';
}

// Global function for onclick handlers
window.closeModal = closeModal;
window.showView = showView;
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.viewOrder = viewOrder;
window.updateOrderStatus = updateOrderStatus;
window.openInventoryModal = openInventoryModal;
window.editUser = editUser;
window.deleteUser = deleteUser;

// ============================================
// UTILITIES
// ============================================

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function showNotifications() {
    const count = products.filter(p => p.stock <= p.minThreshold).length;
    alert(`You have ${count} low stock alert${count !== 1 ? 's' : ''}`);
}

// ============================================
// DATA PERSISTENCE
// ============================================

function saveProducts() {
    localStorage.setItem('portal_products', JSON.stringify(products));
}

function saveOrders() {
    localStorage.setItem('portal_orders', JSON.stringify(orders));
}

function saveUsers() {
    localStorage.setItem('portal_users', JSON.stringify(users));
}

// ============================================
// WORKFLOW ENHANCEMENTS - REAL OPERATIONS PROCESSES
// ============================================

// Task Queue System
let tasks = JSON.parse(localStorage.getItem('portal_tasks')) || [];
let activityLog = JSON.parse(localStorage.getItem('portal_activityLog')) || [];
let returns = JSON.parse(localStorage.getItem('portal_returns')) || [];
let notifications = JSON.parse(localStorage.getItem('portal_notifications')) || [];

// Initialize workflow data
function initializeWorkflows() {
    // Create initial tasks from pending orders
    orders.filter(o => o.status === 'pending').forEach(order => {
        if (!tasks.find(t => t.orderId === order.id && t.type === 'fulfill_order')) {
            createTask('fulfill_order', `Fulfill Order #${order.id}`, order.id, 'pending', 'high');
        }
    });

    // Create tasks for low stock items
    products.filter(p => p.stock <= p.minThreshold).forEach(product => {
        if (!tasks.find(t => t.productId === product.id && t.type === 'restock')) {
            createTask('restock', `Restock ${product.name}`, null, 'pending', 'urgent', product.id);
        }
    });

    // Generate initial activity log entries
    if (activityLog.length === 0) {
        logActivity('system', 'System initialized', 'System startup');
    }

    saveWorkflowData();
    updateNotificationBadge();
}

// Task Management
function createTask(type, title, orderId = null, status = 'pending', priority = 'normal', productId = null, merchantId = null) {
    const task = {
        id: Date.now(),
        type,
        title,
        orderId,
        productId,
        merchantId,
        status,
        priority,
        assignedTo: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        completedAt: null
    };
    
    tasks.push(task);
    logActivity('task', `Task created: ${title}`, `Task ID: ${task.id}`);
    saveWorkflowData();
    updateNotificationBadge();
    
    return task;
}

function updateTaskStatus(taskId, newStatus, assignedTo = null) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        const oldStatus = task.status;
        task.status = newStatus;
        task.updatedAt = new Date().toISOString();
        if (assignedTo) task.assignedTo = assignedTo;
        if (newStatus === 'completed') {
            task.completedAt = new Date().toISOString();
        }
        
        logActivity('task', `Task ${task.title} moved from ${oldStatus} to ${newStatus}`, `Task ID: ${taskId}`);
        
        // Auto-update related orders
        if (task.type === 'fulfill_order' && task.orderId && newStatus === 'completed') {
            const order = orders.find(o => o.id === task.orderId);
            if (order && order.status === 'pending') {
                updateOrderStatus(task.orderId, 'processing');
            }
        }
        
        saveWorkflowData();
        if (document.getElementById('tasksView')?.classList.contains('active')) {
            renderTasks();
        }
    }
}

function renderTasks() {
    const filter = document.getElementById('taskFilter')?.value || '';
    
    let filteredTasks = tasks;
    if (filter && filter !== 'urgent') {
        filteredTasks = tasks.filter(t => t.status === filter);
    } else if (filter === 'urgent') {
        filteredTasks = tasks.filter(t => t.priority === 'urgent');
    }

    const pending = filteredTasks.filter(t => t.status === 'pending');
    const inProgress = filteredTasks.filter(t => t.status === 'in_progress');
    const completed = filteredTasks.filter(t => t.status === 'completed');

    document.getElementById('pendingCount').textContent = pending.length;
    document.getElementById('inProgressCount').textContent = inProgress.length;
    document.getElementById('completedCount').textContent = completed.length;

    renderTaskColumn('pendingTasks', pending);
    renderTaskColumn('inProgressTasks', inProgress);
    renderTaskColumn('completedTasks', completed);
}

function renderTaskColumn(containerId, taskList) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (taskList.length === 0) {
        container.innerHTML = '<div class="empty-task">No tasks</div>';
        return;
    }

    container.innerHTML = taskList.map(task => {
        const priorityClass = task.priority === 'urgent' ? 'urgent' : task.priority === 'high' ? 'high' : 'normal';
        const timeAgo = getTimeAgo(task.createdAt);
        
        return `
            <div class="task-card priority-${priorityClass}" data-task-id="${task.id}">
                <div class="task-header">
                    <span class="task-priority-badge">${task.priority}</span>
                    <span class="task-time">${timeAgo}</span>
                </div>
                <div class="task-title">${task.title}</div>
                <div class="task-meta">
                    <span class="task-type">${task.type.replace('_', ' ')}</span>
                    ${task.assignedTo ? `<span class="task-assigned">Assigned to: ${task.assignedTo}</span>` : ''}
                </div>
                <div class="task-actions">
                    ${task.status === 'pending' ? `
                        <button class="btn-small" onclick="updateTaskStatus(${task.id}, 'in_progress', '${currentUser}')">Start</button>
                    ` : ''}
                    ${task.status === 'in_progress' ? `
                        <button class="btn-small" onclick="updateTaskStatus(${task.id}, 'completed')">Complete</button>
                        <button class="btn-small btn-secondary" onclick="updateTaskStatus(${task.id}, 'pending')">Reset</button>
                    ` : ''}
                    ${task.status === 'completed' ? `
                        <button class="btn-small" onclick="updateTaskStatus(${task.id}, 'pending')">Reopen</button>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');
}

// Activity Log System
function logActivity(category, action, details = '', userId = null) {
    const activity = {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        category,
        action,
        details,
        userId: userId || currentUser,
        userRole: currentRole
    };
    
    activityLog.unshift(activity);
    
    // Keep only last 500 entries
    if (activityLog.length > 500) {
        activityLog = activityLog.slice(0, 500);
    }
    
    saveWorkflowData();
    
    // Create notification for important activities
    if (category === 'order' && action.includes('status')) {
        addNotification('Order Update', action, 'info');
    } else if (category === 'inventory' && action.includes('Low stock')) {
        addNotification('Inventory Alert', action, 'warning');
    }
}

function renderActivityLog() {
    const filter = document.getElementById('activityFilter')?.value || '';
    
    let filtered = activityLog;
    if (filter) {
        filtered = activityLog.filter(a => a.category === filter);
    }

    const container = document.getElementById('activityLogList');
    if (!container) return;

    if (filtered.length === 0) {
        container.innerHTML = '<div class="empty-state">No activity logged</div>';
        return;
    }

    container.innerHTML = filtered.map(activity => {
        const timeAgo = getTimeAgo(activity.timestamp);
        const categoryIcon = {
            order: 'fa-shopping-cart',
            inventory: 'fa-warehouse',
            product: 'fa-box',
            user: 'fa-user',
            task: 'fa-tasks',
            system: 'fa-cog'
        }[activity.category] || 'fa-circle';

        return `
            <div class="activity-item">
                <div class="activity-icon">
                    <i class="fas ${categoryIcon}"></i>
                </div>
                <div class="activity-content">
                    <div class="activity-header">
                        <span class="activity-action">${activity.action}</span>
                        <span class="activity-time">${timeAgo}</span>
                    </div>
                    <div class="activity-details">${activity.details}</div>
                    <div class="activity-meta">
                        <span class="activity-category">${activity.category}</span>
                        <span class="activity-user">${activity.userId || 'System'}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Enhanced Order Fulfillment Workflow
function viewOrder(id) {
    const order = orders.find(o => o.id === id);
    if (!order) return;

    // Get fulfillment tasks for this order
    const fulfillmentTasks = tasks.filter(t => t.orderId === id);
    const pickingTask = fulfillmentTasks.find(t => t.type === 'picking');
    const packingTask = fulfillmentTasks.find(t => t.type === 'packing');
    const shippingTask = fulfillmentTasks.find(t => t.type === 'shipping');

    const modalBody = document.getElementById('orderModalBody');
    modalBody.innerHTML = `
        <div class="order-details">
            <div class="detail-section">
                <h4>Order Information</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Order ID:</label>
                        <span>#${order.id}</span>
                    </div>
                    <div class="detail-item">
                        <label>Date:</label>
                        <span>${formatDate(order.date)}</span>
                    </div>
                    <div class="detail-item">
                        <label>Status:</label>
                        <span class="status-badge status-${order.status}">${order.status}</span>
                    </div>
                    <div class="detail-item">
                        <label>Total:</label>
                        <span><strong>$${order.total.toFixed(2)}</strong></span>
                    </div>
                </div>
            </div>
            <div class="detail-section">
                <h4>Customer Information</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Name:</label>
                        <span>${order.customer}</span>
                    </div>
                    <div class="detail-item">
                        <label>Email:</label>
                        <span>${order.email}</span>
                    </div>
                </div>
            </div>
            <div class="detail-section">
                <h4>Fulfillment Workflow</h4>
                <div class="workflow-steps">
                    <div class="workflow-step ${order.status !== 'pending' ? 'completed' : ''}">
                        <div class="step-icon"><i class="fas fa-clipboard-list"></i></div>
                        <div class="step-content">
                            <div class="step-title">Order Confirmed</div>
                            <div class="step-status">${order.status !== 'pending' ? 'Completed' : 'Pending'}</div>
                        </div>
                    </div>
                    <div class="workflow-step ${['processing', 'shipped', 'delivered'].includes(order.status) ? 'completed' : ''}">
                        <div class="step-icon"><i class="fas fa-box-open"></i></div>
                        <div class="step-content">
                            <div class="step-title">Picking</div>
                            <div class="step-status">${pickingTask ? (pickingTask.status === 'completed' ? 'Completed' : 'In Progress') : 'Not Started'}</div>
                            ${!pickingTask && canEditOrders() ? `<button class="btn-small" onclick="startPicking(${order.id})">Start Picking</button>` : ''}
                        </div>
                    </div>
                    <div class="workflow-step ${['shipped', 'delivered'].includes(order.status) ? 'completed' : ''}">
                        <div class="step-icon"><i class="fas fa-archive"></i></div>
                        <div class="step-content">
                            <div class="step-title">Packing</div>
                            <div class="step-status">${packingTask ? (packingTask.status === 'completed' ? 'Completed' : 'In Progress') : 'Not Started'}</div>
                            ${pickingTask?.status === 'completed' && !packingTask && canEditOrders() ? `<button class="btn-small" onclick="startPacking(${order.id})">Start Packing</button>` : ''}
                        </div>
                    </div>
                    <div class="workflow-step ${['shipped', 'delivered'].includes(order.status) ? 'completed' : ''}">
                        <div class="step-icon"><i class="fas fa-shipping-fast"></i></div>
                        <div class="step-content">
                            <div class="step-title">Shipping</div>
                            <div class="step-status">${shippingTask ? (shippingTask.status === 'completed' ? 'Shipped' : 'In Progress') : 'Not Started'}</div>
                            ${packingTask?.status === 'completed' && !shippingTask && canEditOrders() ? `<button class="btn-small" onclick="startShipping(${order.id})">Mark as Shipped</button>` : ''}
                        </div>
                    </div>
                    <div class="workflow-step ${order.status === 'delivered' ? 'completed' : ''}">
                        <div class="step-icon"><i class="fas fa-check-circle"></i></div>
                        <div class="step-content">
                            <div class="step-title">Delivered</div>
                            <div class="step-status">${order.status === 'delivered' ? 'Delivered' : 'Pending'}</div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="detail-section">
                <h4>Order Items</h4>
                <table class="items-table">
                    <thead>
                        <tr>
                            <th>Item</th>
                            <th>Quantity</th>
                            <th>Price</th>
                            <th>Subtotal</th>
                            <th>Stock Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${order.items.map(item => {
                            const product = products.find(p => p.name === item.name);
                            const stockStatus = product ? (product.stock >= item.qty ? 'In Stock' : 'Low Stock') : 'Unknown';
                            return `
                                <tr>
                                    <td>${item.name}</td>
                                    <td>${item.qty}</td>
                                    <td>$${item.price.toFixed(2)}</td>
                                    <td>$${(item.qty * item.price).toFixed(2)}</td>
                                    <td><span class="status-badge ${stockStatus === 'In Stock' ? 'status-active' : 'status-warning'}">${stockStatus}</span></td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colspan="3"><strong>Total</strong></td>
                            <td><strong>$${order.total.toFixed(2)}</strong></td>
                            <td></td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    `;

    openModal('orderModal');
}

function startPicking(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    // Check stock availability
    const stockIssues = [];
    order.items.forEach(item => {
        const product = products.find(p => p.name === item.name);
        if (!product || product.stock < item.qty) {
            stockIssues.push(item.name);
        }
    });

    if (stockIssues.length > 0) {
        showNotification(`Insufficient stock for: ${stockIssues.join(', ')}`, 'error');
        return;
    }

    // Create picking task
    createTask('picking', `Pick items for Order #${orderId}`, orderId, 'in_progress', 'high');
    updateOrderStatus(orderId, 'processing');
    logActivity('order', `Picking started for Order #${orderId}`, `Items being picked from warehouse`);
    
    // Simulate picking completion after 2 seconds
    setTimeout(() => {
        const pickingTask = tasks.find(t => t.orderId === orderId && t.type === 'picking');
        if (pickingTask) {
            updateTaskStatus(pickingTask.id, 'completed');
            showNotification(`Picking completed for Order #${orderId}`, 'success');
        }
    }, 2000);
}

function startPacking(orderId) {
    createTask('packing', `Pack items for Order #${orderId}`, orderId, 'in_progress', 'high');
    logActivity('order', `Packing started for Order #${orderId}`, `Items being packed`);
    
    setTimeout(() => {
        const packingTask = tasks.find(t => t.orderId === orderId && t.type === 'packing');
        if (packingTask) {
            updateTaskStatus(packingTask.id, 'completed');
            showNotification(`Packing completed for Order #${orderId}`, 'success');
        }
    }, 2000);
}

function startShipping(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    createTask('shipping', `Ship Order #${orderId}`, orderId, 'in_progress', 'high');
    updateOrderStatus(orderId, 'shipped');
    
    // Generate tracking number
    const trackingNumber = `TRK${Date.now()}`;
    order.trackingNumber = trackingNumber;
    
    logActivity('order', `Order #${orderId} shipped`, `Tracking: ${trackingNumber}`);
    
    setTimeout(() => {
        const shippingTask = tasks.find(t => t.orderId === orderId && t.type === 'shipping');
        if (shippingTask) {
            updateTaskStatus(shippingTask.id, 'completed');
            showNotification(`Order #${orderId} shipped with tracking ${trackingNumber}`, 'success');
        }
    }, 2000);
    
    saveOrders();
    renderOrders();
}

// Returns & Refunds Processing
function renderReturns() {
    const tbody = document.getElementById('returnsTableBody');
    if (!tbody) return;

    if (returns.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty-state">No returns processed</td></tr>';
        return;
    }

    tbody.innerHTML = returns.map(ret => {
        const order = orders.find(o => o.id === ret.orderId);
        return `
            <tr>
                <td><strong>#${ret.id}</strong></td>
                <td>#${ret.orderId}</td>
                <td>${order?.customer || 'N/A'}</td>
                <td>${ret.items.length} item(s)</td>
                <td>${ret.reason}</td>
                <td><span class="status-badge status-${ret.status}">${ret.status}</span></td>
                <td>${formatDate(ret.requestedDate)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon" onclick="viewReturn(${ret.id})" title="View">
                            <i class="fas fa-eye"></i>
            </button>
                        ${ret.status === 'pending' && canEditOrders() ? `
                            <button class="btn-icon" onclick="approveReturn(${ret.id})" title="Approve">
                                <i class="fas fa-check"></i>
                            </button>
                        ` : ''}
        </div>
                </td>
            </tr>
        `;
    }).join('');
}

function processReturn(e) {
    e.preventDefault();
    
    const orderId = parseInt(document.getElementById('returnOrderId').value);
    const order = orders.find(o => o.id === orderId);
    
    if (!order) {
        showNotification('Order not found', 'error');
        return;
    }

    const returnData = {
        id: Date.now(),
        orderId,
        reason: document.getElementById('returnReason').value,
        items: order.items,
        amount: order.total,
        status: 'pending',
        requestedDate: new Date().toISOString(),
        notes: document.getElementById('returnNotes').value,
        processedBy: currentUser
    };

    returns.push(returnData);
    saveWorkflowData();
    
    // Create task for return processing
    createTask('process_return', `Process return for Order #${orderId}`, orderId, 'pending', 'normal');
    
    logActivity('order', `Return requested for Order #${orderId}`, `Reason: ${returnData.reason}, Amount: $${returnData.amount}`);
    
    showNotification('Return request created', 'success');
    closeModal('returnModal');
    
    if (document.getElementById('returnsView')?.classList.contains('active')) {
        renderReturns();
    }
}

function approveReturn(returnId) {
    const returnItem = returns.find(r => r.id === returnId);
    if (!returnItem) return;

    returnItem.status = 'approved';
    returnItem.approvedDate = new Date().toISOString();
    returnItem.approvedBy = currentUser;

    // Update order status
    const order = orders.find(o => o.id === returnItem.orderId);
    if (order) {
        order.status = 'returned';
    }

    // Restock items
    returnItem.items.forEach(item => {
        const product = products.find(p => p.name === item.name);
        if (product) {
            product.stock += item.qty;
            logActivity('inventory', `Restocked ${item.qty} units of ${item.name} from return`, `Return ID: ${returnId}`);
        }
    });

    saveProducts();
    saveOrders();
    saveWorkflowData();
    
    logActivity('order', `Return #${returnId} approved and refunded`, `Amount: $${returnItem.amount}`);
    
    showNotification(`Return #${returnId} approved. Refund of $${returnItem.amount} processed.`, 'success');
    renderReturns();
}

// Notifications System
function addNotification(title, message, type = 'info') {
    const notification = {
        id: Date.now(),
        title,
        message,
        type,
        read: false,
        timestamp: new Date().toISOString()
    };
    
    notifications.unshift(notification);
    
    // Keep only last 100 notifications
    if (notifications.length > 100) {
        notifications = notifications.slice(0, 100);
    }
    
    saveWorkflowData();
    updateNotificationBadge();
    renderNotifications();
}

function renderNotifications() {
    const container = document.getElementById('notificationsList');
    if (!container) return;

    const unread = notifications.filter(n => !n.read);
    
    if (notifications.length === 0) {
        container.innerHTML = '<div class="empty-state">No notifications</div>';
        return;
    }

    container.innerHTML = notifications.slice(0, 20).map(notif => {
        const timeAgo = getTimeAgo(notif.timestamp);
        return `
            <div class="notification-item ${notif.read ? 'read' : 'unread'}" onclick="markNotificationRead(${notif.id})">
                <div class="notification-icon notification-${notif.type}">
                    <i class="fas ${notif.type === 'warning' ? 'fa-exclamation-triangle' : notif.type === 'error' ? 'fa-times-circle' : notif.type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i>
                </div>
                <div class="notification-content">
                    <div class="notification-title">${notif.title}</div>
                    <div class="notification-message">${notif.message}</div>
                    <div class="notification-time">${timeAgo}</div>
                </div>
            </div>
        `;
    }).join('');
}

function markNotificationRead(id) {
    const notif = notifications.find(n => n.id === id);
    if (notif) {
        notif.read = true;
        saveWorkflowData();
        updateNotificationBadge();
        renderNotifications();
    }
}

function clearNotifications() {
    notifications = [];
    saveWorkflowData();
    updateNotificationBadge();
    renderNotifications();
}

function updateNotificationBadge() {
    const badge = document.getElementById('notificationBadge');
    if (badge) {
        const unreadCount = notifications.filter(n => !n.read).length;
        badge.textContent = unreadCount;
        badge.style.display = unreadCount > 0 ? 'block' : 'none';
    }
}

function toggleNotificationsPanel() {
    const panel = document.getElementById('notificationsPanel');
    if (panel) {
        panel.classList.toggle('active');
        if (panel.classList.contains('active')) {
            renderNotifications();
        }
    }
}

// Utility Functions
function getTimeAgo(timestamp) {
    const now = new Date();
    const time = new Date(timestamp);
    const diffMs = now - time;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return formatDate(timestamp);
}

function saveWorkflowData() {
    localStorage.setItem('portal_tasks', JSON.stringify(tasks));
    localStorage.setItem('portal_activityLog', JSON.stringify(activityLog));
    localStorage.setItem('portal_returns', JSON.stringify(returns));
    localStorage.setItem('portal_notifications', JSON.stringify(notifications));
}

// Enhanced setup with workflows
const originalSetupEventListeners = setupEventListeners;
setupEventListeners = function() {
    originalSetupEventListeners();
    
    // Task filter
    const taskFilter = document.getElementById('taskFilter');
    if (taskFilter) {
        taskFilter.addEventListener('change', () => renderTasks());
    }

    // Activity filter
    const activityFilter = document.getElementById('activityFilter');
    if (activityFilter) {
        activityFilter.addEventListener('change', () => renderActivityLog());
    }

    // Return form
    const returnForm = document.getElementById('returnForm');
    if (returnForm) {
        returnForm.addEventListener('submit', processReturn);
    }

    // Process return button
    const processReturnBtn = document.getElementById('processReturnBtn');
    if (processReturnBtn) {
        processReturnBtn.addEventListener('click', () => {
            document.getElementById('returnForm').reset();
            openModal('returnModal');
        });
    }

    // Notifications
    const notificationBtn = document.getElementById('notificationBtn');
    if (notificationBtn) {
        notificationBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleNotificationsPanel();
        });
    }

    const clearNotificationsBtn = document.getElementById('clearNotifications');
    if (clearNotificationsBtn) {
        clearNotificationsBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            clearNotifications();
        });
    }

    // Close notifications panel when clicking outside
    document.addEventListener('click', (e) => {
        const panel = document.getElementById('notificationsPanel');
        const btn = document.getElementById('notificationBtn');
        if (panel && !panel.contains(e.target) && !btn.contains(e.target)) {
            panel.classList.remove('active');
        }
    });
};

// Update showView to include new views
const originalShowView = showView;
showView = function(viewId) {
    originalShowView(viewId);
    
    switch(viewId) {
        case 'tasks':
            renderTasks();
            break;
        case 'activity':
            renderActivityLog();
            break;
        case 'returns':
            renderReturns();
            break;
    }
};

// Update navigation setup to include new views
const originalSetupNavigation = setupNavigation;
setupNavigation = function() {
    originalSetupNavigation();
    
    const sidebarNav = document.getElementById('sidebarNav');
    const permissions = rolePermissions[currentRole] || {};
    
    // Add new navigation items
    const additionalNavItems = [
        { id: 'tasks', label: 'Task Queue', icon: 'fa-tasks', permission: permissions.orders || permissions.inventory },
        { id: 'activity', label: 'Activity Log', icon: 'fa-history', permission: true },
        { id: 'returns', label: 'Returns', icon: 'fa-undo', permission: permissions.orders }
    ];

    additionalNavItems.forEach(item => {
        if (item.permission) {
            const navItem = document.createElement('a');
            navItem.href = '#';
            navItem.className = 'nav-item';
            navItem.innerHTML = `<i class="fas ${item.icon}"></i><span>${item.label}</span>`;
            navItem.onclick = () => { showView(item.id); return false; };
            sidebarNav.appendChild(navItem);
        }
    });
};

// Initialize workflows after login
const originalLoginUser = loginUser;
loginUser = function(username, role) {
    originalLoginUser(username, role);
    initializeWorkflows();
    
    // Generate some initial notifications
    setTimeout(() => {
        const lowStockCount = products.filter(p => p.stock <= p.minThreshold).length;
        if (lowStockCount > 0) {
            addNotification('Low Stock Alert', `${lowStockCount} product(s) are running low on stock`, 'warning');
        }
        
        const pendingOrders = orders.filter(o => o.status === 'pending').length;
        if (pendingOrders > 0) {
            addNotification('Pending Orders', `${pendingOrders} order(s) awaiting fulfillment`, 'info');
        }
    }, 1000);
};

// Global functions for onclick handlers
window.startPicking = startPicking;
window.startPacking = startPacking;
window.startShipping = startShipping;
window.updateTaskStatus = updateTaskStatus;
window.viewReturn = (id) => {
    const ret = returns.find(r => r.id === id);
    if (ret) {
        alert(`Return #${ret.id}\nOrder: #${ret.orderId}\nReason: ${ret.reason}\nAmount: $${ret.amount}\nStatus: ${ret.status}`);
    }
};
window.approveReturn = approveReturn;
window.markNotificationRead = markNotificationRead;

// ============================================
// MERCHANT ONBOARDING WORKFLOW
// ============================================

let merchants = JSON.parse(localStorage.getItem('portal_merchants')) || [
    { id: 1, businessName: "TechStore Inc", contactName: "John Smith", email: "john@techstore.com", phone: "555-0101", businessType: "retail", category: "electronics", status: "active", submittedDate: "2024-01-10", taxId: "12-3456789" },
    { id: 2, businessName: "Fashion Forward", contactName: "Jane Doe", email: "jane@fashion.com", phone: "555-0102", businessType: "retail", category: "clothing", status: "pending", submittedDate: "2024-01-15", taxId: "98-7654321" },
    { id: 3, businessName: "BookWorld", contactName: "Bob Johnson", email: "bob@bookworld.com", phone: "555-0103", businessType: "wholesale", category: "books", status: "under_review", submittedDate: "2024-01-12", taxId: "45-6789012" }
];

function renderMerchants() {
    const statusFilter = document.getElementById('merchantStatusFilter')?.value || '';
    
    let filtered = merchants;
    if (statusFilter) {
        filtered = merchants.filter(m => m.status === statusFilter);
    }

    const tbody = document.getElementById('merchantsTableBody');
    if (!tbody) return;

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No merchants found</td></tr>';
        return;
    }

    tbody.innerHTML = filtered.map(merchant => {
        const statusLabels = {
            pending: 'Pending Review',
            under_review: 'Under Review',
            approved: 'Approved',
            rejected: 'Rejected',
            active: 'Active'
        };
        
        return `
            <tr>
                <td><strong>#${merchant.id}</strong></td>
                <td><strong>${merchant.businessName}</strong></td>
                <td>
                    <div>${merchant.contactName}</div>
                    <small class="text-muted">${merchant.email}</small>
                </td>
                <td><span class="category-badge">${merchant.category}</span></td>
                <td><span class="status-badge status-${merchant.status}">${statusLabels[merchant.status] || merchant.status}</span></td>
                <td>${formatDate(merchant.submittedDate)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon" onclick="viewMerchant(${merchant.id})" title="View">
                            <i class="fas fa-eye"></i>
                        </button>
                        ${canManageMerchants() ? `
                            ${merchant.status === 'pending' || merchant.status === 'under_review' ? `
                                <button class="btn-icon" onclick="approveMerchant(${merchant.id})" title="Approve">
                                    <i class="fas fa-check"></i>
                                </button>
                                <button class="btn-icon btn-danger" onclick="rejectMerchant(${merchant.id})" title="Reject">
                                    <i class="fas fa-times"></i>
                                </button>
                            ` : ''}
                        ` : ''}
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function openMerchantModal(merchantId = null) {
    if (!canManageMerchants() && !merchantId) {
        showNotification('You do not have permission to onboard merchants', 'error');
        return;
    }

    editingMerchantId = merchantId;
    const form = document.getElementById('merchantForm');
    
    if (merchantId) {
        const merchant = merchants.find(m => m.id === merchantId);
        document.getElementById('merchantModalTitle').textContent = 'Edit Merchant';
        document.getElementById('merchantBusinessName').value = merchant.businessName;
        document.getElementById('merchantContactName').value = merchant.contactName;
        document.getElementById('merchantEmail').value = merchant.email;
        document.getElementById('merchantPhone').value = merchant.phone;
        document.getElementById('merchantBusinessType').value = merchant.businessType;
        document.getElementById('merchantCategory').value = merchant.category;
        document.getElementById('merchantStatus').value = merchant.status;
        document.getElementById('merchantTaxId').value = merchant.taxId || '';
        document.getElementById('merchantAddress').value = merchant.address || '';
        document.getElementById('merchantNotes').value = merchant.notes || '';
    } else {
        document.getElementById('merchantModalTitle').textContent = 'Onboard New Merchant';
        form.reset();
    }
    
    openModal('merchantModal');
}

function handleMerchantSubmit(e) {
    e.preventDefault();
    
    const merchantData = {
        businessName: document.getElementById('merchantBusinessName').value,
        contactName: document.getElementById('merchantContactName').value,
        email: document.getElementById('merchantEmail').value,
        phone: document.getElementById('merchantPhone').value,
        businessType: document.getElementById('merchantBusinessType').value,
        category: document.getElementById('merchantCategory').value,
        status: document.getElementById('merchantStatus').value,
        taxId: document.getElementById('merchantTaxId').value,
        address: document.getElementById('merchantAddress').value,
        notes: document.getElementById('merchantNotes').value,
        submittedDate: new Date().toISOString().split('T')[0]
    };

    if (editingMerchantId) {
        const index = merchants.findIndex(m => m.id === editingMerchantId);
        merchants[index] = { ...merchants[index], ...merchantData };
        showNotification('Merchant updated successfully', 'success');
        logActivity('merchant', `Merchant ${merchantData.businessName} updated`, `Merchant ID: ${editingMerchantId}`);
    } else {
        merchantData.id = Math.max(...merchants.map(m => m.id), 0) + 1;
        merchants.push(merchantData);
        showNotification('Merchant onboarding request submitted', 'success');
        logActivity('merchant', `New merchant onboarding: ${merchantData.businessName}`, `Status: ${merchantData.status}`);
        
        // Create task for review
        createTask('review_merchant', `Review merchant: ${merchantData.businessName}`, null, 'pending', 'normal', null, merchantData.id);
        addNotification('New Merchant Application', `${merchantData.businessName} submitted an onboarding request`, 'info');
    }

    saveMerchants();
    renderMerchants();
    closeModal('merchantModal');
}

function approveMerchant(id) {
    const merchant = merchants.find(m => m.id === id);
    if (!merchant) return;

    merchant.status = 'approved';
    merchant.approvedDate = new Date().toISOString();
    merchant.approvedBy = currentUser;
    
    // After approval, activate merchant
    setTimeout(() => {
        merchant.status = 'active';
        saveMerchants();
        renderMerchants();
    }, 2000);

    saveMerchants();
    renderMerchants();
    
    logActivity('merchant', `Merchant ${merchant.businessName} approved`, `Merchant ID: ${id}`);
    addNotification('Merchant Approved', `${merchant.businessName} has been approved and activated`, 'success');
    showNotification(`Merchant ${merchant.businessName} approved`, 'success');
}

function rejectMerchant(id) {
    const merchant = merchants.find(m => m.id === id);
    if (!merchant) return;

    if (confirm(`Are you sure you want to reject ${merchant.businessName}?`)) {
        merchant.status = 'rejected';
        merchant.rejectedDate = new Date().toISOString();
        merchant.rejectedBy = currentUser;
        
        saveMerchants();
        renderMerchants();
        
        logActivity('merchant', `Merchant ${merchant.businessName} rejected`, `Merchant ID: ${id}`);
        showNotification(`Merchant ${merchant.businessName} rejected`, 'success');
    }
}

function viewMerchant(id) {
    const merchant = merchants.find(m => m.id === id);
    if (!merchant) return;

    alert(`Merchant #${merchant.id}\nBusiness: ${merchant.businessName}\nContact: ${merchant.contactName}\nEmail: ${merchant.email}\nStatus: ${merchant.status}`);
}

function canManageMerchants() {
    return currentRole === 'admin' || currentRole === 'manager' || currentRole === 'agent';
}

let editingMerchantId = null;

// ============================================
// PAYMENT RECONCILIATION WORKFLOW
// ============================================

let payments = JSON.parse(localStorage.getItem('portal_payments')) || [];

function initializePayments() {
    if (payments.length === 0) {
        // Generate payment records from orders
        orders.forEach(order => {
            payments.push({
                id: `PAY-${order.id}`,
                orderId: order.id,
                amount: order.total,
                paymentMethod: ['credit_card', 'paypal', 'bank_transfer'][Math.floor(Math.random() * 3)],
                status: order.status === 'delivered' ? 'reconciled' : 'pending',
                transactionDate: order.date,
                reconciledDate: order.status === 'delivered' ? order.date : null,
                reconciledBy: null,
                notes: ''
            });
        });
        savePayments();
    }
}

function renderPayments() {
    const statusFilter = document.getElementById('paymentStatusFilter')?.value || '';
    
    let filtered = payments;
    if (statusFilter) {
        filtered = payments.filter(p => p.status === statusFilter);
    }

    // Update summary
    const total = payments.length;
    const reconciled = payments.filter(p => p.status === 'reconciled');
    const pending = payments.filter(p => p.status === 'pending');
    const discrepancies = payments.filter(p => p.status === 'discrepancy');

    document.getElementById('totalTransactions').textContent = total;
    document.getElementById('reconciledAmount').textContent = `$${reconciled.reduce((sum, p) => sum + p.amount, 0).toFixed(2)}`;
    document.getElementById('pendingAmount').textContent = `$${pending.reduce((sum, p) => sum + p.amount, 0).toFixed(2)}`;
    document.getElementById('discrepancyCount').textContent = discrepancies.length;

    const tbody = document.getElementById('paymentsTableBody');
    if (!tbody) return;

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No payments found</td></tr>';
        return;
    }

    tbody.innerHTML = filtered.map(payment => {
        const methodLabels = {
            credit_card: 'Credit Card',
            paypal: 'PayPal',
            bank_transfer: 'Bank Transfer'
        };
        
        return `
            <tr>
                <td><strong>${payment.id}</strong></td>
                <td>#${payment.orderId}</td>
                <td><strong>$${payment.amount.toFixed(2)}</strong></td>
                <td>${methodLabels[payment.paymentMethod] || payment.paymentMethod}</td>
                <td><span class="status-badge status-${payment.status}">${payment.status}</span></td>
                <td>${formatDate(payment.transactionDate)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon" onclick="viewPayment('${payment.id}')" title="View">
                            <i class="fas fa-eye"></i>
                        </button>
                        ${payment.status === 'pending' && canReconcilePayments() ? `
                            <button class="btn-icon" onclick="reconcilePayment('${payment.id}')" title="Reconcile">
                                <i class="fas fa-check-double"></i>
                            </button>
                        ` : ''}
                        ${payment.status === 'discrepancy' && canReconcilePayments() ? `
                            <button class="btn-icon" onclick="resolveDiscrepancy('${payment.id}')" title="Resolve">
                                <i class="fas fa-exclamation-triangle"></i>
                            </button>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function viewPayment(id) {
    const payment = payments.find(p => p.id === id);
    if (!payment) return;

    const order = orders.find(o => o.id === payment.orderId);
    const modalBody = document.getElementById('paymentModalBody');
    
    modalBody.innerHTML = `
        <div class="order-details">
            <div class="detail-section">
                <h4>Payment Information</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Transaction ID:</label>
                        <span>${payment.id}</span>
                    </div>
                    <div class="detail-item">
                        <label>Order ID:</label>
                        <span>#${payment.orderId}</span>
                    </div>
                    <div class="detail-item">
                        <label>Amount:</label>
                        <span><strong>$${payment.amount.toFixed(2)}</strong></span>
                    </div>
                    <div class="detail-item">
                        <label>Payment Method:</label>
                        <span>${payment.paymentMethod}</span>
                    </div>
                    <div class="detail-item">
                        <label>Status:</label>
                        <span class="status-badge status-${payment.status}">${payment.status}</span>
                    </div>
                    <div class="detail-item">
                        <label>Transaction Date:</label>
                        <span>${formatDate(payment.transactionDate)}</span>
                    </div>
                    ${payment.reconciledDate ? `
                        <div class="detail-item">
                            <label>Reconciled Date:</label>
                            <span>${formatDate(payment.reconciledDate)}</span>
                        </div>
                        <div class="detail-item">
                            <label>Reconciled By:</label>
                            <span>${payment.reconciledBy || 'System'}</span>
                        </div>
                    ` : ''}
                </div>
            </div>
            ${order ? `
                <div class="detail-section">
                    <h4>Related Order</h4>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <label>Customer:</label>
                            <span>${order.customer}</span>
                        </div>
                        <div class="detail-item">
                            <label>Order Total:</label>
                            <span>$${order.total.toFixed(2)}</span>
                        </div>
                        <div class="detail-item">
                            <label>Order Status:</label>
                            <span class="status-badge status-${order.status}">${order.status}</span>
                        </div>
                    </div>
                </div>
            ` : ''}
        </div>
    `;

    openModal('paymentModal');
}

function reconcilePayment(id) {
    const payment = payments.find(p => p.id === id);
    if (!payment) return;

    // Simulate reconciliation process
    payment.status = 'reconciled';
    payment.reconciledDate = new Date().toISOString().split('T')[0];
    payment.reconciledBy = currentUser;
    
    savePayments();
    renderPayments();
    
    logActivity('payment', `Payment ${id} reconciled`, `Amount: $${payment.amount}, Order: #${payment.orderId}`);
    addNotification('Payment Reconciled', `Payment ${id} has been successfully reconciled`, 'success');
    showNotification('Payment reconciled successfully', 'success');
}

function resolveDiscrepancy(id) {
    const payment = payments.find(p => p.id === id);
    if (!payment) return;

    if (confirm('Mark this discrepancy as resolved?')) {
        payment.status = 'reconciled';
        payment.reconciledDate = new Date().toISOString().split('T')[0];
        payment.reconciledBy = currentUser;
        payment.notes = 'Discrepancy resolved';
        
        savePayments();
        renderPayments();
        
        logActivity('payment', `Discrepancy resolved for payment ${id}`, `Resolved by: ${currentUser}`);
        showNotification('Discrepancy resolved', 'success');
    }
}

function canReconcilePayments() {
    return currentRole === 'admin' || currentRole === 'manager' || currentRole === 'agent';
}

// ============================================
// SUPPORT TICKET MANAGEMENT
// ============================================

let tickets = JSON.parse(localStorage.getItem('portal_tickets')) || [
    { id: 1001, subject: "Order not received", customerEmail: "customer@example.com", orderId: 1001, category: "shipping", priority: "high", status: "open", assignedTo: null, createdDate: "2024-01-14", description: "Order was placed 5 days ago but hasn't arrived yet." },
    { id: 1002, subject: "Payment issue", customerEmail: "user@example.com", orderId: null, category: "payment", priority: "urgent", status: "in_progress", assignedTo: "agent1", createdDate: "2024-01-13", description: "Customer was charged twice for the same order." },
    { id: 1003, subject: "Product defect", customerEmail: "buyer@example.com", orderId: 1002, category: "product", priority: "medium", status: "resolved", assignedTo: "agent2", createdDate: "2024-01-12", description: "Received product with manufacturing defect." }
];

function renderTickets() {
    const statusFilter = document.getElementById('ticketStatusFilter')?.value || '';
    const priorityFilter = document.getElementById('ticketPriorityFilter')?.value || '';
    
    let filtered = tickets;
    if (statusFilter) {
        filtered = filtered.filter(t => t.status === statusFilter);
    }
    if (priorityFilter) {
        filtered = filtered.filter(t => t.priority === priorityFilter);
    }

    const tbody = document.getElementById('ticketsTableBody');
    if (!tbody) return;

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty-state">No tickets found</td></tr>';
        return;
    }

    tbody.innerHTML = filtered.map(ticket => {
        const priorityColors = {
            low: 'status-active',
            medium: 'status-processing',
            high: 'status-warning',
            urgent: 'status-cancelled'
        };
        
        return `
            <tr>
                <td><strong>#${ticket.id}</strong></td>
                <td><strong>${ticket.subject}</strong></td>
                <td>${ticket.customerEmail}</td>
                <td><span class="status-badge ${priorityColors[ticket.priority]}">${ticket.priority}</span></td>
                <td><span class="status-badge status-${ticket.status}">${ticket.status}</span></td>
                <td>${ticket.assignedTo || 'Unassigned'}</td>
                <td>${formatDate(ticket.createdDate)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon" onclick="viewTicket(${ticket.id})" title="View">
                            <i class="fas fa-eye"></i>
                        </button>
                        ${canManageTickets() ? `
                            ${ticket.status === 'open' ? `
                                <button class="btn-icon" onclick="assignTicket(${ticket.id})" title="Assign">
                                    <i class="fas fa-user-plus"></i>
                                </button>
                            ` : ''}
                            ${ticket.status !== 'closed' ? `
                                <button class="btn-icon" onclick="updateTicketStatus(${ticket.id}, 'resolved')" title="Resolve">
                                    <i class="fas fa-check"></i>
                                </button>
                            ` : ''}
                        ` : ''}
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function openTicketModal(ticketId = null) {
    editingTicketId = ticketId;
    const form = document.getElementById('ticketForm');
    
    // Populate assigned to dropdown
    const assignedToSelect = document.getElementById('ticketAssignedTo');
    if (assignedToSelect) {
        assignedToSelect.innerHTML = '<option value="">Unassigned</option>';
        users.filter(u => u.role === 'agent' || u.role === 'manager').forEach(user => {
            const option = document.createElement('option');
            option.value = user.email;
            option.textContent = user.name;
            assignedToSelect.appendChild(option);
        });
    }
    
    if (ticketId) {
        const ticket = tickets.find(t => t.id === ticketId);
        document.getElementById('ticketModalTitle').textContent = 'Edit Ticket';
        document.getElementById('ticketSubject').value = ticket.subject;
        document.getElementById('ticketCustomerEmail').value = ticket.customerEmail;
        document.getElementById('ticketOrderId').value = ticket.orderId || '';
        document.getElementById('ticketCategory').value = ticket.category;
        document.getElementById('ticketPriority').value = ticket.priority;
        document.getElementById('ticketStatus').value = ticket.status;
        document.getElementById('ticketDescription').value = ticket.description;
        document.getElementById('ticketAssignedTo').value = ticket.assignedTo || '';
    } else {
        document.getElementById('ticketModalTitle').textContent = 'Create Support Ticket';
        form.reset();
    }
    
    openModal('ticketModal');
}

function handleTicketSubmit(e) {
    e.preventDefault();
    
    const ticketData = {
        subject: document.getElementById('ticketSubject').value,
        customerEmail: document.getElementById('ticketCustomerEmail').value,
        orderId: document.getElementById('ticketOrderId').value ? parseInt(document.getElementById('ticketOrderId').value) : null,
        category: document.getElementById('ticketCategory').value,
        priority: document.getElementById('ticketPriority').value,
        status: document.getElementById('ticketStatus').value,
        description: document.getElementById('ticketDescription').value,
        assignedTo: document.getElementById('ticketAssignedTo').value || null,
        createdDate: new Date().toISOString().split('T')[0]
    };

    if (editingTicketId) {
        const index = tickets.findIndex(t => t.id === editingTicketId);
        tickets[index] = { ...tickets[index], ...ticketData };
        showNotification('Ticket updated successfully', 'success');
        logActivity('ticket', `Ticket #${editingTicketId} updated`, `Subject: ${ticketData.subject}`);
    } else {
        ticketData.id = Math.max(...tickets.map(t => t.id), 0) + 1;
        tickets.push(ticketData);
        showNotification('Support ticket created', 'success');
        logActivity('ticket', `New ticket created: ${ticketData.subject}`, `Priority: ${ticketData.priority}`);
        
        // Create task for ticket
        createTask('handle_ticket', `Handle ticket: ${ticketData.subject}`, null, 'pending', ticketData.priority === 'urgent' ? 'urgent' : 'normal');
        addNotification('New Support Ticket', `Ticket #${ticketData.id}: ${ticketData.subject}`, ticketData.priority === 'urgent' ? 'error' : 'info');
    }

    saveTickets();
    renderTickets();
    closeModal('ticketModal');
}

function viewTicket(id) {
    const ticket = tickets.find(t => t.id === id);
    if (!ticket) return;

    alert(`Ticket #${ticket.id}\nSubject: ${ticket.subject}\nCustomer: ${ticket.customerEmail}\nPriority: ${ticket.priority}\nStatus: ${ticket.status}\nDescription: ${ticket.description}`);
}

function assignTicket(id) {
    const ticket = tickets.find(t => t.id === id);
    if (!ticket) return;

    const agent = prompt('Enter agent email to assign:');
    if (agent) {
        ticket.assignedTo = agent;
        ticket.status = 'in_progress';
        saveTickets();
        renderTickets();
        logActivity('ticket', `Ticket #${id} assigned to ${agent}`, `Subject: ${ticket.subject}`);
        showNotification(`Ticket assigned to ${agent}`, 'success');
    }
}

function updateTicketStatus(id, newStatus) {
    const ticket = tickets.find(t => t.id === id);
    if (!ticket) return;

    ticket.status = newStatus;
    if (newStatus === 'resolved') {
        ticket.resolvedDate = new Date().toISOString().split('T')[0];
        ticket.resolvedBy = currentUser;
    }
    
    saveTickets();
    renderTickets();
    
    logActivity('ticket', `Ticket #${id} status changed to ${newStatus}`, `Subject: ${ticket.subject}`);
    showNotification(`Ticket status updated to ${newStatus}`, 'success');
}

function canManageTickets() {
    return currentRole === 'admin' || currentRole === 'manager' || currentRole === 'agent';
}

let editingTicketId = null;

// ============================================
// DATA PERSISTENCE FOR NEW WORKFLOWS
// ============================================

function saveMerchants() {
    localStorage.setItem('portal_merchants', JSON.stringify(merchants));
}

function savePayments() {
    localStorage.setItem('portal_payments', JSON.stringify(payments));
}

function saveTickets() {
    localStorage.setItem('portal_tickets', JSON.stringify(tickets));
}

// Update setupNavigation to include new views
const originalSetupNavigationEnhanced = setupNavigation;
setupNavigation = function() {
    originalSetupNavigationEnhanced();
    
    const sidebarNav = document.getElementById('sidebarNav');
    const permissions = rolePermissions[currentRole] || {};
    
    // Add new navigation items
    const additionalNavItems = [
        { id: 'merchants', label: 'Merchant Onboarding', icon: 'fa-store', permission: permissions.merchants },
        { id: 'payments', label: 'Payment Reconciliation', icon: 'fa-money-check-alt', permission: permissions.payments },
        { id: 'tickets', label: 'Support Tickets', icon: 'fa-ticket-alt', permission: permissions.tickets }
    ];

    additionalNavItems.forEach(item => {
        if (item.permission) {
            const navItem = document.createElement('a');
            navItem.href = '#';
            navItem.className = 'nav-item';
            navItem.innerHTML = `<i class="fas ${item.icon}"></i><span>${item.label}</span>`;
            navItem.onclick = () => { showView(item.id); return false; };
            sidebarNav.appendChild(navItem);
        }
    });
};

// Update showView to include new views
const originalShowViewEnhanced = showView;
showView = function(viewId) {
    originalShowViewEnhanced(viewId);
    
    switch(viewId) {
        case 'merchants':
            renderMerchants();
            break;
        case 'payments':
            renderPayments();
            break;
        case 'tickets':
            renderTickets();
            break;
    }
};

// Update setupEventListeners
const originalSetupEventListenersEnhanced = setupEventListeners;
setupEventListeners = function() {
    originalSetupEventListenersEnhanced();
    
    // Merchant form
    const merchantForm = document.getElementById('merchantForm');
    if (merchantForm) {
        merchantForm.addEventListener('submit', handleMerchantSubmit);
    }

    // Add merchant button
    const addMerchantBtn = document.getElementById('addMerchantBtn');
    if (addMerchantBtn) {
        addMerchantBtn.addEventListener('click', () => openMerchantModal());
    }

    // Merchant filter
    const merchantStatusFilter = document.getElementById('merchantStatusFilter');
    if (merchantStatusFilter) {
        merchantStatusFilter.addEventListener('change', () => renderMerchants());
    }

    // Payment filter
    const paymentStatusFilter = document.getElementById('paymentStatusFilter');
    if (paymentStatusFilter) {
        paymentStatusFilter.addEventListener('change', () => renderPayments());
    }

    // Ticket form
    const ticketForm = document.getElementById('ticketForm');
    if (ticketForm) {
        ticketForm.addEventListener('submit', handleTicketSubmit);
    }

    // Create ticket button
    const createTicketBtn = document.getElementById('createTicketBtn');
    if (createTicketBtn) {
        createTicketBtn.addEventListener('click', () => openTicketModal());
    }

    // Ticket filters
    const ticketStatusFilter = document.getElementById('ticketStatusFilter');
    if (ticketStatusFilter) {
        ticketStatusFilter.addEventListener('change', () => renderTickets());
    }

    const ticketPriorityFilter = document.getElementById('ticketPriorityFilter');
    if (ticketPriorityFilter) {
        ticketPriorityFilter.addEventListener('change', () => renderTickets());
    }
};

// Initialize payments on login
const originalLoginUserEnhanced = loginUser;
loginUser = function(username, role) {
    originalLoginUserEnhanced(username, role);
    initializePayments();
};

// Global functions
window.viewMerchant = viewMerchant;
window.approveMerchant = approveMerchant;
window.rejectMerchant = rejectMerchant;
window.viewPayment = viewPayment;
window.reconcilePayment = reconcilePayment;
window.resolveDiscrepancy = resolveDiscrepancy;
window.viewTicket = viewTicket;
window.assignTicket = assignTicket;
window.updateTicketStatus = updateTicketStatus;
