"use strict";

const cartItems = document.getElementById("panier-items");
const checkout = document.getElementById("panier-checkout");
const receipt = document.getElementById("panier-receipt");
const delivery = document.getElementById("panier-delivery");
const deliveryForm = document.getElementById("panier-delivery-form");
const deliveryFields = [...deliveryForm.querySelectorAll("input")];
const deliverySummary = document.getElementById("panier-preview-delivery");
const steps = [
    document.getElementById("panier-cart"),
    delivery,
    checkout,
    receipt
];
const progress = document.getElementById("panier-steps");
let currentStep = 0;
let previewSignature = null;

function showStep(step, focusTarget) {
    currentStep = step;
    steps.forEach((panel, index) => {
        panel.hidden = index !== step;
        const marker = progress.children[index];
        if (index === step) marker.setAttribute("aria-current", "step");
        else marker.removeAttribute("aria-current");
    });
    focusTarget?.focus();
}

function cartSignature(summary) {
    return JSON.stringify(summary.items.map(({ id, size, quantity }) => ({ id, size, quantity })));
}

function renderCart() {
    const summary = AfroCart.summary();
    const cards = summary.items.map((item) => {
        const card = document.createElement("article");
        card.className = "panier-item";
        const image = document.createElement("img");
        image.src = item.product.image;
        image.alt = item.product.alt;
        const information = document.createElement("div");
        const title = document.createElement("h2");
        const link = document.createElement("a");
        link.href = `produit.html?id=${encodeURIComponent(item.id)}`;
        link.textContent = item.product.name;
        title.append(link);
        const price = document.createElement("p");
        price.textContent = `Prix unitaire : ${AfroCart.money(item.unitCents)}`;
        const size = document.createElement("p");
        size.textContent = `Taille : ${item.size}`;
        const label = document.createElement("label");
        const id = `quantity-${item.id}-${item.size}`;
        label.htmlFor = id;
        label.textContent = `Quantité — ${item.product.name}, taille ${item.size}`;
        const quantity = document.createElement("input");
        quantity.type = "number";
        quantity.id = id;
        quantity.min = "1";
        quantity.max = String(AfroCart.maxQuantity);
        quantity.step = "1";
        quantity.value = item.quantity;
        quantity.inputMode = "numeric";
        quantity.setAttribute("aria-describedby", `${id}-error`);
        const error = document.createElement("p");
        error.id = `${id}-error`;
        error.className = "contact-error";
        error.hidden = true;
        quantity.addEventListener("change", () => {
            if (!AfroCart.setQuantity(item.id, item.size, quantity.valueAsNumber)) {
                quantity.setAttribute("aria-invalid", "true");
                error.hidden = false;
                error.textContent = "Indiquez une quantité entière comprise entre 1 et 99.";
                AfroCart.announce(error.textContent);
                return;
            }
            document.getElementById(id)?.focus();
        });
        const lineTotal = document.createElement("p");
        lineTotal.textContent = `Total de la ligne : ${AfroCart.money(item.lineCents)}`;
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "panier-link-button";
        remove.textContent = "Supprimer";
        remove.setAttribute("aria-label", `Supprimer : ${item.product.name}, taille ${item.size}`);
        remove.addEventListener("click", () => {
            AfroCart.remove(item.id, item.size);
            (cartItems.querySelector("input") || document.querySelector(".panier-back")).focus();
        });
        information.append(title, price, size, label, quantity, error, lineTotal, remove);
        card.append(image, information);
        return card;
    });
    cartItems.replaceChildren(...cards);
    document.getElementById("panier-empty").hidden = summary.count !== 0;
    document.getElementById("panier-count").textContent = summary.count;
    document.getElementById("panier-total").textContent = AfroCart.money(summary.totalCents);
    document.getElementById("panier-start").disabled = summary.count === 0;
    document.getElementById("panier-clear").disabled = summary.count === 0;
}

function fillSummary(target, summary) {
    target.replaceChildren(...summary.items.map((item) => {
        const line = document.createElement("li");
        line.textContent = `${item.product.name} (taille ${item.size}) × ${item.quantity} : ${AfroCart.money(item.lineCents)}`;
        return line;
    }));
}

