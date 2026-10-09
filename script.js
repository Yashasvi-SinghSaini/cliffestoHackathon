// --- FIREBASE CONFIGURATION (Cliffesto '26 Hackathon) ---
const firebaseConfig = {
    apiKey: "AIzaSyBg0_eG1sKA_4GrpOvrNW8H98-Jt3F0u78",
    authDomain: "cliffesto26hackathon.firebaseapp.com",
    projectId: "cliffesto26hackathon",
    storageBucket: "cliffesto26hackathon.firebasestorage.app",
    messagingSenderId: "556203440129",
    appId: "1:556203440129:web:f341dcdfcb6eab8c1c2800",
    measurementId: "G-5EN1M11ZCN"
};

// Initialize Firebase & Firestore
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const db = firebase.firestore();

let currentUser = null;

// --- SCREEN / PAGE NAVIGATION ---
function showScreen(screenId) {
    const screens = document.querySelectorAll(".screen");
    if (screens.length > 0) {
        screens.forEach(screen => screen.classList.remove("active"));
        const targetScreen = document.getElementById(screenId);
        if (targetScreen) {
            targetScreen.classList.add("active");
            return;
        }
    }
    // Fallback: Redirect to main dashboard
    window.location.href = "index.html";
}

// --- USER REGISTRATION ---
async function handleRegister(event) {
    event.preventDefault();

    const phoneInput = document.getElementById("phone");
    const passInput = document.getElementById("pass");

    if (!phoneInput || !passInput) {
        console.error("Form input elements not found.");
        return;
    }

    const phone = phoneInput.value.trim();
    const password = passInput.value;

    if (!phone || !password) {
        alert("Please provide both phone number and password.");
        return;
    }

    try {
        const userRef = db.collection("users").doc(phone);
        const doc = await userRef.get();

        if (doc.exists) {
            alert("An account with this phone number already exists! Please log in.");
            window.location.href = "login.html";
            return;
        }

        // Save user document into Firestore
        await userRef.set({
            phone: phone,
            password: password,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });

        alert("Account created successfully! Redirecting to login...");
        window.location.href = "login.html";

    } catch (error) {
        console.error("Error creating account:", error);
        alert("Registration failed: " + error.message);
    }
}

// --- USER LOGIN ---
async function handleLogin(event) {
    event.preventDefault();

    const phoneInput = document.getElementById("phone");
    const passInput = document.getElementById("pass");

    if (!phoneInput || !passInput) {
        console.error("Form input elements not found.");
        return;
    }

    const phone = phoneInput.value.trim();
    const password = passInput.value;

    if (!phone || !password) {
        alert("Please enter both phone number and password.");
        return;
    }

    try {
        const userRef = db.collection("users").doc(phone);
        const doc = await userRef.get();

        if (doc.exists) {
            const userData = doc.data();

            if (userData.password === password) {
                alert(`Login successful! Welcome back, ${userData.phone}`);

                currentUser = userData;
                localStorage.setItem("meeshoUser", JSON.stringify(userData));

                // Direct redirect to home page
                window.location.href = "meesho.html";
            } else {
                alert("Incorrect Password. Please try again.");
            }
        } else {
            alert("No account found with this phone number. Please sign up first.");
            window.location.href = "signup.html";
        }

    } catch (error) {
        console.error("Error during login:", error);
        alert("Login failed: " + error.message);
    }
}



async function handleAddProduct(event) {
    event.preventDefault();

    const nameInput = document.getElementById("name");
    const priceInput = document.getElementById("price");
    const discountInput = document.getElementById("discount");

    const imgInputs = [
        document.getElementById("img1"),
        document.getElementById("img2"),
        document.getElementById("img3"),
        document.getElementById("img4")
    ];

    if (!nameInput || !priceInput || !discountInput || imgInputs.some(input => !input)) {
        console.error("Form input elements not found.");
        return;
    }

    const name = nameInput.value.trim();
    const price = parseFloat(priceInput.value);
    const discount = parseFloat(discountInput.value);

    // Extract text URLs from inputs
    const imageUrls = imgInputs.map(input => input.value.trim());

    if (!name || isNaN(price) || isNaN(discount)) {
        alert("Please provide a valid product name, price, and discount.");
        return;
    }

    if (imageUrls.some(url => !url)) {
        alert("Please fill in all 4 image URLs.");
        return;
    }

    const submitBtn = document.getElementById("submitproduct");
    if (submitBtn) submitBtn.disabled = true;

    try {
        await db.collection("products").add({
            name: name,
            price: price,
            discount: discount,
            images: imageUrls,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });

        alert("Product added successfully!");
        document.getElementById("addItem").reset();

    } catch (error) {
        console.error("Error adding product:", error);
        alert("Failed to add product: " + error.message);
    } finally {
        if (submitBtn) submitBtn.disabled = false;
    }
}


