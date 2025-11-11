let year = (document.getElementById("year").textContent =
  new Date().getFullYear());
/* CART AND ADD TO CART JS */
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// helper: get unit price from .price (prefer data-price, fallback to number in text)
function getUnitPriceFromCard(card) {
  const priceEl = card.querySelector(".price");
  if (!priceEl) return 0;

  const ds = priceEl.dataset && priceEl.dataset.price;
  if (ds && ds.trim() !== "") {
    return parseInt(ds, 10);
  }

  const digits = priceEl.textContent.replace(/[^0-9]/g, "");
  return digits ? parseInt(digits, 10) : 0;
}

// ensure the displayed price shows single-unit price after reset
function updatePriceDisplay(card) {
  const priceEl = card.querySelector(".price");
  const unit = getUnitPriceFromCard(card);
  priceEl.dataset.price = unit;
  priceEl.textContent = `Price: ₦${unit.toLocaleString()}`;
}

// increase quantity
function increaseBtn(btn) {
  const card = btn.closest(".wine-card");
  const quantitySpan = card.querySelector(".quantity");
  const priceTag = card.querySelector(".price");

  let qty = parseInt(quantitySpan.textContent, 10) || 0;
  qty++;
  quantitySpan.textContent = qty;

  const unitPrice = getUnitPriceFromCard(card);

  // if qty=0 show unit price, else show qty * unit
  const displayPrice = qty === 0 ? unitPrice : unitPrice * qty;
  priceTag.textContent = `Price: ₦${displayPrice.toLocaleString()}`;
}

// decrease quantity
function decreaseBtn(btn) {
  const card = btn.closest(".wine-card");
  const quantitySpan = card.querySelector(".quantity");
  const priceTag = card.querySelector(".price");

  let qty = parseInt(quantitySpan.textContent, 10) || 0;
  if (qty > 0) qty--;
  quantitySpan.textContent = qty;

  const unitPrice = getUnitPriceFromCard(card);

  // if qty=0 show unit price, else show qty * unit
  const displayPrice = qty === 0 ? unitPrice : unitPrice * qty;
  priceTag.textContent = `Price: ₦${displayPrice.toLocaleString()}`;
}

// add to cart
function addToCart(btn) {
  const card = btn.closest(".wine-card");
  const name = card.querySelector("h3").textContent.trim();
  const qty = parseInt(card.querySelector(".quantity").textContent, 10) || 0;
  const unitPrice = getUnitPriceFromCard(card);

  // stop if nothing selected
  if (qty === 0) {
    alert("Please select at least 1 bottle to add to cart.");
    return;
  }

  const totalPrice = unitPrice * qty;

  // find existing item in cart
  const existing = cart.find((i) => i.name === name);
  if (existing) {
    existing.qty += qty;
    existing.totalPrice = existing.qty * existing.price;
  } else {
    cart.push({ name, price: unitPrice, qty, totalPrice });
  }

  localStorage.setItem("cart", JSON.stringify(cart));

  // reset card display to 0 but price back to unit rate
  const priceEl = card.querySelector(".price");
  card.querySelector(".quantity").textContent = "0";
  priceEl.dataset.price = unitPrice;
  priceEl.textContent = `Price: ₦${unitPrice.toLocaleString()}`;

  alert(`${name} added to cart (${qty} pcs).`);
  console.log("cart:", cart);
}
function toggleSidebar() {
  const nav = document.getElementById("nav-links");
  nav.classList.toggle("active");
}

/*account*/
const loginBtn = document.getElementById("login");
const registerBtn = document.getElementById("register");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");

// Show login by default
if (loginForm && loginBtn) {
  loginForm.classList.add("active");
  loginBtn.classList.add("active");

  // Switch tabs
  loginBtn.addEventListener("click", () => {
    loginForm.classList.add("active");
    registerForm.classList.remove("active");
    loginBtn.classList.add("active");
    registerBtn.classList.remove("active");
  });

  registerBtn.addEventListener("click", () => {
    registerForm.classList.add("active");
    loginForm.classList.remove("active");
    registerBtn.classList.add("active");
    loginBtn.classList.remove("active");
  });
}
// Handle Login
if (loginForm && registerForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;

    try {
      const res = await fetch("http://localhost:5000/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("token", data.token);
        alert("Login successful!");
        window.location.href = "shop.html";
      } else {
        alert(data.msg || "Login failed");
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong. Please try again.");
    }
  });

  // Handle Register
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("register-name").value;
    const email = document.getElementById("register-email").value;
    const password = document.getElementById("register-password").value;

    try {
      const res = await fetch("http://localhost:5000/api/users/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerName: name, email, password }),
      });

      const data = await res.json();
      if (res.ok) {
        alert("Registration successful, please login.");
        // Switch to login
        loginForm.classList.add("active");
        registerForm.classList.remove("active");
        loginBtn.classList.add("active");
        registerBtn.classList.remove("active");
      } else {
        alert(data.msg || "Registration failed");
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong. Please try again.");
    }
  });
}
