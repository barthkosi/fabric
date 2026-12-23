const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const required = [
  "index.html",
  "app.js",
  "style.css",
  "js/cloth.js",
  "js/artwork.js",
  "js/weave.js",
  "js/defaults.js",
  "vendor/three.module.js",
  "assets/meji-meji-browser.png",
  "components/interface/components.js",
  "components/interface/components.css",
  "wrangler.jsonc",
];

for (const file of required) {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) {
    console.error(`Missing ${file}`);
    process.exit(1);
  }
}

const wrangler = fs.readFileSync(path.join(root, "wrangler.jsonc"), "utf8");
if (!/"name":\s*"fabric"/.test(wrangler) || !/"directory":\s*"\."/.test(wrangler)) {
  console.error("wrangler.jsonc must deploy the fabric worker from the repo root");
  process.exit(1);
}

console.log("Fabric static build ok");
