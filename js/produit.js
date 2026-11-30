"use strict";

const productId = new URLSearchParams(window.location.search).get("id");
const selectedProduct = produitsCatalogue.find((product) => product.id === productId);
const productTitle = document.getElementById("produit-title");
const productNotice = document.getElementById("produit-notice");

function createProductVisual(product, className) {
    if (!product.image) {
        const placeholder = document.createElement("div");
        placeholder.className = `${className} produit-placeholder`;
        placeholder.setAttribute("role", "img");
        placeholder.setAttribute("aria-label", `Visuel non disponible pour ${product.name}`);
        placeholder.textContent = "Visuel à venir";
        return placeholder;
    }
    const image = document.createElement("img");
    image.className = className;
    image.src = product.image;
    image.alt = product.alt;
    return image;
}

function renderProductPrice(product) {
    const price = document.getElementById("produit-price");
    if (product.oldPrice) {
        const oldPrice = document.createElement("del");
        oldPrice.textContent = `${product.oldPrice} €`;
        oldPrice.setAttribute("aria-label", `Ancien prix : ${product.oldPrice} €`);
        price.append(oldPrice, " ");
    }
    const currentPrice = document.createElement("span");
    currentPrice.textContent = `${product.price} €`;
    price.append(currentPrice);
    price.hidden = false;
}

function renderProductDetails(product) {
    const description = document.getElementById("produit-description");
    const paragraph = document.createElement("p");
    paragraph.textContent = product.description || product.alt;
    description.append(paragraph);
    description.hidden = false;

    const details = document.getElementById("produit-specifications");
    const specifications = {
        Collection: product.collection,
        Genre: product.genres.join(", "),
        Coupe: "Information à confirmer",
        ...product.specifications
    };
    Object.entries(specifications).forEach(([label, value]) => {
        const term = document.createElement("dt");
        term.textContent = label;
        const detail = document.createElement("dd");
        detail.textContent = value;
        details.append(term, detail);
    });
    document.getElementById("produit-details").hidden = false;
}

function initializeProductOptions(product) {
    const options = document.getElementById("produit-options");
    const sizes = document.getElementById("produit-size-options");
    const sizeError = document.getElementById("produit-size-error");
    const quantity = document.getElementById("produit-quantity");
    const quantityError = document.getElementById("produit-quantity-error");
    const button = options.querySelector("button");
    quantity.max = AfroCart.maxQuantity;
    product.variants.forEach(({ size }) => {
        const label = document.createElement("label");
        const input = document.createElement("input");
        const text = document.createElement("span");
        input.type = "radio";
        input.name = "produit-size";
        input.value = size;
        input.required = true;
        input.setAttribute("aria-describedby", sizeError.id);
        text.textContent = size;
        label.append(input, text);
        sizes.append(label);
    });

    function clearError(field, error) {
        field.removeAttribute("aria-invalid");
        error.hidden = true;
        options.querySelector(".cart-add-feedback")?.remove();
    }

    sizes.addEventListener("change", () => clearError(sizes.querySelector("input"), sizeError));
    quantity.addEventListener("input", () => clearError(quantity, quantityError));
    button.addEventListener("click", () => {
        const size = sizes.querySelector("input:checked");
        if (!size) {
            sizeError.textContent = "Choisissez une taille avant d’ajouter le produit.";
            sizeError.hidden = false;
            const first = sizes.querySelector("input");
            first.setAttribute("aria-invalid", "true");
            first.focus();
            AfroCart.announce(sizeError.textContent);
            return;
        }
        if (!quantity.validity.valid) {
            quantityError.textContent = `Indiquez une quantité entière de 1 à ${AfroCart.maxQuantity}.`;
            quantityError.hidden = false;
            quantity.setAttribute("aria-invalid", "true");
            quantity.focus();
            AfroCart.announce(quantityError.textContent);
            return;
        }
        AfroCart.add(product.id, size.value, quantity.valueAsNumber, button);
    });
    options.hidden = false;
}

function renderRelatedProducts(product) {
    const grid = document.getElementById("produit-related-grid");
    produitsCatalogue.filter((item) => item.id !== product.id).forEach((item) => {
        const card = document.createElement("article");
        const link = document.createElement("a");
        link.href = `produit.html?id=${encodeURIComponent(item.id)}`;
        link.className = "produit-related-link";
        const visual = createProductVisual(item, "produit-related-image");
        if (visual.tagName === "IMG") visual.loading = "lazy";
        const title = document.createElement("h3");
        title.textContent = item.name;
        link.append(visual, title);
        card.append(link);
        grid.append(card);
    });
    document.getElementById("produit-related").hidden = false;
}

if (selectedProduct) {
    productTitle.textContent = selectedProduct.name;
    document.getElementById("produit-breadcrumb-name").textContent = selectedProduct.name;
    document.title = `${selectedProduct.name} | Afro T-Shirt`;
    document.querySelector('meta[name="description"]').content =
        `${selectedProduct.name} — ${selectedProduct.price} €. Découvrez ce modèle de la boutique Afro T-Shirt.`;
    const gallery = document.getElementById("produit-gallery");
    gallery.append(createProductVisual(selectedProduct, "produit-main-image"));
    gallery.hidden = false;
    renderProductPrice(selectedProduct);
    renderProductDetails(selectedProduct);
    initializeProductOptions(selectedProduct);
    renderRelatedProducts(selectedProduct);
} else {
    const unavailable = productId === "monument-dkr";
    const stateTitle = unavailable ? "Produit indisponible" : "Produit introuvable";
    const stateMessage = unavailable
        ? "Ce produit n’est plus proposé dans le catalogue. Découvrez les autres modèles dans la boutique."
        : "Ce lien ne correspond à aucun produit du catalogue. Retrouvez les modèles disponibles dans la boutique.";
    productTitle.textContent = stateTitle;
    document.getElementById("produit-breadcrumb-name").textContent = stateTitle;
    document.title = `${stateTitle} | Afro T-Shirt`;
    document.querySelector('meta[name="description"]').content = stateMessage;
    productNotice.textContent = stateMessage;
    productNotice.hidden = false;
    document.querySelector(".produit-add").remove();
    document.querySelector(".produit-layout").classList.add("produit-layout-empty");
}
