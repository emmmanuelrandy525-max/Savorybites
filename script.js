
// MOBILE NAVIGATION
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", function () {

        navLinks.classList.toggle("active");

        if (navLinks.classList.contains("active")) {
            menuToggle.textContent = "✕";
            menuToggle.setAttribute("aria-expanded", "true");
        } else {
            menuToggle.textContent = "☰";
            menuToggle.setAttribute("aria-expanded", "false");
        }

    });

    // CLOSE MENU AFTER CLICKING A LINK
    document.querySelectorAll(".nav-links a").forEach(function(link) {

        link.addEventListener("click", function() {
            navLinks.classList.remove("active");
            menuToggle.textContent = "☰";
            menuToggle.setAttribute("aria-expanded", "false");
        });

    });

}

// Menu filtering
const filterButtons = document.querySelectorAll(".filter-btn");

filterButtons.forEach(function(button) {
    button.addEventListener("click", function() {

        // Update the active filter button
        filterButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        const selectedCategory = button.dataset.filter;

        // Find the cards each time, including dynamically loaded cards
        const menuCards = document.querySelectorAll(".food-card");

        menuCards.forEach(function(card) {
            if (
                selectedCategory === "all" ||
                card.dataset.category === selectedCategory
            ) {
                card.style.display = "block";
            } else {
                card.style.display = "none";
            }
        });
    });
});


// INITIALIZE EMAILJS
if (typeof emailjs !== "undefined") {
    emailjs.init({
        publicKey: "jLdbqKWoyWXlmsAD6"
    });
}

// RESERVATION FORM
const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {
    bookingForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const customerName =
            document.getElementById("customerName").value;

        const customerEmail =
            document.getElementById("email").value;

        const bookingDate =
            document.getElementById("bookingDate").value;

        const guests =
            document.getElementById("guests").value;

        const bookingMessage =
            document.getElementById("bookingMessage");

        const submitButton =
            bookingForm.querySelector('button[type="submit"]');

        // Prepare booking information
        const templateParams = {
            customer_name: customerName,
            customer_email: customerEmail,
            booking_date: bookingDate,
            guests: guests
        };

        // Prevent multiple submissions
        submitButton.disabled = true;
        submitButton.textContent = "Sending...";

        bookingMessage.textContent = "";

        try {
            // SEND BOOKING EMAIL
            await emailjs.send(
                "service_io623pr",
                "template_95m4uwg",
                templateParams
            );

            bookingMessage.textContent =
                "Your reservation request has been sent successfully!";

            bookingForm.reset();

        } catch (error) {
            console.error("EmailJS error:", error);

            bookingMessage.textContent =
                "Sorry, your booking could not be sent. Please try again.";

        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Reserve Now";
        }
    });
}


        // ADD TO CART SYSTEM

// Load previously saved cart items
let cart = JSON.parse(localStorage.getItem("savoryBitesCart")) || [];

const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const clearCartButton = document.getElementById("clearCart");

// Cart counters
const cartCount = document.getElementById("cartCount");
const navCartCount = document.getElementById("navCartCount");

// Add to Cart - supports dynamically loaded menu items
const menuContainer = document.getElementById("menuContainer");

if (menuContainer) {
    menuContainer.addEventListener("click", function(event) {

        const button = event.target.closest(".add-to-cart");

        if (!button) {
            return;
        }

        const name = button.dataset.name;
        const price = Number(button.dataset.price);

        const existingItem = cart.find(function(item) {
            return item.name === name;
        });

        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({
                name: name,
                price: price,
                quantity: 1
            });
        }

        displayCart();
    });
}


// Update navigation and cart counters
function updateCartCounters() {
    const itemCount = cart.reduce(function(total, item) {
        return total + item.quantity;
    }, 0);

    if (cartCount) {
        cartCount.textContent = itemCount;
    }

    if (navCartCount) {
        navCartCount.textContent = itemCount;
    }
}

