"use strict";

async function runCartTests() {
    const output = document.getElementById("results");
    const frames = document.querySelectorAll("iframe");
    const frame = frames[0];
    const key = "afro-tshirt.panier.v1";
    const original = localStorage.getItem(key);
    const migrationKey = `${key}.avis-migration-a-lire`;
    const originalMigration = sessionStorage.getItem(migrationKey);
    const results = [];
    const pause = () => new Promise((resolve) => setTimeout(resolve, 100));
    const load = (page, width = 1440, target = frame) => new Promise((resolve) => {
        target.style.width = `${width}px`;
        target.onload = () => setTimeout(resolve, 100);
        target.src = `../${page}${page.includes("?") ? "&" : "?"}cartCase=${++loadIndex}`;
    });
    const check = (name, passed, details = {}) => {
        results.push({ name, passed: Boolean(passed), ...details });
    };
    let loadIndex = 0;
    const seed = (items) => localStorage.setItem(key, JSON.stringify(items));
    try {
        localStorage.removeItem(key);
        sessionStorage.removeItem(migrationKey);
        await load("panier.html");
        let w = frame.contentWindow, d = frame.contentDocument;
        check("Panier vide", !d.getElementById("panier-empty").hidden && d.getElementById("panier-start").disabled);
        await load("boutique.html");
        w = frame.contentWindow; d = frame.contentDocument;
        const cards = [...d.querySelectorAll(".boutique-card")];
        check("Catalogue sans taille et trois liens cohérents par carte", !d.querySelector("#boutique-sizes, .boutique-card input, .boutique-card select") && cards.length === 4 && cards.every((card) => {
            const links = [...card.querySelectorAll("a")];
            return links.length === 3 && links.every((link) => link.href === links[0].href) && links[2].textContent === "Voir le produit";
        }));
        await load("produit.html?id=elephants");
        d = frame.contentDocument; w = frame.contentWindow;
        const sizes = [...d.querySelectorAll('input[name="produit-size"]')];
        const addButton = d.querySelector(".produit-add");
        const productQuantity = d.getElementById("produit-quantity");
        check("Six tailles et aucune présélection", sizes.map((option) => option.value).join() === "XS,S,M,L,XL,XXL" && sizes.every((option) => !option.checked));
        addButton.click();
        check("Ajout fiche sans taille refusé", w.AfroCart.summary().count === 0 && d.activeElement === sizes[0] && !d.getElementById("produit-size-error").hidden);
        sizes[2].click();
        productQuantity.value = "0";
        addButton.click();
        check("Ajout avec quantité invalide refusé", w.AfroCart.summary().count === 0 && d.activeElement === productQuantity);
        productQuantity.value = "2";
        addButton.click();
        check("Ajout de deux unités depuis la fiche", w.AfroCart.summary().count === 2 && w.AfroCart.summary().totalCents === 9000);
        check("Stockage des données catalogue et de la variante", JSON.parse(localStorage.getItem(key)).every((item) => Object.keys(item).sort().join() === "id,image,name,price,quantity,size" && item.price === 45 && item.size === "M"));
        await load("produit.html?id=leopards");
        frame.contentWindow.AfroCart.add("leopards", "M");
        await load("produit.html?id=ya-foye");
        d = frame.contentDocument; w = frame.contentWindow;
        d.querySelector('input[value="M"]').click();
        d.querySelector(".produit-add").click();
        check("Ajout fiche et persistance après navigation", w.AfroCart.summary().count === 4 && w.AfroCart.summary().totalCents === 18000);
        await load("panier.html");
        d = frame.contentDocument; w = frame.contentWindow;
        check("Persistance après rechargement", w.AfroCart.summary().count === 4);
        let quantity = d.getElementById("quantity-elephants-M");
        quantity.value = "3"; quantity.dispatchEvent(new w.Event("change"));
        check("Quantité et recalcul", w.AfroCart.summary().totalCents === 22500 && d.activeElement.id === "quantity-elephants-M");
        for (const value of ["", "0", "-1", "1.5", "100"]) {
            quantity = d.getElementById("quantity-elephants-M");
            quantity.value = value; quantity.dispatchEvent(new w.Event("change"));
            check(`Quantité invalide refusée : ${value || "vide"}`, quantity.getAttribute("aria-invalid") === "true" && w.AfroCart.summary().items[0].quantity === 3);
        }
        d.getElementById("panier-start").click();
        check("Erreur de quantité bloque la simulation", d.getElementById("panier-delivery").hidden);
        quantity.value = "3"; quantity.dispatchEvent(new w.Event("change"));
        d.querySelector('.panier-item button[aria-label*="Léopards"]').click();
        check("Suppression d’un article", w.AfroCart.summary().count === 4 && w.AfroCart.summary().totalCents === 18000);
        d.getElementById("panier-start").click();
        const deliveryForm = d.getElementById("panier-delivery-form");
        const fields = [...deliveryForm.querySelectorAll("input")];
        const email = deliveryForm.querySelector("[type=email]");
        check("Étape livraison et focus", !d.getElementById("panier-delivery").hidden && d.activeElement.id === "panier-delivery-title");
        deliveryForm.requestSubmit();
        check("Champs obligatoires annoncés et focus", fields.filter((field) => field.required).every((field) => field.getAttribute("aria-invalid") === "true") && d.activeElement === fields[0]);
        fields.filter((field) => field.required).forEach((field) => { field.value = "Exemple fictif"; });
        deliveryForm.requestSubmit();
        check("Email invalide bloqué", email.getAttribute("aria-invalid") === "true" && d.activeElement === email);
        email.value = "recette@example.invalid";
        d.getElementById("panier-back-cart").click();
        d.getElementById("panier-start").click();
        check("Retour panier conserve les valeurs", fields[0].value === "Exemple fictif");
        deliveryForm.requestSubmit();
        check("Prévisualisation fictive et focus", !d.getElementById("panier-checkout").hidden && d.activeElement.id === "panier-checkout-title" && d.querySelectorAll("#panier-preview-delivery dd").length === 7);
        d.getElementById("panier-cancel").click();
        check("Retour livraison sans perte", !d.getElementById("panier-delivery").hidden && email.validity.valid && w.AfroCart.summary().count === 4);
        deliveryForm.requestSubmit();
        w.AfroCart.add("lions", "M");
        check("Modification invalide la simulation", d.getElementById("panier-checkout").hidden && d.activeElement.id === "panier-start");
        d.getElementById("panier-start").click();
        deliveryForm.requestSubmit();
        const totalBefore = w.AfroCart.summary().totalCents;
        d.getElementById("panier-confirm").click();
        check("Confirmation fictive et vidage", w.AfroCart.summary().count === 0 && !d.getElementById("panier-receipt").hidden && d.getElementById("panier-receipt-total").textContent === w.AfroCart.money(totalBefore) && [...d.querySelectorAll("#panier-receipt-items li")].every((line) => line.textContent.includes("taille M")));
        check("Effacement des valeurs et du récapitulatif de livraison", fields.every((field) => field.value === "") && !d.getElementById("panier-preview-delivery").textContent && !w.sessionStorage.length && [...Object.values(w.localStorage)].every((value) => !value.includes("example.invalid")));
        d.getElementById("panier-confirm").click();
        check("Pas de seconde commande", w.AfroCart.summary().count === 0 && d.getElementById("panier-start").disabled);
        await load("panier.html");
        check("Récapitulatif non stocké après rechargement", frame.contentDocument.getElementById("panier-receipt").hidden);
        await load("boutique.html");
        seed([{ id: "elephants", quantity: 2 }, { id: "elephants", size: "M", quantity: 2 }, { id: "elephants", size: "XL", quantity: 1 }, { id: "elephants", size: "XXXL", quantity: 4 }]);
        await load("boutique.html");
        check("Migration sur Boutique sans bannière", !frame.contentDocument.getElementById("cart-migration-note") && sessionStorage.getItem(migrationKey) === "true");
        await load("contact.html");
        check("Aucune bannière sur Contact après migration", !frame.contentDocument.getElementById("cart-migration-note"));
        await load("panier.html");
        d = frame.contentDocument; w = frame.contentWindow;
        check("Ancienne ligne écartée avec avertissement et taille inconnue rejetée", !!d.getElementById("cart-migration-note") && sessionStorage.getItem(migrationKey) === null && JSON.parse(localStorage.getItem(key)).length === 2);
        check("Deux tailles et identifiants de champs distincts", Boolean(d.getElementById("quantity-elephants-M") && d.getElementById("quantity-elephants-XL")) && w.AfroCart.summary().totalCents === 13500);
        w.AfroCart.setQuantity("elephants", "XL", 3);
        check("Quantité indépendante par taille", w.AfroCart.summary().items.find((item) => item.size === "M").quantity === 2 && w.AfroCart.summary().totalCents === 22500);
        await load("panier.html");
        d = frame.contentDocument; w = frame.contentWindow;
        check("Variantes préservées et avis absent au rechargement", !d.getElementById("cart-migration-note") && d.getElementById("quantity-elephants-XL").value === "3");
        d.querySelector('button[aria-label$="taille XL"]').click();
        check("Suppression indépendante par taille", w.AfroCart.summary().items.length === 1 && w.AfroCart.summary().items[0].size === "M");
        localStorage.setItem(key, "JSON cassé");
        await load("panier.html");
        check("Stockage corrompu géré", frame.contentWindow.AfroCart.summary().count === 0);
        seed([{ id: "monument-dkr", size: "M", quantity: 1 }, { id: "elephants", size: "M", quantity: -2 }, { id: "lions", size: "M", quantity: "3" }, { id: "ya-foye", size: "M", quantity: 2, price: 1, email: "test" }]);
        await load("panier.html");
        w = frame.contentWindow;
        check("IDs retirés et données invalides ignorés, prix catalogue", w.AfroCart.summary().items.length === 1 && w.AfroCart.summary().totalCents === 9000);
        w.AfroCart.add("elephants", "M");
        check("Écriture nettoyée des champs étrangers", JSON.parse(localStorage.getItem(key)).every((item) => Object.keys(item).sort().join() === "id,image,name,price,quantity,size"));
        seed([{ id: "lions", size: "M", quantity: 99 }]);
        await load("panier.html");
        w = frame.contentWindow; w.AfroCart.add("lions", "M");
        check("Limite technique de 99", w.AfroCart.summary().count === 99);
        seed([]);
        await load("boutique.html");
        await load("panier.html", 1440, frames[1]);
        frame.contentWindow.AfroCart.add("elephants", "M"); await pause();
        check("Synchronisation entre deux pages ouvertes", frames[1].contentWindow.AfroCart.summary().count === 1 && frames[1].contentDocument.getElementById("panier-count").textContent === "1");
        await load("panier.html");
        w = frame.contentWindow; d = frame.contentDocument;
        const setItem = w.Storage.prototype.setItem;
        w.Storage.prototype.setItem = () => { throw new Error("Stockage bloqué pour test"); };
        w.AfroCart.add("lions", "M");
        check("Échec d’écriture : mémoire et avertissement", w.AfroCart.summary().count === 2 && !d.getElementById("cart-storage-note").hidden);
        w.Storage.prototype.setItem = setItem;
        const getItem = w.Storage.prototype.getItem;
        w.Storage.prototype.getItem = () => { throw new Error("Lecture bloquée pour test"); };
        check("Échec de lecture géré sans exception", w.AfroCart.summary().count === 2);
        w.Storage.prototype.getItem = getItem;
        seed([{ id: "elephants", size: "M", quantity: 2 }, { id: "ya-foye", size: "M", quantity: 1 }]);
        for (const page of ["index.html", "boutique.html", "a-propos.html", "nous-rejoindre.html", "contact.html", "produit.html?id=ya-foye", "panier.html"]) {
            for (const width of [375, 768, 1440]) {
                await load(page, width); d = frame.contentDocument; w = frame.contentWindow;
                for (const image of d.images) image.loading = "eager";
                await pause();
                const cart = d.querySelector(".cart-link"), b = cart.getBoundingClientRect();
                const overlap = [...d.querySelectorAll(".nav-list a")].some((a) => { const r = a.getBoundingClientRect(); return r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top; });
                check(`Rendu ${page} à ${width}px`, d.documentElement.scrollWidth <= width && [...d.images].every((i) => i.complete && i.naturalWidth > 0) && !overlap && cart.querySelector(".cart-count").textContent === "3", { page, width });
            }
        }
        await load("boutique.html"); d = frame.contentDocument; w = frame.contentWindow;
        for (const order of ["ascending", "descending", "initial"]) {
            const select = d.getElementById("boutique-sort"); select.value = order; select.dispatchEvent(new w.Event("change"));
            const prices = [...d.querySelectorAll(".boutique-price span")].map((p) => p.textContent);
            check(`Tri ${order}`, prices.join() === "45 €,45 €,45 €,45 €" && d.querySelectorAll(".boutique-card").length === 4);
        }
        for (const id of ["elephants", "lions", "leopards", "ya-foye", "monument-dkr", "inconnu"]) {
            await load(`produit.html?id=${id}`); d = frame.contentDocument;
            check(`Fiche ${id}`, id === "monument-dkr" ? !d.querySelector(".produit-add") && d.querySelector("h1").textContent === "Produit indisponible" : id === "inconnu" ? !d.querySelector(".produit-add") : Boolean(d.querySelector(".produit-add")));
        }
        for (const query of ["", "?objet=projet-textile", "?objet=affiliation", "?objet=inconnu"]) {
            await load(`contact.html${query}`, 375); d = frame.contentDocument; w = frame.contentWindow;
            const forms = [...d.forms].filter((f) => !f.hidden), form = forms[0];
            form.dispatchEvent(new w.Event("submit", { cancelable: true }));
            const required = [...form.querySelectorAll("[required]")];
            check(`Contact ${query || "général"}`, forms.length === 1 && required.length > 0 && required.every((f) => f.getAttribute("aria-invalid") === "true"));
        }
        await load("panier.html"); d = frame.contentDocument;
        d.getElementById("panier-clear").click();
        check("Vider le panier", frame.contentWindow.AfroCart.summary().count === 0 && !d.getElementById("panier-empty").hidden);
        const source = await (await fetch("../panier.html")).text();
        const instrumented = source.replace("<head>", `<head><base href="${new URL("../", location.href).href}"><script>Storage.prototype.getItem = () => { throw new Error("Lecture bloquée pour test"); };<\/script>`);
        await new Promise((resolve) => {
            frame.onload = () => setTimeout(resolve, 100);
            frame.srcdoc = instrumented;
        });
        d = frame.contentDocument; w = frame.contentWindow;
        check("Stockage bloqué dès initialisation", w.AfroCart.summary().count === 0 && !d.getElementById("cart-storage-note").hidden);
        w.AfroCart.add("ya-foye", "M");
        check("Ajout avec lecture bloquée", w.AfroCart.summary().count === 1 && w.AfroCart.summary().totalCents === 4500);
    } catch (error) {
        results.push({ name: "Exception de test", passed: false, error: String(error), stack: error.stack });
    } finally {
        if (originalMigration === null) sessionStorage.removeItem(migrationKey);
        else sessionStorage.setItem(migrationKey, originalMigration);
        if (original === null) localStorage.removeItem(key);
        else localStorage.setItem(key, original);
        output.textContent = JSON.stringify(results, null, 2);
        document.title = results.every((r) => r.passed) ? "TESTS_OK" : "TESTS_ERREUR";
    }
}

document.getElementById("run").addEventListener("click", runCartTests);
if (new URLSearchParams(location.search).get("auto") === "1") runCartTests();
