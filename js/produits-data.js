"use strict";

const taillesCatalogue = Object.freeze(["XS", "S", "M", "L", "XL", "XXL"]);

// Chaque variante porte une disponibilité inconnue jusqu’à validation commerciale.
const variantesCatalogue = Object.freeze(taillesCatalogue.map((size) =>
    Object.freeze({ size, availability: null })
));

// Catalogue commun : seules les informations documentées sont renseignées.
const produitsCatalogue = [
    {
        "collection": "Culture et identité",
        "genres": ["Mixte"],
        "variants": variantesCatalogue,
        "id": "elephants",
        "name": "Les Éléphants de Côte d’Ivoire",
        "price": 45,
        "image": "image/elephants-bl.png",
        "alt": "T-shirt noir Éléphants de Côte d’Ivoire, motif éléphant orange et lettrage vert."
    },
    {
        "collection": "Culture et identité",
        "genres": ["Mixte"],
        "variants": variantesCatalogue,
        "id": "lions",
        "name": "Les Lions du Sénégal",
        "price": 45,
        "image": "image/LIONS_MS_01_tee_N.png",
        "alt": "T-shirt noir Lions du Sénégal, motif lion vert et lettrage rouge."
    },
    {
        "collection": "Culture et identité",
        "genres": ["Mixte"],
        "variants": variantesCatalogue,
        "id": "leopards",
        "name": "Les Léopards",
        "price": 45,
        "image": "image/BLK _leopards.png",
        "alt": "T-shirt noir Léopards, motif bleu et lettrage rouge au dos."
    },
    {
        "collection": "Culture et identité",
        "genres": ["Mixte"],
        "variants": variantesCatalogue,
        "id": "ya-foye",
        "name": "YA FOYE",
        "price": 45,
        "image": "image/YA FOYE_WHT.png",
        "alt": "T-shirt blanc YA FOYE Afro T-Shirt"
    }
];
