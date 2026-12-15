// Gera src/components/icon-paths.ts só com os ícones usados (Material Symbols Rounded, peso 400).
// Uso: npm i --no-save @material-symbols/svg-400 && node scripts/icones.mjs dashboard payments ...
import fs from "node:fs";

const dir = "node_modules/@material-symbols/svg-400/rounded";
const nomes = process.argv.slice(2);
let s = "// Gerado por scripts/icones.mjs a partir de @material-symbols/svg-400 (rounded). Não editar à mão.\nexport const ICONS = {\n";
for (const n of nomes) {
  const svg = fs.readFileSync(`${dir}/${n}.svg`, "utf8");
  const d = [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]).join(" ");
  s += `  "${n}": "${d}",\n`;
}
s += "} as const;\nexport type IconName = keyof typeof ICONS;\n";
fs.writeFileSync("src/components/icon-paths.ts", s);
