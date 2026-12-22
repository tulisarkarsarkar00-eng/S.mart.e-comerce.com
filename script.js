const WHATSAPP_NUMBER = "8801743786512";
const products = Array.isArray(window.PRODUCTS) ? window.PRODUCTS : [];
let active = "All";

const grid = document.getElementById("products");
const search = document.getElementById("search");
const count = document.getElementById("count");

function formatMoney(amount) {
  return "৳" + Number(amount).toLocaleString("en-BD");
}

function getOrderLink(product) {
  const unitText = product.unit ? ` (${product.unit})` : " (Fixed Price)";
  const msg = `Hello S.mart, I want to order: ${product.name} — ${formatMoney(product.price)}${unitText}.`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}

// Create full product details modal (image on one side, full details + Order Now on the other)
const detailModal = document.createElement("div");
detailModal.className = "detail-modal";
detailModal.setAttribute("aria-hidden", "true");
detailModal.innerHTML = `
  <div class="detail-backdrop" data-close="true"></div>
  <div class="detail-box" role="dialog" aria-modal="true" aria-labelledby="detail-title">
    <button type="button" class="detail-close" aria-label="Close details" data-close="true">✕</button>
    <div class="detail-layout">
      <div class="detail-image-wrap">
        <img id="detail-img" src="" alt="" onerror="this.onerror=null;this.src='assets/mega-card.webp'">
      </div>
      <div class="detail-side">
        <span class="tag" id="detail-tag"></span>
        <h2 id="detail-title"></h2>
        <div class="detail-price-box">
          <span class="price" id="detail-price"></span>
          <span class="fixed-badge" id="detail-unit"></span>
          <span class="free">FREE SHIPPING</span>
        </div>
        <p class="detail-desc" id="detail-desc"></p>
        <ul class="detail-specs">
          <li><strong>Pricing Type:</strong> Fixed Selling Price</li>
          <li><strong>Authenticity:</strong> <span id="detail-auth"></span></li>
          <li><strong>Store Policy:</strong> RCESC students under Class 8 · Closed Fri & Sat</li>
        </ul>
        <a id="detail-order-btn" class="product-order detail-order-cta" href="#" target="_blank" rel="noopener">Order Now ↗</a>
      </div>
    </div>
  </div>
`;
document.body.appendChild(detailModal);

const detailImg = document.getElementById("detail-img");
const detailTag = document.getElementById("detail-tag");
const detailTitle = document.getElementById("detail-title");
const detailPrice = document.getElementById("detail-price");
const detailUnit = document.getElementById("detail-unit");
const detailDesc = document.getElementById("detail-desc");
const detailAuth = document.getElementById("detail-auth");
const detailOrderBtn = document.getElementById("detail-order-btn");

function openDetailModal(product) {
  detailImg.src = `assets/${product.image}`;
  detailImg.alt = product.name;
  detailTag.textContent = product.category;
  detailTitle.textContent = product.name;
  detailPrice.textContent = formatMoney(product.price);
  detailUnit.textContent = product.unit || "Fixed Price";
  detailDesc.textContent = product.description;
  detailAuth.textContent = product.auth || "Authenticity details to be confirmed.";
  detailOrderBtn.href = getOrderLink(product);

  detailModal.classList.add("open");
  detailModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeDetailModal() {
  detailModal.classList.remove("open");
  detailModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

detailModal.addEventListener("click", (e) => {
  if (e.target.dataset.close === "true") {
    closeDetailModal();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && detailModal.classList.contains("open")) {
    closeDetailModal();
  }
});

function render() {
  const q = search.value.trim().toLowerCase();
  const shown = products.filter(
    (p) =>
      (active === "All" || p.category === active) &&
      (p.name + " " + p.category + " " + p.description).toLowerCase().includes(q)
  );

  count.textContent = shown.length + " ITEMS";

  if (!shown.length) {
    grid.innerHTML = "<p>No products found.</p>";
    return;
  }

  grid.innerHTML = shown
    .map(
      (p) => `
      <article class="product" data-id="${p.id}" tabindex="0" role="button" aria-label="Open details for ${p.name}">
        <div class="product-image">
          <img src="assets/${p.image}" alt="${p.name}" loading="lazy" onerror="this.onerror=null;this.src='assets/mega-card.webp'">
        </div>
        <div class="product-info">
          <span class="tag">${p.category}</span>
          <h3>${p.name}</h3>
          <p class="description">${p.description}</p>
          <div class="price-row">
            <div>
              <div class="price">${formatMoney(p.price)}</div>
              <div class="unit">${p.unit || "Fixed Price"}</div>
            </div>
            <span class="free">FREE SHIPPING</span>
          </div>
          <div class="auth">ⓘ ${p.auth}</div>
          <a class="product-order" href="${getOrderLink(p)}" target="_blank" rel="noopener">Order Now ↗</a>
        </div>
      </article>
    `
    )
    .join("");

  grid.querySelectorAll(".product").forEach((card) => {
    const product = shown.find((item) => item.id === card.dataset.id);
    if (!product) return;

    card.addEventListener("click", (e) => {
      if (e.target.closest(".product-order")) return;
      openDetailModal(product);
    });

    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openDetailModal(product);
      }
    });
  });
}

document.querySelectorAll(".filter").forEach((b) =>
  b.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach((x) => x.classList.remove("active"));
    b.classList.add("active");
    active = b.dataset.filter;
    render();
  })
);

search.addEventListener("input", render);
render();
