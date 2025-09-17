async function loadProducts() {
  const res = await fetch('http://localhost:3000/api/products');
  const products = await res.json();
  displayProducts(products);
}

function displayProducts(products) {
  const container = document.getElementById('productsContainer');
  container.innerHTML = '';
  products.forEach(product => {
    const div = document.createElement('div');
    div.innerHTML = `
      <p>${product.name}</p>
      <p>₹${product.price}</p>
      <button onclick="addToCart(${product.id}, '${product.name}', ${product.price})">Add to Cart</button>
    `;
    container.appendChild(div);
  });
}

loadProducts();
