// Ricettario Vault Bocchi: sito statico, i dati stanno in data/ricette.json.
const app = document.getElementById('app');
const CHIAVE_PREFERITI = 'vb-preferiti';

let dati = { categorie: [], ricette: [] };
const filtri = { testo: '', categoria: '', bimby: 'tutte', preferiti: false, rapide: false };
let wakeLock = null;
let cucinaAttiva = false; // l'utente vuole lo schermo sempre acceso

// ---------- utilità ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

function durata(min) {
  if (!min) return '—';
  const h = Math.floor(min / 60), m = min % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

const categoria = (id) => dati.categorie.find((c) => c.id === id) || { id, nome: id, icona: '📦' };

// ---------- preferiti (salvati sul dispositivo) ----------
function preferiti() {
  try { return new Set(JSON.parse(localStorage.getItem(CHIAVE_PREFERITI)) || []); }
  catch { return new Set(); }
}
function cambiaPreferito(id) {
  const p = preferiti();
  p.has(id) ? p.delete(id) : p.add(id);
  localStorage.setItem(CHIAVE_PREFERITI, JSON.stringify([...p]));
  return p.has(id);
}

// ---------- elenco ----------
function ricetteFiltrate() {
  const p = preferiti();
  const q = norm(filtri.testo).trim();
  return dati.ricette
    .filter((r) => !filtri.categoria || r.categoria === filtri.categoria)
    .filter((r) => filtri.bimby === 'tutte' || (filtri.bimby === 'si') === !!r.bimby)
    .filter((r) => !filtri.preferiti || p.has(r.id))
    .filter((r) => !filtri.rapide || (r.tempo && r.tempo <= 30))
    .filter((r) => !q || norm([r.titolo, r.note, ...r.ingredienti.map((i) => i.nome)].join(' ')).includes(q))
    .sort((a, b) => a.titolo.localeCompare(b.titolo, 'it'));
}

function etichettaBimby(r, classe = '') {
  return r.bimby
    ? `<span class="timbro timbro-bimby ${classe}">Bimby</span>`
    : `<span class="timbro timbro-mano ${classe}">Fornello</span>`;
}

function scheda(r, p) {
  const c = categoria(r.categoria);
  const pref = p.has(r.id);
  return `
    <article class="scheda">
      <a class="scheda-link" href="#/ricetta/${esc(r.id)}">
        <span class="scheda-cat">${esc(c.icona)} ${esc(c.nome)}</span>
        <h3 class="scheda-titolo">${esc(r.titolo)}</h3>
        <span class="scheda-dati">
          <span class="tempo">⏱ ${esc(durata(r.tempo))}</span>
          <span>${r.ingredienti.length} ingredienti</span>
          ${etichettaBimby(r, 'timbro-scheda')}
        </span>
      </a>
      <button class="stella ${pref ? 'attiva' : ''}" type="button" data-pref="${esc(r.id)}"
        aria-pressed="${pref}" aria-label="${pref ? 'Togli dai preferiti' : 'Aggiungi ai preferiti'}">★</button>
    </article>`;
}

function disegnaElenco() {
  const p = preferiti();
  const elenco = ricetteFiltrate();
  const griglia = app.querySelector('#griglia');
  const conteggio = app.querySelector('#conteggio');
  conteggio.textContent = elenco.length === 1 ? '1 ricetta' : `${elenco.length} ricette`;
  griglia.innerHTML = elenco.length
    ? elenco.map((r) => scheda(r, p)).join('')
    : `<div class="vuoto"><img class="cuoco-piccolo" src="img/cuoco.svg" alt=""><p class="vuoto-titolo">Dispensa vuota</p><p>Nessuna ricetta con questi filtri.</p></div>`;
}

function vistaHome() {
  document.title = 'Ricettario Vault Bocchi';
  const conteggi = Object.fromEntries(dati.categorie.map((c) => [c.id, dati.ricette.filter((r) => r.categoria === c.id).length]));
  const categorieUsate = dati.categorie.filter((c) => conteggi[c.id] > 0);

  app.innerHTML = `
    <section class="pannello-ricerca">
      <label class="campo-ricerca">
        <span class="sr">Cerca</span>
        <input id="cerca" type="search" placeholder="Cerca una ricetta o un ingrediente…" value="${esc(filtri.testo)}" autocomplete="off">
      </label>
      <div class="biglietti" role="group" aria-label="Categorie">
        <button type="button" class="biglietto ${!filtri.categoria ? 'attivo' : ''}" data-cat="">Tutte <b>${dati.ricette.length}</b></button>
        ${categorieUsate.map((c) => `
          <button type="button" class="biglietto ${filtri.categoria === c.id ? 'attivo' : ''}" data-cat="${esc(c.id)}">
            ${esc(c.icona)} ${esc(c.nome)} <b>${conteggi[c.id]}</b>
          </button>`).join('')}
      </div>
      <div class="interruttori">
        <div class="selettore" role="group" aria-label="Bimby">
          ${[['tutte', 'Tutte'], ['si', 'Solo Bimby'], ['no', 'Senza Bimby']].map(([v, t]) =>
            `<button type="button" data-bimby="${v}" class="${filtri.bimby === v ? 'attivo' : ''}">${t}</button>`).join('')}
        </div>
        <button type="button" class="leva ${filtri.preferiti ? 'attivo' : ''}" data-leva="preferiti">★ Preferiti</button>
        <button type="button" class="leva ${filtri.rapide ? 'attivo' : ''}" data-leva="rapide">⏱ Entro 30 min</button>
        <button type="button" class="leva leva-caso" id="a-caso">🎲 Cosa si mangia?</button>
      </div>
    </section>
    <div class="intestazione-elenco">
      <h2>Archivio razioni</h2>
      <span id="conteggio" class="conteggio"></span>
    </div>
    <section id="griglia" class="griglia" aria-live="polite"></section>`;

  disegnaElenco();

  app.querySelector('#cerca').addEventListener('input', (e) => { filtri.testo = e.target.value; disegnaElenco(); });
  app.querySelector('.pannello-ricerca').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'a-caso') {
      const scelta = ricetteFiltrate();
      const fonte = scelta.length ? scelta : dati.ricette;
      if (fonte.length) location.hash = `#/ricetta/${fonte[Math.floor(Math.random() * fonte.length)].id}`;
      return;
    }
    if ('cat' in b.dataset) filtri.categoria = b.dataset.cat;
    if (b.dataset.bimby) filtri.bimby = b.dataset.bimby;
    if (b.dataset.leva) filtri[b.dataset.leva] = !filtri[b.dataset.leva];
    vistaHome();
  });
}

