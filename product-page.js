const products = window.products || [];
const whatsappNumber = window.whatsappNumber;
const page = document.querySelector("#product-page");

const formatCurrency = (value) =>
  value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

const params = new URLSearchParams(window.location.search);
const product = products.find((item) => item.id === params.get("id"));

const getBackUrl = () => {
  if (!product) {
    return "index.html#estoque";
  }

  if (product.category === "accessory") {
    return "index.html#acessorios";
  }

  if (product.category === "coming-soon") {
    return "index.html#em-breve";
  }

  if (product.category === "sport") {
    return "index.html#esportivo";
  }

  return "index.html#estoque";
};

const getSelectedSize = () => {
  const select = document.querySelector("#product-size-select");
  return select ? select.value : product.sizeOptions ? product.sizeOptions[0] : "";
};

const getProductSizeText = () => {
  const selectedSize = getSelectedSize();
  return product.sizeOptions && selectedSize ? `Tamanho ${selectedSize}` : product.size;
};

const getWhatsappUrl = () => {
  const detailText = getProductSizeText();
  const message = `Ol\u00e1, vim do site da UnderHouse e quero saber mais sobre: ${product.name}${
    detailText ? ` (${detailText})` : ""
  }`;
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
};

const createSizeControl = () => {
  if (!product.sizeOptions) {
    return "";
  }

  return `
    <label class="detail-size-select" for="product-size-select">
      <span>Escolha o tamanho</span>
      <select id="product-size-select">
        ${product.sizeOptions.map((size) => `<option value="${size}">${size}</option>`).join("")}
      </select>
    </label>
  `;
};

const renderMissingProduct = () => {
  document.title = "Produto n\u00e3o encontrado - UnderHouse";
  page.innerHTML = `
    <section class="product-detail empty-detail">
      <div>
        <p class="eyebrow">Produto</p>
        <h1>Produto não encontrado</h1>
        <p>Volte ao estoque para escolher uma pe\u00e7a dispon\u00edvel.</p>
        <a class="button primary" href="index.html#estoque">Ver estoque</a>
      </div>
    </section>
  `;
};

const renderProduct = () => {
  document.title = `${product.name} - UnderHouse`;
  const galleryImages = product.detailImages || product.images;

  page.innerHTML = `
    <section class="product-detail" aria-labelledby="product-title">
      <div class="product-gallery ${galleryImages.length > 1 ? "product-gallery-multiple" : ""}">
        ${galleryImages
          .map((image) => `<img src="${image}" alt="${product.name}" loading="lazy" />`)
          .join("")}
      </div>

      <article class="product-detail-info">
        <a class="back-link" href="${getBackUrl()}">Voltar</a>
        <p class="eyebrow">Pe\u00e7a selecionada</p>
        <h1 id="product-title">${product.name}</h1>
        ${product.description ? `<p class="product-description">${product.description}</p>` : ""}
        ${createSizeControl()}

        <dl class="product-specs">
          ${
            product.sizeOptions || !product.size
              ? ""
              : `<div>
                  <dt>Tamanho</dt>
                  <dd>${product.size}</dd>
                </div>`
          }
          <div>
            <dt>Valor</dt>
            <dd>${formatCurrency(product.price)}${product.priceNote ? ` ${product.priceNote}` : ""}</dd>
          </div>
          ${
            product.oldPrice
              ? `<div><dt>Antes</dt><dd class="old-price">${formatCurrency(product.oldPrice)}</dd></div>`
              : ""
          }
          ${
            product.availability
              ? `<div><dt>Status</dt><dd>${product.availability}</dd></div>`
              : ""
          }
          ${
            product.stockLabel
              ? `<div><dt>Estoque</dt><dd>${product.stockLabel}</dd></div>`
              : ""
          }
        </dl>

        <a class="button primary product-whatsapp" id="product-whatsapp" href="${getWhatsappUrl()}" target="_blank" rel="noopener noreferrer">
          Chamar no WhatsApp
        </a>
      </article>
    </section>
  `;

  const sizeSelect = document.querySelector("#product-size-select");
  const whatsappLink = document.querySelector("#product-whatsapp");

  if (sizeSelect && whatsappLink) {
    sizeSelect.addEventListener("change", () => {
      whatsappLink.href = getWhatsappUrl();
    });
  }
};

if (product) {
  renderProduct();
} else {
  renderMissingProduct();
}
