// Admin login
async function adminLogin(email, password) {
  try {
    const res = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.msg || data.message);

    localStorage.setItem("adminToken", data.token);

    alert("Admin logged in successfully!");

    // Hide login and show product section
    document.getElementById("admin-login").style.display = "none";
    document.getElementById("productSection").style.display = "block";

    displayProducts(); // refresh products after login
  } catch (err) {
    alert("Login failed: " + err.message);
  }
}

// Add a new wine
async function addWineAdmin(wine) {
  try {
    const token = localStorage.getItem("adminToken");
    if (!token) return alert("Please login as admin first.");

    const res = await fetch("http://localhost:5000/api/wines", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(wine),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.msg || data.message);

    alert(`Wine ${data.name} added successfully!`);
    displayProducts(); // refresh product list
  } catch (err) {
    alert("Failed to add wine: " + err.message);
  }
}

// Update an existing wine
async function updateWineAdmin(wineId, updatedFields) {
  try {
    const token = localStorage.getItem("adminToken");
    if (!token) return alert("Please login as admin first.");

    const res = await fetch(`http://localhost:5000/api/wines/${wineId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(updatedFields),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.msg || data.message);

    alert(`Wine ${data.name} updated successfully!`);
    displayProducts(); // refresh product list
  } catch (err) {
    alert("Failed to update wine: " + err.message);
  }
}

// Delete a wine
async function deleteWineAdmin(wineId) {
  try {
    const token = localStorage.getItem("adminToken");
    if (!token) return alert("Please login as admin first.");

    const res = await fetch(`http://localhost:5000/api/wines/${wineId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.msg || data.message);

    alert(data.message);
    displayProducts(); // refresh product list
  } catch (err) {
    alert("Failed to delete wine: " + err.message);
  }
}

// Fetch and display wines
const API_URL = "http://localhost:5000/api/wines";
async function displayProducts() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("Failed to fetch wines");

    const wines = await res.json();
    const productList = document.getElementById("productList");
    productList.innerHTML = "";

    wines.forEach((wine) => {
      const div = document.createElement("div");
      div.innerHTML = `
        <p><strong>${wine.name}</strong> - ₦${wine.price} (${wine.category})</p>
        <img src="${wine.image}" alt="${wine.name}" width="100">
        <br>
        <button onclick="deleteWineAdmin('${wine._id}')">Delete</button>
        <button onclick="editWinePrompt('${wine._id}', '${wine.name}', '${wine.price}', '${wine.category}', '${wine.image}')">Edit</button>
      `;
      productList.appendChild(div);
    });
  } catch (err) {
    alert("Error loading wines: " + err.message);
  }
}

// Prompt admin to edit wine
function editWinePrompt(id, name, price, category, image) {
  const newName = prompt("Edit name:", name);
  const newPrice = prompt("Edit price:", price);
  const newCategory = prompt("Edit category:", category);
  const newImage = prompt("Edit image URL:", image);

  if (newName && newPrice) {
    updateWineAdmin(id, {
      name: newName,
      price: newPrice,
      category: newCategory,
      image: newImage,
    });
  }
}

// Handle add wine form
document
  .getElementById("productForm")
  .addEventListener("submit", async function (e) {
    e.preventDefault();

    const newWine = {
      name: document.getElementById("productName").value,
      price: document.getElementById("productPrice").value,
      category: document.getElementById("productCategory").value,
      image: document.getElementById("productImage").value,
    };

    await addWineAdmin(newWine);
    this.reset();
  });

// Hook login form
document.getElementById("admin-login").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("admin-email").value;
  const password = document.getElementById("admin-password").value;
  adminLogin(email, password);
});

// Hide product section initially
document.getElementById("productSection").style.display = "none";