// ---------- dettaglio ----------
function vistaRicetta(id) {
  const r = dati.ricette.find((x) => x.id === id);
  if (!r) {
    app.innerHTML = `<div class="vuoto"><p class="vuoto-titolo">Ricetta non trovata</p><p><a href="#/">Torna all'archivio</a></p></div>`;
    return;
  }
  document.title = `${r.titolo} · Vault Bocchi`;
  const c = categoria(r.categoria);
  const pref = preferiti().has(r.id);

  app.innerHTML = `
    <nav class="briciole"><a href="#/">◂ Archivio</a></nav>
    <article class="ricetta">
      <header class="ricetta-testa">
        <div class="ricetta-cat">${esc(c.icona)} ${esc(c.nome)}</div>
        <h1>${esc(r.titolo)}</h1>
        <div class="ricetta-dati">
          <div class="dato"><span class="dato-nome">Tempo medio</span><span class="dato-valore">⏱ ${esc(durata(r.tempo))}</span>
            ${r.tempoNota ? `<span class="dato-nota">${esc(r.tempoNota)}</span>` : ''}</div>
          ${r.dosi ? `<div class="dato"><span class="dato-nome">Dosi</span><span class="dato-valore">${esc(r.dosi)}</span></div>` : ''}
          <div class="dato dato-timbro">${etichettaBimby(r, 'timbro-grande')}</div>
        </div>
        <div class="azioni">
          <button type="button" class="pulsante stella-grande ${pref ? 'attiva' : ''}" data-pref="${esc(r.id)}" aria-pressed="${pref}">
            ★ <span>${pref ? 'Nei preferiti' : 'Aggiungi ai preferiti'}</span></button>
          ${'wakeLock' in navigator ? `<button type="button" class="pulsante" id="cucina" aria-pressed="false">🔆 <span>Modalità cucina</span></button>` : ''}
        </div>
      </header>

      <div class="ricetta-corpo">
        <section class="riquadro ingredienti">
          <h2>Ingredienti</h2>
          <p class="aiuto">Tocca per spuntare</p>
          <ul>
            ${r.ingredienti.map((i, n) => `
              <li><label><input type="checkbox" data-ing="${n}">
                <span class="nome">${esc(i.nome)}</span><span class="q">${esc(i.q)}</span></label></li>`).join('')}
          </ul>
        </section>

        <section class="riquadro procedimento">
          <h2>Procedimento</h2>
          <ol>
            ${r.procedimento.map((p, n) => `
              <li><button type="button" class="passo" data-passo="${n}" aria-pressed="false">
                <span class="numero">${n + 1}</span><span class="testo">${esc(p)}</span></button></li>`).join('')}
          </ol>
          ${r.note ? `<div class="note"><h3>Note</h3><p>${esc(r.note)}</p></div>` : ''}
        </section>
      </div>
      ${r.aggiunta ? `<p class="protocollo">Protocollo archiviato il ${esc(new Date(r.aggiunta).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }))}</p>` : ''}
    </article>`;

  app.querySelectorAll('.passo').forEach((b) => b.addEventListener('click', () => {
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  }));

  const cucina = app.querySelector('#cucina');
  if (cucina) cucina.addEventListener('click', async () => {
    cucinaAttiva = !cucinaAttiva;
    if (cucinaAttiva) await prendiSchermo();
    else if (wakeLock) { await wakeLock.release(); wakeLock = null; }
    aggiornaCucina();
  });
}