// Display cart items
function displayCart() {

    // Always update the navigation basket count
    updateCartCounters();

    // Save the latest cart
    localStorage.setItem(
        "savoryBitesCart",
        JSON.stringify(cart)
    );

    // Stop here if this page has no cart display
    if (!cartItems || !cartTotal) return;

    cartItems.innerHTML = "";

    let total = 0;

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Your cart is currently empty.</p>";
    }

    cart.forEach(function(item, index) {

        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        cartItems.innerHTML += `
            <div class="cart-item">

                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>KSh ${item.price.toLocaleString("en-KE")} each</p>
                </div>

                <div class="cart-item-controls">
                    <button onclick="changeQuantity(${index}, -1)">−</button>

                    <span>${item.quantity}</span>

                    <button onclick="changeQuantity(${index}, 1)">+</button>

                    <button onclick="removeItem(${index})">
                        Remove
                    </button>
                </div>

                <p class="cart-subtotal">
                    Subtotal: KSh ${itemTotal.toLocaleString("en-KE")}
                </p>

            </div>
        `;

    });

    cartTotal.textContent = total.toLocaleString("en-KE");
}

// Refresh cart when returning to a page
window.addEventListener("pageshow", function() {

    cart = JSON.parse(localStorage.getItem("savoryBitesCart")) || [];

    displayCart();

});

// CHANGE ITEM QUANTITY
function changeQuantity(index, amount) {

    cart[index].quantity += amount;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    displayCart();
    displayCheckout();
}


// LOAD MENU ITEMS FROM SQL SERVER
async function loadMenuItems() {

    const menuContainer = document.getElementById("menuContainer");

    if (!menuContainer) return;

    try {
        const response = await fetch("/api/menu");

        if (!response.ok) {
            throw new Error("Could not load menu.");
        }

        const menuItems = await response.json();

        // Remove duplicate menu entries from the display
        const uniqueItems = menuItems.filter(function(item, index, array) {
            return array.findIndex(function(other) {
                return other.ItemName === item.ItemName &&
                       other.Price === item.Price &&
                       other.Category === item.Category;
            }) === index;
        });

        menuContainer.innerHTML = "";

        uniqueItems.forEach(function(item) {

            let category = item.Category.toLowerCase();

            if (category === "burgers") category = "burger";
            if (category === "drinks") category = "drink";
            if (category === "sides") category = "main";

            const card = document.createElement("div");
            card.className = "food-card";
            card.dataset.category = category;

            card.innerHTML = `
                <div class="food-info">
                    <h3>${item.ItemName}</h3>
                    <p>${item.Description || ""}</p>
                    <h4>KSh ${Number(item.Price).toFixed(2)}</h4>
                    <button class="add-to-cart"
                        data-name="${item.ItemName}"
                        data-price="${item.Price}">
                        Add to Cart
                    </button>
                </div>
            `;

            menuContainer.appendChild(card);
        });

    } catch (error) {
        console.error("Menu loading error:", error);
    }
}

loadMenuItems();


    // LOAD MENU ITEMS FROM SQL SERVER
async function loadMenuItems() {
    const menuContainer = document.getElementById("menuContainer");

    if (!menuContainer) return;

    try {
        const response = await fetch("/api/menu");

        if (!response.ok) {
            throw new Error("Could not load menu.");
        }

        const menuItems = await response.json();

        // Remove duplicate menu entries from the display
        const uniqueItems = menuItems.filter(function(item, index, array) {
            return array.findIndex(function(other) {
                return other.ItemName === item.ItemName &&
                       other.Price === item.Price &&
                       other.Category === item.Category;
            }) === index;
        });

        menuContainer.innerHTML = "";

        uniqueItems.forEach(function(item) {
            let category = item.Category.toLowerCase();

            if (category === "burgers") category = "burger";
            if (category === "drinks") category = "drink";
            if (category === "sides") category = "main";

            const card = document.createElement("div");
            card.className = "food-card";
            card.dataset.category = category;

            card.innerHTML = `
                <div class="food-info">
                    <h3>${item.ItemName}</h3>
                    <p>${item.Description || ""}</p>
                    <h4>KSh ${Number(item.Price).toFixed(2)}</h4>
                    <button class="add-to-cart"
                        data-name="${item.ItemName}"
                        data-price="${item.Price}">
                        Add to Cart
                    </button>
                </div>
            `;

            menuContainer.appendChild(card);
        });

    } catch (error) {
        console.error("Menu loading error:", error);
    }
}

