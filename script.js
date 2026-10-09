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

    // 1. Target form elements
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

    // 2. Extract values
    const name = nameInput.value.trim();
    const price = parseFloat(priceInput.value);
    const discount = parseFloat(discountInput.value);

    // Collect file objects from file inputs
    const imageFiles = imgInputs.map(input => input.files[0]);

    // Validation
    if (!name || isNaN(price) || isNaN(discount)) {
        alert("Please provide a valid product name, price, and discount.");
        return;
    }

    if (imageFiles.some(file => !file)) {
        alert("Please select all 4 required product images.");
        return;
    }

    const submitBtn = document.getElementById("submitproduct");
    if (submitBtn) submitBtn.disabled = true;

    try {
        // 3. Upload images to Firebase Storage concurrently
        const storageRef = firebase.storage().ref();
        const uploadPromises = imageFiles.map(async (file) => {
            const fileRef = storageRef.child(`products/${Date.now()}_${file.name}`);
            await fileRef.put(file);
            return await fileRef.getDownloadURL();
        });

        const imageUrls = await Promise.all(uploadPromises);

        // 4. Save product document to Firestore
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