async function prendiSchermo() {
  try {
    wakeLock = await navigator.wakeLock.request('screen');
    wakeLock.addEventListener('release', () => { wakeLock = null; });
  } catch { cucinaAttiva = false; wakeLock = null; }
}

function aggiornaCucina() {
  const b = app.querySelector('#cucina');
  if (!b) return;
  b.setAttribute('aria-pressed', cucinaAttiva);
  b.querySelector('span').textContent = cucinaAttiva ? 'Schermo sempre acceso' : 'Modalità cucina';
}

// clic sulle stelle, in qualsiasi vista
app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-pref]');
  if (!b) return;
  e.preventDefault();
  const ora = cambiaPreferito(b.dataset.pref);
  b.classList.toggle('attiva', ora);
  b.setAttribute('aria-pressed', ora);
  const testo = b.querySelector('span');
  if (testo) testo.textContent = ora ? 'Nei preferiti' : 'Aggiungi ai preferiti';
  else b.setAttribute('aria-label', ora ? 'Togli dai preferiti' : 'Aggiungi ai preferiti');
  if (filtri.preferiti && app.querySelector('#griglia')) disegnaElenco();
});

// ---------- instradamento ----------
function instrada() {
  cucinaAttiva = false;
  if (wakeLock) { wakeLock.release(); wakeLock = null; }
  const [, vista, id] = location.hash.split('/');
  if (vista === 'ricetta' && id) vistaRicetta(decodeURIComponent(id));
  else vistaHome();
  window.scrollTo(0, 0);
}

document.addEventListener('visibilitychange', async () => {
  // il blocco dello schermo cade quando si cambia app: lo riprendiamo al ritorno
  if (document.visibilityState === 'visible' && cucinaAttiva && !wakeLock) {
    await prendiSchermo();
    aggiornaCucina();
  }
});

async function avvia() {
  try {
    const risposta = await fetch('data/ricette.json', { cache: 'no-cache' });
    if (!risposta.ok) throw new Error(risposta.status);
    dati = await risposta.json();
  } catch (err) {
    app.innerHTML = `<div class="vuoto"><p class="vuoto-titolo">Errore di trasmissione</p><p>Impossibile leggere l'archivio ricette (${esc(err.message)}).</p></div>`;
    return;
  }
  window.addEventListener('hashchange', instrada);
  instrada();
}

avvia();
