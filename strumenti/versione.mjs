// Aumenta il numero di versione (?v=N) di CSS, JS e immagini, così i browser scaricano subito i file nuovi
// invece di usare la copia in cache (GitHub Pages la tiene 10 minuti). Uso: node strumenti/versione.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const file = ['../index.html', '../js/app.js'].map((f) => new URL(f, import.meta.url));
const attuale = Math.max(...file.flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/\?v=(\d+)/g)].map((m) => +m[1])));
const nuova = attuale + 1;
for (const f of file) writeFileSync(f, readFileSync(f, 'utf8').replace(/\?v=\d+/g, `?v=${nuova}`));
console.log(`versione ${attuale} → ${nuova}`);
