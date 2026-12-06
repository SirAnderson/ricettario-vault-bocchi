// Controlla data/ricette.json prima di pubblicare: node strumenti/controlla.mjs
import { readFileSync } from 'node:fs';

const file = new URL('../data/ricette.json', import.meta.url);
const errori = [];
const avvisi = [];
const norm = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
let dati;
try {
  dati = JSON.parse(readFileSync(file, 'utf8'));
} catch (e) {
  console.error(`JSON non valido: ${e.message}`);
  process.exit(1);
}

const categorie = new Set();
for (const c of dati.categorie ?? []) {
  if (!c.id || !c.nome) errori.push(`categoria senza id o nome: ${JSON.stringify(c)}`);
  if (categorie.has(c.id)) errori.push(`categoria duplicata: ${c.id}`);
  categorie.add(c.id);
}

const ids = new Set();
for (const r of dati.ricette ?? []) {
  const chi = r.id || r.titolo || '(senza id)';
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.id ?? '')) errori.push(`${chi}: id deve essere minuscolo-con-trattini`);
  if (ids.has(r.id)) errori.push(`${chi}: id duplicato`);
  ids.add(r.id);
  if (!r.titolo) errori.push(`${chi}: manca il titolo`);
  if (!categorie.has(r.categoria)) errori.push(`${chi}: categoria "${r.categoria}" inesistente`);
  if (typeof r.bimby !== 'boolean') errori.push(`${chi}: bimby deve essere true o false`);
  if (!Number.isInteger(r.tempo) || r.tempo <= 0) errori.push(`${chi}: tempo deve essere un numero intero di minuti`);
  if (!Array.isArray(r.ingredienti) || !r.ingredienti.length) errori.push(`${chi}: mancano gli ingredienti`);
  else r.ingredienti.forEach((i, n) => { if (!i.nome || i.q === undefined) errori.push(`${chi}: ingrediente ${n + 1} senza nome o q`); });
  if (!Array.isArray(r.procedimento) || !r.procedimento.length) errori.push(`${chi}: manca il procedimento`);
  else r.procedimento.forEach((passo, n) => {
    if ((passo.match(/\*\*/g) || []).length % 2) errori.push(`${chi}: passo ${n + 1} ha un ** non chiuso`);
  });
  // ogni ingrediente dovrebbe comparire in grassetto almeno una volta nel procedimento (solo avviso)
  const inGrassetto = norm((r.procedimento || []).flatMap((p) => [...p.matchAll(/\*\*(.+?)\*\*/g)].map((m) => m[1])).join(' | '));
  for (const i of r.ingredienti || []) {
    const parola = norm(i.nome).split(/[\s(]/)[0].slice(0, 5);
    if (parola && !inGrassetto.includes(parola)) avvisi.push(`${chi}: "${i.nome}" non compare in grassetto nel procedimento`);
  }
  if (r.aggiunta && !/^\d{4}-\d{2}-\d{2}$/.test(r.aggiunta)) errori.push(`${chi}: aggiunta deve essere AAAA-MM-GG`);
}

if (avvisi.length) console.warn(avvisi.map((a) => `! ${a}`).join('\n'));
if (errori.length) {
  console.error(errori.map((e) => `✗ ${e}`).join('\n'));
  process.exit(1);
}
console.log(`✓ ${ids.size} ricette, ${categorie.size} categorie: tutto a posto`);
