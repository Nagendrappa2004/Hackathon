// ----- CART MANAGEMENT -----
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Update cart count in navbar
function updateCartCount() {
  let count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById('cart-count').textContent = count;
}

// Add to cart
function addToCart(id, name, price) {
  let existing = cart.find(item => item.id === id);
  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ id, name, price, quantity: 1 });
  }
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
}

// Increase / Decrease quantity
function changeQuantity(id, delta) {
  let item = cart.find(i => i.id === id);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) cart = cart.filter(i => i.id !== id);
  localStorage.setItem('cart', JSON.stringify(cart));
  renderCart(); // if on cart page
  updateCartCount();
}

// ----- PRODUCTS (BUY PAGE) -----
async function loadProducts() {
  const res = await fetch('http://localhost:3000/api/products');
  const products = await res.json();
  displayProducts(products);
}

function displayProducts(products) {
  const container = document.getElementById('productsContainer');
  if (!container) return;
  container.innerHTML = '';
  products.forEach(product => {
    const div = document.createElement('div');
    div.className = "product-item";
    div.innerHTML = `
      <p>${product.name}</p>
      <p>₹${product.price}</p>
      <button onclick="addToCart(${product.id}, '${product.name}', ${product.price})">Add to Cart</button>
    `;
    container.appendChild(div);
  });
}

// ----- CART PAGE -----
function renderCart() {
  const container = document.getElementById('cartItems');
  if (!container) return;
  container.innerHTML = '';
  let total = 0;
  cart.forEach(item => {
    const subtotal = item.price * item.quantity;
    total += subtotal;
    const div = document.createElement('div');
    div.className = "cart-item";
    div.innerHTML = `
      <p>${item.name} - ₹${item.price} x ${item.quantity} = ₹${subtotal}</p>
      <button onclick="changeQuantity(${item.id}, 1)">+</button>
      <button onclick="changeQuantity(${item.id}, -1)">-</button>
    `;
    container.appendChild(div);
  });
  const totalDiv = document.getElementById('cartTotal');
  if (totalDiv) totalDiv.innerText = `Total: ₹${total}`;
}

// ----- CHECKOUT PAGE -----
function submitOrder() {
  if (cart.length === 0) {
    alert('Cart is empty!');
    return;
  }

  const name = document.getElementById('name').value;
  const address = document.getElementById('address').value;
  const phone = document.getElementById('phone').value;
  const payment = document.getElementById('payment').value;

  const order = {
    name, address, phone, payment,
    items: cart,
    total: cart.reduce((sum, i) => sum + i.price * i.quantity, 0)
  };

  fetch('http://localhost:3000/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order)
  })
  .then(res => res.json())
  .then(data => {
    alert('Order placed! Order ID: ' + data.orderId);
    cart = [];
    localStorage.removeItem('cart');
    updateCartCount();
    if (typeof renderSummary === 'function') renderSummary([]); // clear summary
  });
}

// ----- ORDERS PAGE -----
function loadOrders() {
  fetch('http://localhost:3000/api/orders')
    .then(res => res.json())
    .then(orders => renderOrders(orders));
}

function cancelOrder(orderId) {
  if (!confirm('Are you sure you want to cancel this order?')) return;
  fetch(`http://localhost:3000/api/orders/${orderId}`, { method: 'DELETE' })
    .then(res => res.json())
    .then(() => loadOrders());
}

// ----- INITIALIZE -----
updateCartCount();
loadProducts(); // if on buy page
renderCart();   // if on cart page
loadOrders();   // if on orders page
