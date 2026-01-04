// Loads products from products.json and provides cart functionality

let PRODUCTS = [];

// embedded products.json fallback (added)
const PRODUCTS_JSON = [
  { "name": "Shoes", "price": 1999, "image": "./pic/shoes.jpeg" },
  { "name": "T-shirt", "price": 799, "image": "./pic/t-shirt.jpeg" },
  { "name": "Backpack", "price": 1499, "image": "./pic/backpack.png" },
  { "name": "Hoodie", "price": 1299, "image": "./pic/hoodie.jpg" },
  { "name": "Sneakers", "price": 2299, "image": "./pic/sneakers.jpg" },
  { "name": "Cap", "price": 499, "image": "./pic/cap.jpg" },
  { "name": "Sweatshirt", "price": 1099, "image": "./pic/sweatshirt.jpg" },
  { "name": "Jeans", "price": 1899, "image": "./pic/jeans.jpg" },
  { "name": "Watch", "price": 2999, "image": "./pic/watch.jpg" },
  { "name": "Sunglasses", "price": 899, "image": "./pic/sunglasses.jpg" },
  { "name": "Tote Bag", "price": 699, "image": "./pic/tote bag.jpg" },
  { "name": "Mug", "price": 399, "image": "./pic/mug.jpg" },
  { "name": "Poster", "price": 599, "image": "./pic/poster.jpg" },
  { "name": "Phone Case", "price": 599, "image": "./pic/phonecase.jpg" },
  { "name": "Socks", "price": 299, "image": "./pic/socks.jpg" },
  { "name": "Tank Top", "price": 699, "image": "./pic/tanktop.jpg" },
  { "name": "Jacket", "price": 2499, "image": "./pic/jacket.jpg" },
  { "name": "Belt", "price": 799, "image": "./pic/belt.jpg" },
  { "name": "Wallet", "price": 1199, "image": "./pic/wallet.jpg" },
  { "name": "Yoga Pants", "price": 1499, "image": "./pic/yogapants.jpg" }
];




const selectors = {
  productList: document.getElementById('product-list'),
  cartButton: document.getElementById('cart-button'),
  cartCount: document.getElementById('cart-count'),
  cartPanel: document.getElementById('cart'),
  closeCart: document.getElementById('close-cart'),
  cartItems: document.getElementById('cart-items'),
  cartEmpty: document.getElementById('cart-empty'),
  cartSummary: document.getElementById('cart-summary'),
  cartSubtotal: document.getElementById('cart-subtotal'),
  checkoutBtn: document.getElementById('checkout'),
  clearCartBtn: document.getElementById('clear-cart'),
  searchInput: document.getElementById('search'),
  // checkout controls
  checkoutModal: document.getElementById('checkout-modal'),
  checkoutForm: document.getElementById('checkout-form'),
  checkoutSubtotal: document.getElementById('checkout-subtotal'),
  checkoutCancel: document.getElementById('checkout-cancel'),
  checkoutClose: document.getElementById('checkout-close')
};

let cart = loadCart();

