// Lipește bucățile într-un singur fișier: dist/joc.html (plus harta, dacă există).
// node build.js
const fs = require('fs'), path = require('path');
const radacina = __dirname;
let html = fs.readFileSync(path.join(radacina, 'index.html'), 'utf8');
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, f) => `<style>\n${fs.readFileSync(path.join(radacina, f), 'utf8')}\n</style>`);
let primul = true;
html = html.replace(/<script src="([^"]+)"><\/script>\n?/g, (_, f) => {
  const cod = fs.readFileSync(path.join(radacina, f), 'utf8').replace(/<\/script>/g, '<\\/script>');
  const pre = primul ? `<script>globalThis.HARTA_URL = 'harta/harta.html';</script>\n` : '';
  primul = false;
  return `${pre}<script>/* ${f} */\n${cod}\n</script>\n`;
});
fs.mkdirSync(path.join(radacina, 'dist'), { recursive: true });
fs.writeFileSync(path.join(radacina, 'dist', 'joc.html'), html);
const harta = path.join(radacina, 'src', 'harta', 'harta.html');
const areHarta = fs.existsSync(harta);
if (areHarta) {
  // harta intră în același fișier (iframe srcdoc), ca jocul să meargă și deschis cu dublu-clic
  const h = fs.readFileSync(harta, 'utf8').replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  html = html.replace("globalThis.HARTA_URL = 'harta/harta.html';", "globalThis.HARTA_SRCDOC = true;");
  html = html.replace('</body>', `<template id="hartaSursa" data-srcdoc="${h}"></template>\n</body>`);
  fs.writeFileSync(path.join(radacina, 'dist', 'joc.html'), html);
}
console.log(`dist/joc.html: ${(html.length / 1024).toFixed(0)} KB${areHarta ? ', cu harta inclusă' : ' (fără hartă: pune-o în src/harta/harta.html)'}`);
