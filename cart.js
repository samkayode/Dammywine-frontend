document.addEventListener("DOMContentLoaded", () => {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  let cartItems = document.getElementById("cart-items");
  let cartTotal = document.getElementById("cart-total");
  const clearBtn = document.getElementById("clear-cart");

  // 🔹 Render Cart Function
  function renderCart() {
    cartItems.innerHTML = "";
    let total = 0;

    if (cart.length === 0) {
      cartItems.innerHTML = "<p>Your cart is empty.</p>";
      cartTotal.textContent = "Subtotal: ₦0";
      return;
    }

    cart.forEach((item, index) => {
      let itemDiv = document.createElement("div");
      itemDiv.classList.add("cart-item");

      itemDiv.innerHTML = `
        <p><strong>${item.name}</strong></p>
        <div class="cart-controls">
          <button class="decrease" data-index="${index}">-</button>
          <span>${item.qty}</span>
          <button class="increase" data-index="${index}">+</button>
        </div>
        <p>₦${item.price * item.qty}</p>
        <button class="remove-item" data-index="${index}">🗑️</button>
      `;

      cartItems.appendChild(itemDiv);
      total += item.price * item.qty;
    });

    cartTotal.textContent = `Subtotal: ₦${total}`;

    // 🗑️ Remove buttons
    document.querySelectorAll(".remove-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        let index = btn.getAttribute("data-index");
        cart.splice(index, 1);
        localStorage.setItem("cart", JSON.stringify(cart));
        renderCart();
      });
    });

    // ➕ Increase qty
    document.querySelectorAll(".increase").forEach((btn) => {
      btn.addEventListener("click", () => {
        let index = btn.getAttribute("data-index");
        cart[index].qty++;
        localStorage.setItem("cart", JSON.stringify(cart));
        renderCart();
      });
    });

    // ➖ Decrease qty
    document.querySelectorAll(".decrease").forEach((btn) => {
      btn.addEventListener("click", () => {
        let index = btn.getAttribute("data-index");
        if (cart[index].qty > 1) {
          cart[index].qty--;
        } else {
          cart.splice(index, 1); // remove if qty goes to 0
        }
        localStorage.setItem("cart", JSON.stringify(cart));
        renderCart();
      });
    });
  }

  // 🔹 Initial render
  renderCart();

  // 🔹 Clear Entire Cart
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      if (confirm("Are you sure you want to clear your cart?")) {
        cart = [];
        localStorage.removeItem("cart");
        renderCart();
        alert("Your cart has been cleared!");
      }
    });
  }

  // 🔹 Checkout with Paystack
  document
    .getElementById("checkout-form")
    .addEventListener("submit", function (e) {
      e.preventDefault();

      if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
      }

      let name = document.getElementById("name").value;
      let email = document.getElementById("email").value;
      let phone = document.getElementById("phone").value;
      let address = document.getElementById("address").value;
      let deliveryFee = parseInt(document.getElementById("delivery").value);

      let subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
      let total = subtotal + deliveryFee;

      cartTotal.textContent = `Grand Total (incl. delivery): ₦${total}`;

      let handler = PaystackPop.setup({
        key: "pk_test_7d509217684f3e6c1ef8ee3932270a18f3b90c45", // replace with your Paystack public key
        email: email,
        amount: total * 100,
        currency: "NGN",
        ref: "" + Math.floor(Math.random() * 1000000000 + 1),
        metadata: {
          custom_fields: [
            { display_name: "Customer Name", value: name },
            { display_name: "Phone", value: phone },
            { display_name: "Address", value: address },
            { display_name: "Delivery Fee", value: `₦${deliveryFee}` },
          ],
        },
        callback: function (response) {
          fetch("http://localhost:5000/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              reference: response.reference,
              name,
              email,
              phone,
              address,
              deliveryFee,
              cart,
              total,
            }),
          })
            .then((res) => res.json())
            .then(() => {
              alert("Payment successful! Order saved.");
              localStorage.removeItem("cart");
              cart = [];
              renderCart();
              window.location.href = "thankyou.html";
            })
            .catch((err) => {
              console.error("Error saving order:", err);
              alert("Payment succeeded but order not saved. Contact support.");
            });
        },
        onClose: function () {
          alert("Payment was not completed.");
        },
      });

      handler.openIframe();
    });
});