function loadCart() {
  try {
    const raw = localStorage.getItem('cart_v1');
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveCart() {
  localStorage.setItem('cart_v1', JSON.stringify(cart));
  console.debug('Cart saved', cart);
  renderCart();
}

function addToCart(productId) {
  if (!productId) {
    console.warn('addToCart called with empty id');
    return;
  }
  cart[productId] = (cart[productId] || 0) + 1;
  console.debug('Added to cart', productId, 'qty', cart[productId]);
  saveCart();
}

function removeFromCart(productId) {
  delete cart[productId];
  saveCart();
}

function setQuantity(productId, qty) {
  if (qty <= 0) removeFromCart(productId);
  else {
    cart[productId] = qty;
    saveCart();
  }
}

function clearCart() {
  cart = {};
  saveCart();
}

function cartItemCount() {
  return Object.values(cart).reduce((s, n) => s + n, 0);
}

function getCartTotal() {
  return Object.entries(cart).reduce((sum, [pid, qty]) => {
    const p = PRODUCTS.find(x => x.id === pid);
    return p ? sum + p.price * qty : sum;
  }, 0);
}

// renderProducts: ensure each rendered button has a valid data-id
function renderProducts(filter = '') {
  if (!selectors.productList) return;
  selectors.productList.innerHTML = '';
  const q = filter.trim().toLowerCase();
  const list = PRODUCTS.filter(p => !q || (p.name && p.name.toLowerCase().includes(q)));
  list.forEach((p, i) => {
    // guarantee an id for the DOM attribute (PRODUCTS should already have ids)
    const safeId = p.id || `prod_${i}`;
    const el = document.createElement('div');
    el.className = 'product';
    el.innerHTML = `
      <div class="img">
        <img src="${p.image || ''}" alt="${p.name || 'product'}" style="width:110%;height:125%;object-fit:cover;border-radius:8px" />
      </div>
      <div class="meta">
        <div class="title">${p.name || 'Product'}</div>
        <div class="price">₹${p.price}</div>
      </div>
      <div class="actions">
        <button class="btn primary add" data-id="${safeId}">Add to cart</button>
      </div>
    `;
    selectors.productList.appendChild(el);
  });

  // attach listeners to newly created buttons (use event delegation fallback)
  document.querySelectorAll('.product .add').forEach(btn => {
    btn.removeEventListener('click', onAddClick);
    btn.addEventListener('click', onAddClick);
  });
}

function onAddClick(e) {
  const id = e.currentTarget?.dataset?.id;
  if (!id) {
    console.warn('Add button missing data-id', e.currentTarget);
    return;
  }
  addToCart(id);
}

// renderCart: always show cart entries even if product metadata missing
function renderCart() {
  if (!selectors.cartItems || !selectors.cartEmpty || !selectors.cartSummary) {
    console.warn('Cart DOM missing, skipping render');
    return;
  }

  const itemsEl = selectors.cartItems;
  itemsEl.innerHTML = '';
  const entries = Object.entries(cart);
  if (selectors.cartCount) selectors.cartCount.textContent = String(cartItemCount());
  if (entries.length === 0) {
    selectors.cartEmpty.style.display = '';
    selectors.cartSummary.style.display = 'none';
    if (selectors.cartPanel) selectors.cartPanel.setAttribute('aria-hidden', 'true');
    return;
  }

  selectors.cartEmpty.style.display = 'none';
  selectors.cartSummary.style.display = '';

  entries.forEach(([pid, qty]) => {
    const p = PRODUCTS.find(x => x.id === pid);
    const name = p?.name || pid;
    const unit = (p && typeof p.price === 'number') ? p.price : 0;
    const unitPriceStr = `₹${unit}`;
    const lineTotalStr = `₹${unit * qty}`;
    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <div style="display:flex;gap:12px;align-items:center;flex:1">
        <div style="flex:0 0 56px">
          <img src="${p?.image || ''}" alt="${name}" style="width:56px;height:56px;object-fit:cover;border-radius:8px" />
        </div>
        <div style="flex:1">
          <div><strong>${name}</strong></div>
          <div style="color:#666">${unitPriceStr} each · <strong>${lineTotalStr}</strong></div>
        </div>
      </div>
      <div style="min-width:120px;text-align:right">
        <div class="qty-controls" style="display:flex;align-items:center;justify-content:flex-end;gap:4px">
          <button class="btn dec" data-id="${pid}">-</button>
          <span>${qty}</span>
          <button class="btn inc" data-id="${pid}">+</button>
        </div>
        <div style="margin-top:6px">
          <button class="btn remove" data-id="${pid}">Remove</button>
        </div>
      </div>
    `;
    itemsEl.appendChild(row);
  });

  // attach cart item listeners (guarded)
  itemsEl.querySelectorAll('.inc').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.id; setQuantity(id, (cart[id] || 0) + 1);
  }));
  itemsEl.querySelectorAll('.dec').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.id; setQuantity(id, (cart[id] || 0) - 1);
  }));
  itemsEl.querySelectorAll('.remove').forEach(b => b.addEventListener('click', () => {
    removeFromCart(b.dataset.id);
  }));

  // subtotal shown as raw number (sum of product.price * qty)
  const total = getCartTotal();
  if (selectors.cartSubtotal) {
    selectors.cartSubtotal.textContent = `₹${total}`;
  }

  if (selectors.cartPanel) selectors.cartPanel.setAttribute('aria-hidden', 'false');
}

function openCart() { if (selectors.cartPanel) selectors.cartPanel.classList.add('open'); }
function closeCart() { if (selectors.cartPanel) selectors.cartPanel.classList.remove('open'); }

if (selectors.cartButton) selectors.cartButton.addEventListener('click', () => { renderCart(); openCart(); });
if (selectors.closeCart) selectors.closeCart.addEventListener('click', closeCart);
if (selectors.clearCartBtn) selectors.clearCartBtn.addEventListener('click', () => { clearCart(); });
if (selectors.checkoutBtn) selectors.checkoutBtn.addEventListener('click', () => {
  if (cartItemCount() === 0) return alert('Your cart is empty.');
  // alert('Checkout not implemented. Cart saved in localStorage.');
  closeCart();
});
if (selectors.searchInput) selectors.searchInput.addEventListener('input', (e) => renderProducts(e.target.value));

// open checkout modal and populate subtotal
function openCheckout() {
  if (cartItemCount() === 0) {
    return alert('Your cart is empty.');
  }
  const total = getCartTotal();
  if (selectors.checkoutSubtotal) selectors.checkoutSubtotal.textContent = `₹${total}`;
  if (selectors.checkoutModal) {
    selectors.checkoutModal.setAttribute('aria-hidden', 'false');
    selectors.checkoutModal.style.display = 'flex';
  }
}

// close checkout modal
function closeCheckout() {
  if (selectors.checkoutModal) {
    selectors.checkoutModal.setAttribute('aria-hidden', 'true');
    selectors.checkoutModal.style.display = 'none';
  }
}

// hook checkout button
if (selectors.checkoutBtn) {
  selectors.checkoutBtn.addEventListener('click', (e) => {
    e.preventDefault();
    openCheckout();
  });
}

// cancel/close handlers
if (selectors.checkoutCancel) selectors.checkoutCancel.addEventListener('click', closeCheckout);
if (selectors.checkoutClose) selectors.checkoutClose.addEventListener('click', closeCheckout);

// handle checkout form submit
if (selectors.checkoutForm) {
  selectors.checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    const fd = new FormData(form);
    const name = fd.get('fullName')?.toString().trim();
    const email = fd.get('email')?.toString().trim();
    const address = fd.get('address')?.toString().trim();
    if (!name || !email || !address) {
      return alert('Please fill required fields.');
    }

    const order = {
      id: 'ord_' + Date.now(),
      name, email, address,
      items: Object.entries(cart).map(([pid, qty]) => {
        const p = PRODUCTS.find(x => x.id === pid);
        return { id: pid, name: p?.name ?? pid, qty, unit: p?.price ?? 0 };
      }),
      subtotal: getCartTotal()
    };

    // simulate success: clear cart, close modals, show confirmation
    clearCart();
    closeCheckout();
    closeCart();
    alert(`Order placed. ID: ${order.id}\nSubtotal: ₹${order.subtotal}`);
  });
}

// load products.json, normalize prices and ensure ids
async function loadProductsFromFile() {
  try {
    const res = await fetch('./products.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to load products.json');
    const data = await res.json();
    const source = Array.isArray(data) ? data : Object.values(data);
    PRODUCTS = source.map((p, i) => {
      const id = p.id || `prod_${i}`;
      const price = typeof p.price === 'number' ? p.price : (parseFloat(String(p.price).replace(/₹|,/g, '')) || 0);
      return { id, name: p.name, price, image: p.image };
    });
    console.debug('Loaded products', PRODUCTS);
    renderProducts();
    renderCart();
  } catch (e) {
    console.error('Failed to load products.json, using embedded fallback', e);
    PRODUCTS = PRODUCTS_JSON.map((p, i) => {
      const id = p.id || `prod_${i}`;
      const price = typeof p.price === 'number' ? p.price : (parseFloat(String(p.price).replace(/₹|,/g, '')) || 0);
      return { id, name: p.name, price, image: p.image };
    });
    renderProducts();
    renderCart();
  }
}

loadProductsFromFile();