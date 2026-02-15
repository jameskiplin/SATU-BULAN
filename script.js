// Simpan foto menu kamu di folder: assets/images/
// Lalu ganti image URL jadi path lokal, contoh:
// image: "assets/images/nasi-goreng.jpg"
const menuData = [
  {
    id: 1,
    name: "Nasi Goreng Spesial",
    category: "makanan",
    price: 25000,
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 2,
    name: "Mie Goreng Jawa",
    category: "makanan",
    price: 22000,
    image: "https://images.unsplash.com/photo-1617093727343-374698b1b08d?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 3,
    name: "Ayam Bakar Madu",
    category: "makanan",
    price: 32000,
    image: "https://images.unsplash.com/photo-1608039755401-742074f0548d?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 4,
    name: "Sate Ayam",
    category: "makanan",
    price: 28000,
    image: "https://images.unsplash.com/photo-1529563021893-cc83c992d75d?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 5,
    name: "Es Teh Manis",
    category: "minuman",
    price: 6000,
    image: "assets/images/es-teh-real.png"
  },
  {
    id: 6,
    name: "Jus Jeruk Fresh",
    category: "minuman",
    price: 10000,
    image: "https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 7,
    name: "Kopi Hitam",
    category: "minuman",
    price: 12000,
    image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 8,
    name: "Kalempe mpipnga jahora",
    category: "makanan",
    price: 23000,
    image: "assets/images/img.kalempe.jpg"
  },
  {
    id: 9,
    name: "Range tambingka",
    category: "makanan",
    price: 24000,
    image: "assets/images/img.range.webp"
  },
  {
    id: 10,
    name: "Salome pana",
    category: "makanan",
    price: 26000,
    image: "assets/images/img.salome.jpg"
  }
];

let activeCategory = "all";
let searchQuery = "";
let cart = [];

const waNumber = "6281359730448";

const menuContainer = document.getElementById("menuContainer");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const cartMetaEl = document.getElementById("cartMeta");
const cartPanelEl = document.querySelector(".cart-panel");
const searchInput = document.getElementById("searchInput");
const filterBtns = document.querySelectorAll(".filter-btn");
const checkoutBtn = document.querySelector(".checkout");

function saveCart() {
  localStorage.setItem("food_cart", JSON.stringify(cart));
}

function loadCart() {
  try {
    const raw = localStorage.getItem("food_cart");
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    cart = parsed.filter((item) => item && typeof item.id === "number" && typeof item.quantity === "number");
  } catch {
    cart = [];
  }
}

function renderMenu() {
  const filtered = menuData.filter((item) => {
    const matchesCategory = activeCategory === "all" || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (filtered.length === 0) {
    menuContainer.innerHTML = '<p class="empty-state">Menu tidak ditemukan.</p>';
    return;
  }

  menuContainer.innerHTML = filtered
    .map(
      (item) => `
      <article class="card" data-id="${item.id}">
        <img src="${item.image}" alt="${item.name}" loading="lazy">
        <div class="card-content">
          <h3>${item.name}</h3>
          <p class="price">Rp ${item.price.toLocaleString("id-ID")}</p>
          <button class="add-to-cart" data-id="${item.id}">Tambah ke Keranjang</button>
        </div>
      </article>
    `
    )
    .join("");

  document.querySelectorAll(".add-to-cart").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const id = Number(e.currentTarget.dataset.id);
      addToCart(id, e.currentTarget);
    });
  });
}

function addToCart(id, buttonEl) {
  const item = menuData.find((m) => m.id === id);
  if (!item) return;

  const existing = cart.find((c) => c.id === id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...item, quantity: 1 });
  }

  saveCart();
  renderCart();

  if (buttonEl) {
    const originalText = buttonEl.textContent;
    buttonEl.textContent = "Ditambahkan";
    buttonEl.classList.add("is-added");
    setTimeout(() => {
      buttonEl.textContent = originalText;
      buttonEl.classList.remove("is-added");
    }, 700);
  }

  cartPanelEl.classList.remove("cart-bump");
  void cartPanelEl.offsetWidth;
  cartPanelEl.classList.add("cart-bump");
}

function changeQty(id, delta) {
  const target = cart.find((item) => item.id === id);
  if (!target) return;
  target.quantity += delta;
  if (target.quantity <= 0) {
    cart = cart.filter((item) => item.id !== id);
  }
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter((item) => item.id !== id);
  saveCart();
  renderCart();
}

function updateCartMeta() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartMetaEl.textContent = `${totalItems} item`;
}

function renderCart() {
  updateCartMeta();

  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<li class="empty-state">Keranjang kosong.</li>';
    cartTotalEl.textContent = "Total: Rp 0";
    checkoutBtn.disabled = true;
    return;
  }

  checkoutBtn.disabled = false;
  let total = 0;
  const itemsHtml = cart
    .map((item) => {
      const subtotal = item.price * item.quantity;
      total += subtotal;
      return `
        <li>
          <span>${item.name}</span>
          <span class="qty-controls">
            <button class="qty-btn" data-action="decrease" data-id="${item.id}" aria-label="Kurangi jumlah">-</button>
            <strong>${item.quantity}</strong>
            <button class="qty-btn" data-action="increase" data-id="${item.id}" aria-label="Tambah jumlah">+</button>
            <button class="remove-btn" data-action="remove" data-id="${item.id}" aria-label="Hapus item">Hapus</button>
          </span>
          <span>Rp ${subtotal.toLocaleString("id-ID")}</span>
        </li>
      `;
    })
    .join("");

  cartItemsEl.innerHTML = itemsHtml;
  cartTotalEl.textContent = `Total: Rp ${total.toLocaleString("id-ID")}`;
}

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderMenu();
});

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.category;
    renderMenu();
  });
});

cartItemsEl.addEventListener("click", (e) => {
  const target = e.target.closest("button");
  if (!target) return;
  const id = Number(target.dataset.id);
  if (!id) return;

  const action = target.dataset.action;
  if (action === "increase") changeQty(id, 1);
  if (action === "decrease") changeQty(id, -1);
  if (action === "remove") removeFromCart(id);
});

checkoutBtn.addEventListener("click", () => {
  if (cart.length === 0) return;

  const lines = cart.map((item) => {
    const subtotal = item.price * item.quantity;
    return `- ${item.name} x${item.quantity} (Rp ${subtotal.toLocaleString("id-ID")})`;
  });

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const text = ["Halo, saya ingin pesan:", ...lines, `Total: Rp ${total.toLocaleString("id-ID")}`].join("\n");
  const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;

  window.open(url, "_blank");
});

loadCart();
renderMenu();
renderCart();
