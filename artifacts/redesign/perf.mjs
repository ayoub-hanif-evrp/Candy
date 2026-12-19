const routes = [
  "/fr",
  "/fr/boutique",
  "/fr/produits/gommage-aker-fassi",
  "/fr/coffrets/coffret-hammam-marocain",
  "/fr/collections/hammam",
  "/fr/panier",
  "/fr/commande",
  "/ar",
  "/ar/produits/gommage-aker-fassi",
];

async function time(url) {
  const start = performance.now();
  const res = await fetch(url);
  const buf = await res.arrayBuffer();
  return {
    url,
    status: res.status,
    ms: Math.round(performance.now() - start),
    bytes: buf.byteLength,
  };
}

const cold = [];
for (const route of routes) {
  cold.push(await time(`http://127.0.0.1:3000${route}`));
}

const warm = [];
for (const route of routes) {
  await time(`http://127.0.0.1:3000${route}`);
  warm.push(await time(`http://127.0.0.1:3000${route}`));
}

console.log(JSON.stringify({ cold, warm }, null, 2));