loadMenuItems();



// REMOVE ITEM FROM CART
function removeItem(index) {

    cart.splice(index, 1);

    displayCart();
    displayCheckout();
}


// CLEAR THE CART
if (clearCartButton) {

    clearCartButton.addEventListener("click", function() {

        cart = [];

        displayCart();
        displayCheckout();

    });

}


// DISPLAY ITEMS ON CHECKOUT PAGE
function displayCheckout() {

    const checkoutItems =
        document.getElementById("checkoutItems");

    const checkoutTotal =
        document.getElementById("checkoutTotal");

    if (!checkoutItems || !checkoutTotal) return;

    checkoutItems.innerHTML = "";

    let total = 0;

    if (cart.length === 0) {

        checkoutItems.innerHTML =
            "<p>Your cart is empty. Please return to the menu.</p>";

        checkoutTotal.textContent = "0";

        return;
    }

    cart.forEach(function(item) {

        const itemTotal = item.price * item.quantity;

        total += itemTotal;

        checkoutItems.innerHTML += `
            <div class="checkout-item">
                <p>
                    <strong>${item.name}</strong>
                    x ${item.quantity}
                </p>

                <p>
                    KSh ${itemTotal.toLocaleString("en-KE")}
                </p>
            </div>
        `;

    });

    checkoutTotal.textContent =
        total.toLocaleString("en-KE");
}



 // HANDLE CHECKOUT FORM
const checkoutForm = document.getElementById("checkoutForm");

if (checkoutForm) {

    checkoutForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        if (cart.length === 0) {
            alert("Your cart is empty. Please add items first.");
            return;
        }

        const feedback = document.getElementById("checkoutFeedback");
        const submitButton = checkoutForm.querySelector('button[type="submit"]');

        const customer = {
            fullName: document.getElementById("checkoutName").value,
            phone: document.getElementById("checkoutPhone").value,
            email: document.getElementById("checkoutEmail").value,
            address: document.getElementById("deliveryAddress").value
        };

        const orderData = {
            customer: customer,
            notes: document.getElementById("orderNotes").value,
            items: cart.map(function(item) {
                return {
                    name: item.name,
                    quantity: item.quantity
                };
            })
        };

        submitButton.disabled = true;
        submitButton.textContent = "Placing Order...";
        feedback.textContent = "";

        try {

            const response = await fetch("/api/orders", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(orderData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Could not save your order.");
            }

            const order = {
                orderNumber: "SB-" + result.orderID,
                orderID: result.orderID,
                customerName: customer.fullName,
                phone: customer.phone,
                email: customer.email,
                address: customer.address,
                notes: orderData.notes,
                items: cart,
                total: result.total,
                orderDate: new Date().toISOString()
            };

            localStorage.setItem(
                "savoryBitesLastOrder",
                JSON.stringify(order)
            );

            cart = [];

            localStorage.setItem(
                "savoryBitesCart",
                JSON.stringify(cart)
            );

            window.location.href = "confirmation.html";

        } catch (error) {

            console.error("Checkout error:", error);

            feedback.textContent =
                error.message || "Your order could not be placed. Please try again.";

            submitButton.disabled = false;
            submitButton.textContent = "Place Order";
        }

    });

}

// INITIALIZE CHECKOUT DISPLAY
displayCheckout();