function updateDeliveryError(field) {
    const missing = field.required && !field.value.trim();
    field.setCustomValidity(missing ? "Renseignez ce champ." : "");
    const error = document.getElementById(field.getAttribute("aria-describedby"));
    error.textContent = missing ? "Renseignez ce champ."
        : field.validity.typeMismatch ? "Saisissez une adresse email valide." : "";
    error.hidden = field.validity.valid;
    if (error.hidden) field.removeAttribute("aria-invalid");
    else field.setAttribute("aria-invalid", "true");
}

function resetDelivery() {
    deliveryForm.reset();
    deliveryFields.forEach((field) => {
        field.setCustomValidity("");
        field.removeAttribute("aria-invalid");
        const error = document.getElementById(field.getAttribute("aria-describedby"));
        error.textContent = "";
        error.hidden = true;
    });
    deliverySummary.replaceChildren();
}

function fillDeliverySummary() {
    deliverySummary.replaceChildren();
    deliveryFields.forEach((field) => {
        const value = field.value.trim();
        if (!value) return;
        const label = document.createElement("dt");
        label.textContent = field.labels[0].textContent.replace(/ (\*|\(facultatif\))$/, "");
        const detail = document.createElement("dd");
        detail.textContent = value;
        deliverySummary.append(label, detail);
    });
}

document.addEventListener("afro:cart-change", () => {
    const wasInSimulation = currentStep === 1 || currentStep === 2;
    previewSignature = null;
    deliverySummary.replaceChildren();
    renderCart();
    const start = document.getElementById("panier-start");
    if (currentStep === 3 && start.disabled) return;
    showStep(0, wasInSimulation ? (start.disabled ? document.querySelector(".panier-back") : start) : null);
    if (wasInSimulation) AfroCart.announce("Le panier a changé. Vérifiez à nouveau la simulation.");
});
document.getElementById("panier-clear").addEventListener("click", () => {
    AfroCart.clear();
    resetDelivery();
    document.querySelector(".panier-back").focus();
});
document.getElementById("panier-start").addEventListener("click", () => {
    const invalid = cartItems.querySelector('[aria-invalid="true"]');
    if (invalid) { invalid.focus(); return; }
    if (!AfroCart.summary().count) { renderCart(); return; }
    showStep(1, document.getElementById("panier-delivery-title"));
});
document.getElementById("panier-back-cart").addEventListener("click", () => {
    showStep(0, document.getElementById("panier-start"));
});
deliveryFields.forEach((field) => {
    field.addEventListener("input", () => {
        if (field.hasAttribute("aria-invalid")) updateDeliveryError(field);
    });
});
deliveryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (currentStep !== 1) return;
    deliveryFields.forEach(updateDeliveryError);
    if (!deliveryForm.checkValidity()) {
        deliveryForm.querySelector(":invalid").focus();
        AfroCart.announce("Vérifiez les champs de livraison signalés.");
        return;
    }
    const summary = AfroCart.summary();
    if (!summary.count) {
        renderCart();
        showStep(0, document.querySelector(".panier-back"));
        return;
    }
    fillSummary(document.getElementById("panier-preview"), summary);
    document.getElementById("panier-preview-total").textContent = AfroCart.money(summary.totalCents);
    fillDeliverySummary();
    previewSignature = cartSignature(summary);
    showStep(2, document.getElementById("panier-checkout-title"));
});
document.getElementById("panier-cancel").addEventListener("click", () => {
    previewSignature = null;
    deliverySummary.replaceChildren();
    showStep(1, document.getElementById("panier-delivery-title"));
});
document.getElementById("panier-confirm").addEventListener("click", () => {
    if (currentStep !== 2) return;
    const summary = AfroCart.summary();
    if (!summary.count || cartSignature(summary) !== previewSignature) {
        renderCart();
        previewSignature = null;
        deliverySummary.replaceChildren();
        showStep(0, document.querySelector(".panier-back"));
        AfroCart.announce("Le panier a changé. Vérifiez à nouveau la simulation.");
        return;
    }
    fillSummary(document.getElementById("panier-receipt-items"), summary);
    document.getElementById("panier-receipt-total").textContent = AfroCart.money(summary.totalCents);
    resetDelivery();
    currentStep = 3;
    AfroCart.clear();
    showStep(3, document.getElementById("panier-receipt-title"));
    AfroCart.announce("Simulation terminée. Aucune commande réelle, aucun paiement et aucun email.");
});
window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    resetDelivery();
    previewSignature = null;
    renderCart();
    showStep(0);
});
resetDelivery();
renderCart();
progress.hidden = false;