// Add this logic at the end of your JavaScript file (e.g., app.js or script tag)

function loadProducts() {
    const productGrid = document.getElementById("productGrid");
    if (!productGrid) return;

    db.collection("products")
        .onSnapshot((snapshot) => {
            productGrid.innerHTML = "";

            if (snapshot.empty) {
                productGrid.innerHTML = "<p>No products available right now.</p>";
                return;
            }

            snapshot.forEach((doc) => {
                const product = doc.data();
                const productId = doc.id;

                const mainImg = (product.images && product.images.length > 0) ? product.images[0] : 'tshirt.jpeg';

                const finalPrice = product.discount
                    ? Math.round(product.price - (product.price * (product.discount / 100)))
                    : product.price;

                const cardHTML = `
                  <div class="item" data-id="${productId}">
                      <img class="product-img" src="${mainImg}" alt="${product.name}">
                      <div class="product-info">
                          <h5 class="product-title">${product.name}</h5>
                          <div class="price-details">
                              <span class="price">₹${finalPrice}</span>
                              ${product.discount ? `<span class="discount">${product.discount}% OFF</span>` : ''}
                          </div>
                      </div>
                      <div class="product-bottom">
                          <small style="color: #666;">Free Delivery</small>
                          <img class="addtocart" src="addtocart.png" alt="Add to cart" onclick="addToCart('${productId}')">
                      </div>
                  </div>
              `;

                productGrid.innerHTML += cardHTML;
            });
        }, (error) => {
            console.error("Error loading products:", error);
            productGrid.innerHTML = `<p style="color:red; text-align:center;">Failed to load products: ${error.message}</p>`;
        });
}

// Call directly to ensure trigger
loadProducts();


// DOM Elements
const productGrid = document.getElementById("productGrid");
const searchForm = document.getElementById("search");
const searchInput = document.getElementById("searchInput") || document.querySelector('#search input[type="text"]');

// Load products when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
    fetchProducts();
});

// Fetch all products from Firestore
async function fetchProducts() {
    try {
        productGrid.innerHTML = "<p style='grid-column: 1/-1; text-align: center; padding: 30px;'>Loading products...</p>";
        
        const snapshot = await db.collection("products").get();
        
        allProducts = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        renderProducts(allProducts);
    } catch (error) {
        console.error("Error fetching products:", error);
        productGrid.innerHTML = "<p style='grid-column: 1/-1; text-align: center; color: red;'>Failed to load products.</p>";
    }
}

// Render product cards into grid
function renderProducts(products) {
    productGrid.innerHTML = "";

    if (products.length === 0) {
        productGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 40px;">
                <h3>No products found matching your search.</h3>
                <p style="color: #666; margin-top: 8px;">Try searching for something else like "shirt", "shoe", or "cover".</p>
            </div>
        `;
        return;
    }

    products.forEach(product => {
        // Safe access to image array
        const imageUrl = (product.images && product.images.length > 0) 
            ? product.images[0] 
            : "https://via.placeholder.com/200";

        const card = document.createElement("div");
        card.className = "item";

        card.innerHTML = `
            <div>
                <img class="product-img" src="${imageUrl}" alt="${product.name}">
                <div class="product-info">
                    <h5 class="product-title">${product.name}</h5>
                </div>
                <div class="price-details">
                    <span class="price">₹${product.price}</span>
                    ${product.discount ? `<span class="discount">${product.discount}% OFF</span>` : ""}
                </div>
            </div>
            <div class="product-bottom">
                <span style="font-size: 0.75rem; color: #258f51; background: #eaf6ed; padding: 2px 6px; border-radius: 4px; font-weight: bold;">Free Delivery</span>
                <button class="addtocart" onclick="addToCart('${product.id}')" title="Add to Cart" style="background: none; border: none; font-size: 1.2rem; cursor: pointer;">🛒</button>
            </div>
        `;

        productGrid.appendChild(card);
    });
}

// Execute search on submit
searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    performSearch();
});

// Live filter while typing
searchInput.addEventListener("input", () => {
    performSearch();
});

// Search filter logic
function performSearch() {
    const query = searchInput.value.trim().toLowerCase();

    if (query === "") {
        renderProducts(allProducts);
        return;
    }

    const filteredProducts = allProducts.filter(product => {
        const productName = product.name ? product.name.toLowerCase() : "";
        return productName.includes(query);
    });

    renderProducts(filteredProducts);
}

// Add to Cart stub
function addToCart(productId) {
    alert("Item added to cart!");
}


function addToCart(productId) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ id: productId, quantity: 1 });
    }
    localStorage.setItem("cart", JSON.stringify(cart));
    alert("Product added to cart!");
}
