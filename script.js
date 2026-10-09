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
    
    // Read text URL values directly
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
