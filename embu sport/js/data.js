// One-time emergency wipe to clear mock data from the browser storage cache
if (!localStorage.getItem('kinetic_wiped_v2')) {
    localStorage.removeItem('kinetic_products');
    localStorage.removeItem('kinetic_orders');
    localStorage.setItem('kinetic_wiped_v2', 'true');
}

// Data Stores
let products = JSON.parse(localStorage.getItem('kinetic_products')) || [];

window.saveProducts = function() {
    localStorage.setItem('kinetic_products', JSON.stringify(products));
};

// Default Categories
const categories = ['All', 'Jerseys', 'Footwear', 'Equipment', 'Accessories', 'Apparel', 'Balls'];

let orders = JSON.parse(localStorage.getItem('kinetic_orders')) || [];

window.saveOrders = function() {
    localStorage.setItem('kinetic_orders', JSON.stringify(orders));
};

let users = JSON.parse(localStorage.getItem('kinetic_users')) || [
    { id: 1, name: 'Shawn Admin', email: 'shawn@kinetic.com', role: 'Admin', date: '2026-01-10' },
    { id: 2, name: 'John Doe', email: 'john@example.com', role: 'Customer', date: '2026-03-22' }
];
window.saveUsers = function() {
    localStorage.setItem('kinetic_users', JSON.stringify(users));
};

let siteSettings = JSON.parse(localStorage.getItem('kinetic_settings')) || {
    storeName: "Embu Sports House",
    currency: "KSH",
    email: "admin@embusportshouse.co.ke"
};
window.saveSettings = function() {
    localStorage.setItem('kinetic_settings', JSON.stringify(siteSettings));
};
