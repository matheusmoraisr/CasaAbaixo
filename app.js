const whatsappNumber = window.whatsappNumber;
const products = window.products || [];

const productGrid = document.querySelector("#product-grid");
const sportsGrid = document.querySelector("#sports-grid");
const accessoryGrid = document.querySelector("#accessory-grid");
const comingSoonGrid = document.querySelector("#coming-soon-grid");
const searchInput = document.querySelector("#product-search");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartTotal = document.querySelector("#cart-total");
const checkoutButton = document.querySelector("#checkout-button");
const cart = new Map();

const formatCurrency = (value) =>
  value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

const getProductSizeText = (product, selectedSize) =>
  product.sizeOptions && selectedSize ? `Tamanho ${selectedSize}` : product.size;

const getCartKey = (productId, selectedSize) => `${productId}::${selectedSize || ""}`;

const createMedia = (product) => {
  const productUrl = `product.html?id=${encodeURIComponent(product.id)}`;

  if (product.images.length > 1) {
    return `
      <a class="product-media image-pair" href="${productUrl}" aria-label="Ver detalhes de ${product.name}">
        ${product.images
          .map((image) => `<img src="${image}" alt="${product.name}" loading="lazy" />`)
          .join("")}
      </a>
    `;
  }

  return `
    <a class="product-media" href="${productUrl}" aria-label="Ver detalhes de ${product.name}">
      <img src="${product.images[0]}" alt="${product.name}" loading="lazy" />
    </a>
  `;
};

const createSizeOptions = (product) => {
  if (!product.sizeOptions) {
    return "";
  }

  return `
    <label class="size-select">
      <span>Tamanho</span>
      <select data-size-select="${product.id}">
        ${product.sizeOptions.map((size) => `<option value="${size}">${size}</option>`).join("")}
      </select>
    </label>
  `;
};

const createProductCard = (product) => `
  <article class="product-card">
    ${createMedia(product)}
    <div class="product-info">
      <h3><a href="product.html?id=${encodeURIComponent(product.id)}">${product.name}</a></h3>
      <div class="product-details">
        ${product.description && !product.hideDescriptionOnCard ? `<p>${product.description}</p>` : ""}
        ${product.size && !product.hideSizeOnCard ? `<p>${product.size}</p>` : ""}
        ${product.availability ? `<p class="stock-label">${product.availability}</p>` : ""}
        ${product.stockLabel ? `<p class="stock-label">${product.stockLabel}</p>` : ""}
        ${createSizeOptions(product)}
      </div>
      <strong>${formatCurrency(product.price)}${product.priceNote ? ` ${product.priceNote}` : ""}</strong>
    </div>
    <div class="card-actions">
      <a class="button" href="product.html?id=${encodeURIComponent(product.id)}">Detalhes</a>
      <button class="button" type="button" data-add-to-cart="${product.id}">Adicionar</button>
    </div>
  </article>
`;

const getProductBrand = (product) => {
  const text = `${product.name} ${product.description} ${product.keywords}`.toLowerCase();
  const brands = [
    ["mertra", "Mertra"],
    ["chrome hearts", "Chrome Hearts"],
    ["5mc2", "5MC2"],
    ["lacoste", "Lacoste"],
    ["nike", "Nike"],
    ["purple", "Purple"],
    ["hellstar", "Hellstar"],
    ["sp5der", "SP5DER"],
    ["stussy", "Stussy"],
  ];
  const match = brands.find(([keyword]) => text.includes(keyword));
  return match ? match[1] : "Outras marcas";
};

const renderProductList = (grid, productList, emptyMessage, options = {}) => {
  if (!grid) {
    return;
  }

  if (!productList.length) {
    grid.innerHTML = `<p class="empty-results">${emptyMessage}</p>`;
    return;
  }

  if (options.groupByBrand) {
    const groups = productList.reduce((result, product) => {
      const brand = getProductBrand(product);
      if (!result.has(brand)) {
        result.set(brand, []);
      }
      result.get(brand).push(product);
      return result;
    }, new Map());

    grid.innerHTML = [...groups.entries()]
      .map(
        ([brand, brandProducts]) => `
          <div class="brand-heading">${brand}</div>
          ${brandProducts.map(createProductCard).join("")}
        `
      )
      .join("");
    return;
  }

  grid.innerHTML = productList.map(createProductCard).join("");
};

