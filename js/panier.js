"use strict";

window.AfroCart = (() => {
    const key = "afro-tshirt.panier.v1";
    const migrationKey = `${key}.avis-migration-a-lire`;
    const cartPage = document.getElementById("panier-steps");
    const productPage = document.querySelector(".produit-main");
    const maxQuantity = 99;
    let persistent = true;
    let memory = [];
    let migrationPending = false;
    try { sessionStorage.removeItem(`${key}.migration-tailles`); }
    catch { /* Le panier fonctionne également sans stockage de session. */ }
    const findVariantProduct = (id, size) => produitsCatalogue.find((product) =>
        product.id === id && product.variants.some((variant) => variant.size === size)
    );
    const variantKey = (id, size) => JSON.stringify([id, size]);
    const money = (cents) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(cents / 100);

    function sanitize(value) {
        if (!Array.isArray(value)) return [];
        const result = new Map();
        value.forEach((item) => {
            const product = item && findVariantProduct(item.id, item.size);
            if (!product || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > maxQuantity) return;
            result.set(variantKey(item.id, item.size), {
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                size: item.size,
                quantity: item.quantity
            });
        });
        return [...result.values()];
    }

    function read() {
        if (!persistent) return memory.map((item) => ({ ...item }));
        try {
            const raw = localStorage.getItem(key);
            let parsed;
            try { parsed = raw === null ? [] : JSON.parse(raw); }
            catch { parsed = null; }
            memory = sanitize(parsed);
            if (raw !== null && JSON.stringify(parsed) !== JSON.stringify(memory)) {
                localStorage.setItem(key, JSON.stringify(memory));
                if (Array.isArray(parsed) && parsed.some((item) => item && !Object.hasOwn(item, "size") &&
                    Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= maxQuantity &&
                    produitsCatalogue.some((product) => product.id === item.id))) {
                    try { sessionStorage.setItem(migrationKey, "true"); }
                    catch { migrationPending = true; }
                }
            }
        } catch {
            persistent = false;
        }
        return memory.map((item) => ({ ...item }));
    }

    function summary() {
        const items = read().map((item) => {
            const product = produitsCatalogue.find((entry) => entry.id === item.id);
            const unitCents = Math.round(product.price * 100);
            return { ...item, product, unitCents, lineCents: unitCents * item.quantity };
        });
        return { items, count: items.reduce((sum, item) => sum + item.quantity, 0),
            totalCents: items.reduce((sum, item) => sum + item.lineCents, 0) };
    }

    function announce(message) {
        document.getElementById("cart-status").replaceChildren(message);
    }

    function updateHeaders() {
        const count = summary().count;
        document.querySelectorAll(".cart-link").forEach((link) => {
            link.setAttribute("aria-label", `Voir le panier, ${count} article${count > 1 ? "s" : ""}`);
            link.querySelector(".cart-count").textContent = count;
        });
        if (storageNote) storageNote.hidden = persistent;
        showMigrationNotice();
    }

    function showMigrationNotice() {
        if (!cartPage) return;
        let pending = migrationPending;
        try {
            if (sessionStorage.getItem(migrationKey) === "true") {
                sessionStorage.removeItem(migrationKey);
                pending = true;
            }
        } catch { /* La migration locale peut encore être signalée sur cette page. */ }
        migrationPending = false;
        if (!pending || document.getElementById("cart-migration-note")) return;

        const notice = document.createElement("p");
        notice.id = "cart-migration-note";
        notice.className = "panier-help";
        notice.setAttribute("role", "status");
        notice.textContent = "Des articles sans taille ont été retirés du panier. Pour les ajouter de nouveau, choisissez leur taille sur la fiche produit.";
        cartPage.before(notice);
    }

    function save(items, message) {
        memory = sanitize(items);
        if (persistent) {
            try { localStorage.setItem(key, JSON.stringify(memory)); }
            catch { persistent = false; }
        }
        updateHeaders();
        document.dispatchEvent(new CustomEvent("afro:cart-change"));
        if (message) announce(message);
    }

    function showAddFeedback(button, message, success) {
        announce(message);
        if (!button) return;
        const feedback = document.createElement("div");
        feedback.className = "cart-add-feedback";
        feedback.append(message);
        if (success) {
            const link = document.createElement("a");
            link.href = "panier.html";
            link.textContent = "Voir mon panier";
            feedback.append(link);
            document.querySelectorAll(".cart-count").forEach((badge) => {
                badge.classList.remove("cart-count-added");
                void badge.offsetWidth; // Relance l’animation lors d’ajouts successifs.
                badge.classList.add("cart-count-added");
            });
        }
        document.querySelector(".cart-add-feedback")?.remove();
        button.after(feedback);
    }

    function add(id, size, quantity = 1, button) {
        if (!findVariantProduct(id, size) || !Number.isInteger(quantity) || quantity < 1 || quantity > maxQuantity) return;
        const items = read();
        const item = items.find((entry) => entry.id === id && entry.size === size);
        if ((item?.quantity ?? 0) + quantity > maxQuantity) {
            showAddFeedback(button, "Le panier est limité à 99 exemplaires par modèle et par taille.", false);
            return;
        }
        if (item) item.quantity += quantity;
        else items.push({ id, size, quantity });
        save(items);
        showAddFeedback(button, "Produit ajouté au panier", true);
    }

    function setQuantity(id, size, quantity) {
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > maxQuantity) return false;
        const items = read();
        const item = items.find((entry) => entry.id === id && entry.size === size);
        if (!item) return false;
        item.quantity = quantity;
        save(items, "Quantité mise à jour.");
        return true;
    }

    function remove(id, size) {
        save(read().filter((item) => item.id !== id || item.size !== size), "Article supprimé du panier.");
    }

    const status = document.createElement("p");
    status.id = "cart-status";
    status.className = "boutique-sr-only";
    status.setAttribute("role", "status");
    status.setAttribute("aria-atomic", "true");
    document.body.append(status);
    const storageNote = cartPage || productPage ? document.createElement("p") : null;
    if (storageNote) {
        storageNote.id = "cart-storage-note";
        storageNote.className = "cart-storage-note";
        storageNote.setAttribute("role", "status");
        storageNote.textContent = "Votre panier est temporaire. Son contenu peut être perdu si vous quittez cette page.";
        storageNote.hidden = true;
        document.querySelector("main").prepend(storageNote);
    }
    if (cartPage) {
        window.addEventListener("pageshow", (event) => {
            if (event.persisted) document.getElementById("cart-migration-note")?.remove();
        });
    }
    document.querySelectorAll(".cart-link").forEach((link) => {
        const badge = document.createElement("span");
        badge.className = "cart-count";
        badge.setAttribute("aria-hidden", "true");
        link.append(badge);
    });
    updateHeaders();
    window.addEventListener("storage", (event) => {
        if (event.key === key || event.key === null) {
            updateHeaders();
            document.dispatchEvent(new CustomEvent("afro:cart-change"));
            announce("Panier actualisé depuis un autre onglet.");
        }
    });
    return { add, setQuantity, remove, summary, money, maxQuantity,
        clear: () => save([], "Panier vidé."), announce };
})();
