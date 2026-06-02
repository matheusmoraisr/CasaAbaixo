const whatsappNumber = "5521983528040";

const products = [
  {
    id: "af1-chrome-hearts",
    name: "AF1 x Nocta X Chrome Hearts",
    details: ["Tamanho 41"],
    price: 500,
    images: ["Products/AF1 CHROME HEARTS.jpeg"],
    keywords: "tenis sneaker nike nocta chrome hearts tamanho 41",
  },
  {
    id: "colete-mertra",
    name: "Colete Mertra",
    details: ["Dupla face", "Tamanho M"],
    price: 300,
    images: ["Products/WhatsApp Image 2026-06-02 at 01.12.42.jpeg"],
    keywords: "colete mertra dupla face tamanho m",
  },
  {
    id: "camiseta-chrome-hearts",
    name: "Camiseta Chrome Hearts",
    details: ["Tamanho M", "De: R$ 200,00"],
    price: 120,
    images: ["Products/Chrome herts blu.jpeg"],
    keywords: "camiseta camisa chrome hearts azul tamanho m",
  },
  {
    id: "conjunto-5mc2",
    name: "Conjunto 5mc2",
    details: ["Cal\u00e7a e casaco moletom", "Tamanho XL"],
    price: 350,
    images: ["Products/WhatsApp Image 2026-06-02 at 01.12.41.jpeg", "Products/Purple moletom.jpeg"],
    keywords: "conjunto 5mc2 calca casaco moletom purple tamanho xl",
  },
  {
    id: "camiseta-hellstar",
    name: "Camiseta Hellstar",
    details: ["Tamanho G"],
    price: 180,
    images: ["Products/Hellstar shirt.jpeg"],
    keywords: "camiseta camisa hellstar tamanho g",
  },
  {
    id: "camiseta-sp5der",
    name: "Camiseta Sp5der",
    details: ["Batch Akdinji", "Tamanho M - Nova"],
    price: 140,
    images: ["Products/SP5DER SHIRT.jpeg"],
    keywords: "camiseta camisa sp5der spider batch akdinji tamanho m nova",
  },
];

const productGrid = document.querySelector("#product-grid");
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

const createMedia = (product) => {
  if (product.images.length > 1) {
    return `
      <div class="image-pair">
        ${product.images
          .map((image) => `<img src="${image}" alt="${product.name}" loading="lazy" />`)
          .join("")}
      </div>
    `;
  }

  return `
    <div class="product-media">
      <img src="${product.images[0]}" alt="${product.name}" loading="lazy" />
    </div>
  `;
};

const renderProducts = () => {
  const query = searchInput.value.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    const searchableText = `${product.name} ${product.details.join(" ")} ${product.keywords}`.toLowerCase();
    return searchableText.includes(query);
  });

  if (!filteredProducts.length) {
    productGrid.innerHTML = '<p class="empty-results">Nenhuma pe\u00e7a encontrada com essa busca.</p>';
    return;
  }

  productGrid.innerHTML = filteredProducts
    .map(
      (product) => `
        <article class="product-card">
          ${createMedia(product)}
          <div class="product-info">
            <h3>${product.name}</h3>
            ${product.details
              .map((detail) => {
                const oldPriceClass = detail.startsWith("De:") ? ' class="old-price"' : "";
                return `<p${oldPriceClass}>${detail}</p>`;
              })
              .join("")}
            <strong>${formatCurrency(product.price)}</strong>
          </div>
          <button class="button" type="button" data-add-to-cart="${product.id}">
            Adicionar
          </button>
        </article>
      `
    )
    .join("");
};

const getCartTotal = () =>
  [...cart.values()].reduce((total, item) => total + item.product.price * item.quantity, 0);

const renderCart = () => {
  const cartEntries = [...cart.values()];
  const itemCount = cartEntries.reduce((total, item) => total + item.quantity, 0);

  cartCount.textContent = itemCount;
  cartTotal.textContent = formatCurrency(getCartTotal());
  checkoutButton.disabled = !cartEntries.length;

  if (!cartEntries.length) {
    cartItems.innerHTML = '<p class="empty-cart">Adicione uma pe\u00e7a para montar a mensagem do pedido.</p>';
    return;
  }

  cartItems.innerHTML = cartEntries
    .map(
      ({ product, quantity }) => `
        <div class="cart-item">
          <div>
            <h3>${quantity}x ${product.name}</h3>
            <p>${product.details.join(" / ")} - ${formatCurrency(product.price)}</p>
          </div>
          <button class="remove-item" type="button" data-remove-from-cart="${product.id}" aria-label="Remover ${product.name}">
            X
          </button>
        </div>
      `
    )
    .join("");
};

const addToCart = (productId) => {
  const product = products.find((item) => item.id === productId);

  if (!product) {
    return;
  }

  const currentItem = cart.get(productId);
  cart.set(productId, {
    product,
    quantity: currentItem ? currentItem.quantity + 1 : 1,
  });
  renderCart();
};

const removeFromCart = (productId) => {
  const currentItem = cart.get(productId);

  if (!currentItem) {
    return;
  }

  if (currentItem.quantity === 1) {
    cart.delete(productId);
  } else {
    cart.set(productId, {
      product: currentItem.product,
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

  const orderLines = cartEntries.map(({ product, quantity }) => {
    return `- ${quantity}x ${product.name} (${product.details.join(" / ")}) - ${formatCurrency(
      product.price * quantity
    )}`;
  });

  const message = [
    "Ola, vim do site da UnderHouse e quero fechar este pedido:",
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

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add-to-cart]");

  if (!button) {
    return;
  }

  addToCart(button.dataset.addToCart);
});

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