const renderProducts = () => {
  const query = searchInput.value.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    const searchableText = `${product.name} ${product.description} ${product.size} ${
      product.stockLabel || ""
    } ${product.keywords}`.toLowerCase();
    return searchableText.includes(query);
  });

  const stockProducts = filteredProducts.filter((product) => (product.category || "stock") === "stock");
  const sportsProducts = filteredProducts.filter((product) => product.category === "sport");
  const accessoryProducts = filteredProducts.filter((product) => product.category === "accessory");
  const comingSoonProducts = filteredProducts.filter((product) => product.category === "coming-soon");

  renderProductList(productGrid, stockProducts, "Nenhuma pe\u00e7a encontrada com essa busca.", { groupByBrand: true });
  renderProductList(sportsGrid, sportsProducts, "Nenhuma pe\u00e7a esportiva encontrada com essa busca.");
  renderProductList(accessoryGrid, accessoryProducts, "Nenhum acess\u00f3rio encontrado com essa busca.");
  renderProductList(comingSoonGrid, comingSoonProducts, "A caminho do Brasil.");
};

const getCartTotal = () =>
  [...cart.values()].reduce((total, item) => total + item.product.price * item.quantity, 0);

const renderCart = () => {
  const cartEntries = [...cart.entries()];
  const itemCount = cartEntries.reduce((total, [, item]) => total + item.quantity, 0);

  cartCount.textContent = itemCount;
  cartTotal.textContent = formatCurrency(getCartTotal());
  checkoutButton.disabled = !cartEntries.length;

  if (!cartEntries.length) {
    cartItems.innerHTML = '<p class="empty-cart">Adicione uma pe\u00e7a para montar a mensagem do pedido.</p>';
    return;
  }

  cartItems.innerHTML = cartEntries
    .map(
      ([cartKey, { product, quantity, selectedSize }]) => `
        <div class="cart-item">
          <div>
            <h3>${quantity}x ${product.name}</h3>
            <p>${[product.description, getProductSizeText(product, selectedSize)].filter(Boolean).join(" / ")} - ${formatCurrency(product.price)}</p>
          </div>
          <button class="remove-item" type="button" data-remove-from-cart="${cartKey}" aria-label="Remover ${product.name}">
            X
          </button>
        </div>
      `
    )
    .join("");
};

const addToCart = (productId, selectedSize = "") => {
  const product = products.find((item) => item.id === productId);

  if (!product) {
    return;
  }

  const cartKey = getCartKey(productId, selectedSize);
  const currentItem = cart.get(cartKey);
  cart.set(cartKey, {
    product,
    selectedSize,
    quantity: currentItem ? currentItem.quantity + 1 : 1,
  });
  renderCart();
};

const removeFromCart = (cartKey) => {
  const currentItem = cart.get(cartKey);

  if (!currentItem) {
    return;
  }

  if (currentItem.quantity === 1) {
    cart.delete(cartKey);
  } else {
    cart.set(cartKey, {
      product: currentItem.product,
      selectedSize: currentItem.selectedSize,
      quantity: currentItem.quantity - 1,
    });
  }

  renderCart();
};

const checkout = () => {
  const cartEntries = [...cart.values()];

  if (!cartEntries.length) {
    return;
  }

  const orderLines = cartEntries.map(({ product, quantity, selectedSize }) => {
    const productDetails = [product.description, getProductSizeText(product, selectedSize)].filter(Boolean).join(" / ");
    return `- ${quantity}x ${product.name} (${productDetails}) - ${formatCurrency(
      product.price * quantity
    )}`;
  });

  const message = [
    "Ol\u00e1, vim do site da UnderHouse e quero fechar este pedido:",
    ...orderLines,
    `Total: ${formatCurrency(getCartTotal())}`,
  ].join("\n");

  window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`, "_blank");
};

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));

    if (!target) {
      return;
    }

    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

const handleProductGridClick = (event) => {
  const button = event.target.closest("[data-add-to-cart]");

  if (!button) {
    return;
  }

  const card = button.closest(".product-card");
  const sizeSelect = card ? card.querySelector("[data-size-select]") : null;
  addToCart(button.dataset.addToCart, sizeSelect ? sizeSelect.value : "");
};

productGrid.addEventListener("click", handleProductGridClick);

if (sportsGrid) {
  sportsGrid.addEventListener("click", handleProductGridClick);
}

if (accessoryGrid) {
  accessoryGrid.addEventListener("click", handleProductGridClick);
}

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove-from-cart]");

  if (!button) {
    return;
  }

  removeFromCart(button.dataset.removeFromCart);
});

searchInput.addEventListener("input", renderProducts);
checkoutButton.addEventListener("click", checkout);

renderProducts();
renderCart();
