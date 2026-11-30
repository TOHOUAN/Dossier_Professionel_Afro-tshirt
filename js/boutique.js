"use strict";

const collectionFilters = document.getElementById("boutique-collections");
const genreFilters = document.getElementById("boutique-genres");
const sortSelect = document.getElementById("boutique-sort");
const resetFilters = document.getElementById("boutique-reset");
const collections = [...new Set(produitsCatalogue.map((product) => product.collection).filter(Boolean))];
const genres = new Set(produitsCatalogue.flatMap((product) => product.genres));

function appendCheckbox(group, value) {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = value;
    label.append(input, ` ${value}`);
    group.querySelector(".boutique-filter-options").append(label);
}

collections.forEach((collection) => appendCheckbox(collectionFilters, collection));
genreFilters.querySelectorAll("input").forEach((input) => {
    const available = genres.has(input.value);
    input.disabled = !available;
    input.closest("label").hidden = !available;
});

function selectedValues(group) {
    return [...group.querySelectorAll("input:checked:not(:disabled)")].map((input) => input.value);
}

function sortBoutiqueProducts(products, order) {
    if (order === "ascending") {
        products.sort((a, b) => a.price - b.price);
    } else if (order === "descending") {
        products.sort((a, b) => b.price - a.price);
    }
    return products;
}

function renderBoutiqueProducts() {
    const activeCollections = selectedValues(collectionFilters);
    const activeGenres = selectedValues(genreFilters);
    const order = sortSelect.value;
    const products = produitsCatalogue.filter((product) =>
        (!activeCollections.length || activeCollections.includes(product.collection)) &&
        (!activeGenres.length || product.genres.some((genre) => activeGenres.includes(genre)))
    );
    resetFilters.disabled = !activeCollections.length && !activeGenres.length;
    const grid = document.getElementById("boutique-products");
    const formatPrice = (price) => `${price} €`;
    const cards = sortBoutiqueProducts(products, order).map((product) => {
        const card = document.createElement("article");
        card.className = "boutique-card";
        const productUrl = `produit.html?id=${encodeURIComponent(product.id)}`;
        const imageLink = document.createElement("a");
        imageLink.href = productUrl;
        imageLink.className = "boutique-product-link";
        imageLink.setAttribute("aria-label", `Voir la fiche : ${product.name}`);
        if (product.image) {
            const image = document.createElement("img");
            image.className = "boutique-product-image";
            image.src = product.image;
            image.alt = product.alt;
            image.loading = "lazy";
            imageLink.append(image);
        } else {
            const placeholder = document.createElement("div");
            placeholder.className = "boutique-product-image boutique-placeholder";
            placeholder.textContent = "Visuel à venir";
            imageLink.append(placeholder);
        }
        const title = document.createElement("h2");
        const nameLink = document.createElement("a");
        nameLink.href = productUrl;
        nameLink.textContent = product.name;
        title.append(nameLink);
        const price = document.createElement("p");
        price.className = "boutique-price";
        if (product.oldPrice) {
            const oldPrice = document.createElement("del");
            oldPrice.textContent = formatPrice(product.oldPrice);
            oldPrice.setAttribute("aria-label", `Ancien prix : ${formatPrice(product.oldPrice)}`);
            price.append(oldPrice, " ");
        }
        const currentPrice = document.createElement("span");
        currentPrice.textContent = formatPrice(product.price);
        price.append(currentPrice);
        const link = document.createElement("a");
        link.href = productUrl;
        link.className = "boutique-add";
        link.textContent = "Voir le produit";
        link.setAttribute("aria-label", `Voir le produit : ${product.name}`);
        card.append(imageLink, title, price, link);
        return card;
    });
    grid.replaceChildren(...cards);
    document.getElementById("boutique-status").textContent = products.length
        ? `${products.length} produit${products.length > 1 ? "s" : ""}`
        : "0 produit. Aucun produit ne correspond aux filtres.";
}

renderBoutiqueProducts();
sortSelect.addEventListener("change", renderBoutiqueProducts);
collectionFilters.addEventListener("change", renderBoutiqueProducts);
genreFilters.addEventListener("change", renderBoutiqueProducts);
resetFilters.addEventListener("click", () => {
    const firstFilter = document.querySelector(".boutique-filter-options input:checked:not(:disabled)");
    document.querySelectorAll(".boutique-filter-options input:checked").forEach((input) => {
        input.checked = false;
    });
    renderBoutiqueProducts();
    firstFilter?.focus();
});
