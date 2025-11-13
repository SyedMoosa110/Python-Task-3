// Base Class: Product
class Product {
    constructor(name, price, category) {
        this.name = name;
        this.price = price;
        this.category = category;
    }

    getDetails() {
        return `Product: ${this.name}, Category: ${this.category}, Price: $${this.price}`;
    }
}

// Subclass: ElectronicProduct
class ElectronicProduct extends Product {
    constructor(name, price, category, warranty) {
        super(name, price, category);
        this.warranty = warranty;
    }

    getDetails() {
        return `Product: ${this.name}, Category: ${this.category}, Price: $${this.price}, Warranty: ${this.warranty}`;
    }
}

// Subclass: GroceryProduct
class GroceryProduct extends Product {
    constructor(name, price, category, expiryDate) {
        super(name, price, category);
        this.expiryDate = expiryDate;
    }

    getDetails() {
        return `Product: ${this.name}, Category: ${this.category}, Price: $${this.price}, Expiry Date: ${this.expiryDate}`;
    }
}

// Inventory Management System
class InventorySystem {
    constructor() {
        this.products = [];
        this.filteredProducts = [];
    }

    addProduct(product) {
        this.products.push(product);
        this.filteredProducts = [...this.products];
    }

    removeProduct(index) {
        if (index >= 0 && index < this.products.length) {
            this.products.splice(index, 1);
            this.filteredProducts = [...this.products];
            return true;
        }
        return false;
    }

    filterByCategory(category) {
        if (category === 'All') {
            this.filteredProducts = [...this.products];
        } else {
            this.filteredProducts = this.products.filter(p => p.category === category);
        }
    }

    searchByName(searchTerm) {
        this.filteredProducts = this.products.filter(p =>
            p.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }

    sortByPrice(order = 'asc') {
        this.filteredProducts.sort((a, b) => {
            return order === 'asc' ? a.price - b.price : b.price - a.price;
        });
    }

    getTotalValue() {
        return this.products.reduce((sum, p) => sum + p.price, 0).toFixed(2);
    }

    getCategories() {
        return [...new Set(this.products.map(p => p.category))];
    }

    getAllProducts() {
        return this.filteredProducts;
    }
}

// Initialize Inventory System
const inventory = new InventorySystem();

// Add initial products
inventory.addProduct(new Product("Pen", 1.50, "Stationery"));
inventory.addProduct(new Product("Notebook", 3.99, "Stationery"));
inventory.addProduct(new ElectronicProduct("Laptop", 1200, "Electronics", "2 years"));
inventory.addProduct(new ElectronicProduct("Phone", 800, "Electronics", "1 year"));
inventory.addProduct(new GroceryProduct("Milk", 2.50, "Grocery", "2025-12-31"));
inventory.addProduct(new GroceryProduct("Rice", 5.99, "Grocery", "2026-06-15"));

// Display products on page
function renderProducts() {
    const productList = document.getElementById("product-list");
    productList.innerHTML = '';

    const products = inventory.getAllProducts();
    if (products.length === 0) {
        productList.innerHTML = '<li class="empty-state">No products found</li>';
        return;
    }

    products.forEach((product, index) => {
        const listItem = document.createElement("li");
        listItem.className = `product-item ${product.constructor.name.toLowerCase()}`;
        
        const badgeType = product.constructor.name === 'ElectronicProduct' ? 'Electronics' 
                         : product.constructor.name === 'GroceryProduct' ? 'Grocery' 
                         : 'General';
        
        listItem.innerHTML = `
            <div class="product-info">
                <span class="badge badge-${badgeType.toLowerCase()}">${badgeType}</span>
                <p class="product-details">${product.getDetails()}</p>
            </div>
            <button class="delete-btn" onclick="deleteProduct(${inventory.products.indexOf(product)})">✕</button>
        `;
        productList.appendChild(listItem);
    });

    updateStats();
}

// Update statistics
function updateStats() {
    document.getElementById("product-count").textContent = inventory.products.length;
    document.getElementById("total-value").textContent = `$${inventory.getTotalValue()}`;
}

// Delete product
function deleteProduct(index) {
    if (confirm('Are you sure you want to delete this product?')) {
        inventory.removeProduct(index);
        renderProducts();
    }
}

// Filter by category
function filterCategory(category) {
    inventory.filterByCategory(category);
    renderProducts();
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
}

// Search products
function searchProducts() {
    const searchTerm = document.getElementById("search-input").value;
    inventory.searchByName(searchTerm);
    renderProducts();
}

// Sort products
function sortProducts() {
    const sortValue = document.getElementById("sort-select").value;
    if (sortValue === 'price-asc') {
        inventory.sortByPrice('asc');
    } else if (sortValue === 'price-desc') {
        inventory.sortByPrice('desc');
    } else if (sortValue === 'name') {
        inventory.filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
    }
    renderProducts();
}

// Add new product
function addNewProduct() {
    const name = document.getElementById("product-name").value;
    const price = parseFloat(document.getElementById("product-price").value);
    const category = document.getElementById("product-category").value;
    const warranty = document.getElementById("product-warranty").value;
    const expiryDate = document.getElementById("product-expiry").value;

    if (!name || !price || !category) {
        alert('Please fill in all required fields');
        return;
    }

    let newProduct;
    if (category === 'Electronics' && warranty) {
        newProduct = new ElectronicProduct(name, price, category, warranty);
    } else if (category === 'Grocery' && expiryDate) {
        newProduct = new GroceryProduct(name, price, category, expiryDate);
    } else {
        newProduct = new Product(name, price, category);
    }

    inventory.addProduct(newProduct);
    clearForm();
    renderProducts();
    alert('Product added successfully!');
}

// Clear form
function clearForm() {
    document.getElementById("product-name").value = '';
    document.getElementById("product-price").value = '';
    document.getElementById("product-category").value = 'Stationery';
    document.getElementById("product-warranty").value = '';
    document.getElementById("product-expiry").value = '';
}

// Toggle form visibility
function toggleAddForm() {
    const form = document.getElementById("add-product-form");
    form.style.display = form.style.display === 'none' ? 'block' : 'none';
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    renderProducts();
    
    // Set up category buttons
    const categories = ['All', ...inventory.getCategories()];
    const categoryContainer = document.getElementById("category-buttons");
    categories.forEach(cat => {
        const btn = document.createElement("button");
        btn.className = `category-btn ${cat === 'All' ? 'active' : ''}`;
        btn.textContent = cat;
        btn.onclick = () => filterCategory(cat);
        categoryContainer.appendChild(btn);
    });

    // Console output
    console.log("=== Product Inventory System ===\n");
    inventory.products.forEach(product => {
        console.log(product.getDetails());
    });
    console.log(`\nTotal Products: ${inventory.products.length}`);
    console.log(`Total Inventory Value: $${inventory.getTotalValue()}`);
});