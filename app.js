import { firebaseConfig } from './config.js';
const CDN = 'https://www.gstatic.com/firebasejs/13.5.1/';

const YEAR = 2027, NP = 5, NO = 3, MAXP = 80, MAXO = 100, COLS = 5, ROWS = 6, N = COLS * ROWS;
const $ = id => document.getElementById(id), app = $('app'), dlg = $('dlg');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const base = location.origin + location.pathname;
const seq = n => [...Array(n).keys()];

/* ---------- reglas del juego ---------- */
const at = (r, c) => r * COLS + c;
const LINES = [
  ...seq(ROWS).map(r => ({ t: 'Fila ' + (r + 1), c: seq(COLS).map(c => at(r, c)) })),
  ...seq(COLS).map(c => ({ t: 'Columna ' + (c + 1), c: seq(ROWS).map(r => at(r, c)) })),
  ...[0, 1].flatMap(s => [
    { t: 'Diagonal', c: seq(COLS).map(k => at(s + k, k)) },
    { t: 'Diagonal', c: seq(COLS).map(k => at(s + k, COLS - 1 - k)) }]),
  { t: 'Cuatro esquinas', c: [0, COLS - 1, N - COLS, N - 1] }];
const others = i => [0, 1, 2].filter(x => x !== i);
const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const shuffle = (a, seed) => { const r = rng(seed); a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* El reparto sale de la semilla, así que los tres ven el mismo tablero. */
const deal = (cards, seed) => ({
  c: shuffle(cards.flatMap((k, a) => k.p.map((x, j) => ({ a, t: others(a)[j < NP ? 0 : 1], x }))), seed),
  d: shuffle(cards.flatMap((k, a) => k.o.map(x => ({ a, x }))), seed + 1)
});
const mark = (m, h, i, v) => {
  m = [...m]; m[i] = v;
  const full = seq(LINES.length).filter(k => LINES[k].c.every(x => m[x] === 1));
  h = h.filter(x => full.includes(x.l));
  const fresh = full.filter(k => !h.some(x => x.l === k)), total = 3 * NO;
  for (const l of fresh) {
    const o = seq(total).find(j => !h.some(x => x.o === j)) ?? h.length % total;
    h.push({ l, o, d: false });
  }
  return { m, h, fresh };
};

/* ---------- piezas ---------- */
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const bunch = () => {
  const now = new Date(), gone = now.getFullYear() > YEAR ? 12 : now.getFullYear() < YEAR ? 0 : now.getMonth();
  let i = 0, g = '';
  [3, 4, 3, 2].forEach((n, r) => { for (let k = 0; k < n; k++, i++) {
    const x = 170 + (k - (n - 1) / 2) * 76, y = 128 + r * 67;
    g += `<g class="${i < gone ? 'eaten' : ''}"><circle cx="${x}" cy="${y}" r="39" fill="url(#gr)"/><ellipse cx="${x - 14}" cy="${y - 20}" rx="10" ry="6" transform="rotate(-28 ${x - 14} ${y - 20})" fill="#eff8c8"/><text x="${x}" y="${y + 8}">${MES[i]}</text></g>`;
  } });
  return `<svg class="bunch" viewBox="0 0 340 372" role="img" aria-label="Racimo de doce uvas, una por cada mes de ${YEAR}. Quedan ${12 - gone}.">
  <defs><linearGradient id="gr" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#c9e370"/><stop offset=".5" stop-color="#a5c844"/><stop offset="1" stop-color="#779d25"/></linearGradient></defs>
  <path d="M168 96C166 62 176 38 204 14" fill="none" stroke="#7a5230" stroke-width="11" stroke-linecap="round"/>
  <path d="M170 74C140 82 96 78 72 44 92 46 96 34 92 18 112 26 124 18 132 6 152 24 176 40 170 74Z" fill="#3f7d3a"/>
  <path d="M170 74C140 82 96 78 72 44 104 54 140 58 170 74Z" fill="#2c622f"/><path d="M168 72C142 58 122 42 104 34" fill="none" stroke="#a9cb48" stroke-width="3" stroke-linecap="round"/>${g}</svg>`;
};
const left = () => {
  const n = new Date(), d = Math.round((new Date(YEAR, 11, 31) - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5);
  return d > 1 ? `Quedan ${d} días para la revisión del 31 de diciembre de ${YEAR}.` : d === 1 ? 'La revisión es mañana.' : d === 0 ? 'Hoy toca revisión.' : `${YEAR} ha terminado: toca revisar el tablero.`;
};
let tt; const toast = m => { $('toast').textContent = m; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('toast').hidden = true, 4000); };
const wa = s => 'https://wa.me/?text=' + encodeURIComponent(s);
// Las invitaciones llevan siempre a la web publicada.
const SITE = 'https://sirjavs.github.io/bingo-2027/';
const link = () => SITE + '#partida=' + gid;
const show = html => { app.innerHTML = html; scrollTo(0, 0); };
const split = html => show(`<div class="two"><div>${html}</div>${bunch()}</div>`);
const ask = html => { dlg.innerHTML = html; if (!dlg.open) dlg.showModal(); };
const remember = v => { try { v ? localStorage.setItem('bingo-ultima', v) : localStorage.removeItem('bingo-ultima'); } catch {} };
const last = () => { try { return localStorage.getItem('bingo-ultima'); } catch { return null; } };
const fail = e => { console.error(e); toast(e?.code === 'permission-denied' ? 'La base de datos ha rechazado el cambio. Recarga la página.' : 'No se ha podido guardar. Comprueba la conexión y repite.'); };

/* ---------- estado ---------- */
let A, F, auth, db, user = null, gid = null, game = null, stop = null, cards = null, view = '', timer = null, pending = false, busy = false;
const me = () => game ? game.uids.indexOf(user.uid) : -1;
const gref = () => F.doc(db, 'games', gid), cref = u => F.doc(db, 'games', gid, 'cards', u);

const bar = () => {
  $('top').hidden = !user;
  if (user) $('top').innerHTML = `<span>${esc(user.displayName || user.email)}</span>${gid ? '<button data-a="games">Tus partidas</button>' : ''}<button data-a="out">Salir</button>`;
};
const login = () => { view = 'login'; split(`<h1>Bingo ${YEAR}</h1>
  <p>Cada uno escribe ${NP} cosas que cree que le pasarán a cada uno de los otros dos en ${YEAR}. Con las ${N} se hace un tablero, y a final de año se comprueba cuáles se han cumplido.</p>
  <p>Una línea, una diagonal o las cuatro esquinas os obligan a cumplir un objetivo entre los tres.</p>
  <button class="p" data-a="in">Entrar con Google</button><p class="s">Entrar sirve para que solo tú puedas ver y editar tus tarjetas.</p>`); };
const create = () => { view = 'create'; split(`<h1>Nueva partida</h1><p>Pon los nombres de los tres. Después podrás invitar a los otros dos por WhatsApp.</p>
  <form id="names"><div class="names">${['Tu nombre', 'Nombre del segundo', 'Nombre del tercero'].map((l, i) => `<label for="n${i}">${l}<input id="n${i}" maxlength="20" autocomplete="off" required></label>`).join('')}</div>
  <p class="err" id="err" role="alert"></p><button class="p">Crear partida</button></form>
  <p class="s">Si un amigo ya la ha creado, abre el enlace que te ha mandado.</p>`); };
const pick = () => { view = 'pick'; const free = [0, 1, 2].filter(i => !game.uids[i]);
  split(free.length ? `<h1>¿Quién eres?</h1><p>Elige tu nombre. Quedará unido a tu cuenta de Google y nadie más podrá usarlo.</p><div class="names3">${free.map(i => `<button data-a="claim" data-i="${i}">${esc(game.names[i])}</button>`).join('')}</div>` : `<h1>Esta partida ya está completa</h1><p>Ya hay tres jugadores. Si eres uno de ellos, sal y entra con la cuenta de Google que usaste la primera vez.</p>`); };

/* ---------- escribir ---------- */
const IDEAS = ['Se cambia de trabajo', 'Se apunta a una carrera y no va', 'Adopta un gato', 'Pierde el móvil en un viaje', 'Aprende a cocinar algo decente'];
const GOALS = ['Un fin de semana fuera, sin excusas', 'Cenar los tres en un sitio que nadie conozca', 'Bañarse en el mar en invierno'];
const status = () => {
  if (view !== 'write') return;
  const i = me(), all = game.ready.every(Boolean), free = game.uids.some(u => !u);
  $('status').innerHTML = `<ul class="pl">${game.names.map((n, k) => `<li><b>${esc(n)}${k === i ? ' (tú)' : ''}</b><span class="st ${game.ready[k] ? 'ok' : ''}">${game.ready[k] ? 'Listo' : game.uids[k] ? 'Escribiendo' : 'Sin entrar'}</span></li>`).join('')}</ul>
  <div class="row">${all ? '<button class="p" data-a="start">Crear el tablero</button>' : ''}${free ? `<a class="b ${all ? '' : 'p'}" target="_blank" rel="noopener" href="${esc(wa(`Os toca en el Bingo ${YEAR}. Entrad y escribid vuestras predicciones: ${link()}`))}">Invitar por WhatsApp</a><button data-a="copy">Copiar enlace</button>` : ''}</div>
  ${all ? '<p>Estáis los tres. Podéis seguir editando hasta que alguien cree el tablero.</p>' : ''}`;
  if ($('ready')) $('ready').hidden = game.ready[i];
};
const write = async () => {
  view = 'write'; const i = me(), key = gid;
  show('<h1>Tus tarjetas</h1><p>Cargando lo que ya habías escrito…</p>');
  let d; try { d = (await F.getDoc(cref(user.uid))).data(); } catch (e) { fail(e); view = ''; return show('<h1>Tus tarjetas</h1><p>No se han podido cargar.</p><button class="p" data-a="retry">Volver a intentarlo</button>'); }
  if (view !== 'write' || gid !== key) return;
  d = d || { p: [], o: [] };
  show(`<h1>${esc(game.names[i])}, ¿qué les va a pasar?</h1><p>Todo se guarda solo mientras escribes. Los otros dos no ven tus tarjetas hasta que se crea el tablero.</p><div id="status"></div>
  <form id="cards"><section class="who">${others(i).map((o, b) => `<div><h2>Sobre ${esc(game.names[o])}</h2><div class="f">${seq(NP).map(k => `<textarea id="p${b * NP + k}" maxlength="${MAXP}" rows="2" aria-label="Predicción ${k + 1} sobre ${esc(game.names[o])}" placeholder="${b ? '' : IDEAS[k]}">${esc(d.p[b * NP + k])}</textarea>`).join('')}</div></div>`).join('')}</section>
  <section><h2>Tus ${NO} objetivos</h2><p>Con cada línea se sortea uno de los nueve que escribís y lo cumplís entre los tres.</p><div class="f">${seq(NO).map(k => `<textarea id="o${k}" maxlength="${MAXO}" rows="2" aria-label="Objetivo ${k + 1}" placeholder="${GOALS[k]}">${esc(d.o[k])}</textarea>`).join('')}</div></section>
  <div class="bar"><p id="saved" class="s" role="status">Guardado</p><button class="p" id="ready">Marcar como listo</button></div></form>
  <button data-a="leave">No soy ${esc(game.names[i])}</button>`);
  status();
};
const values = () => ({ p: seq(2 * NP).map(k => $('p' + k).value), o: seq(NO).map(k => $('o' + k).value) });
const complete = v => [...v.p, ...v.o].every(x => x.trim());
const save = async ready => {
  clearTimeout(timer); timer = null;
  if (view !== 'write' || !$('cards')) { pending = false; return true; }
  const v = values(), i = me(); pending = false;
  $('saved').textContent = 'Guardando…';
  try {
    await F.setDoc(cref(user.uid), v);
    const want = ready || (game.ready[i] && complete(v));
    if (want !== game.ready[i]) await F.runTransaction(db, async t => { const g = (await t.get(gref())).data(), r = [...g.ready]; r[i] = want; t.update(gref(), { ready: r }); });
    if ($('saved') && !pending) $('saved').textContent = 'Guardado';
    return true;
  } catch (e) { pending = true; if ($('saved')) $('saved').textContent = 'Sin guardar'; fail(e); return false; }
};

/* ---------- jugar ---------- */
const play = async () => {
  if (!cards) {
    const key = gid; if (view !== 'play') { view = 'play'; show(`<h1>Bingo ${YEAR}</h1><p>Cargando el tablero…</p>`); } else return;
    try { const c = await Promise.all(game.uids.map(async u => (await F.getDoc(cref(u))).data())); if (gid !== key) return; cards = deal(c, game.seed); }
    catch (e) { fail(e); view = ''; return show(`<h1>Bingo ${YEAR}</h1><p>No se ha podido cargar el tablero.</p><button class="p" data-a="retry">Volver a intentarlo</button>`); }
  }
  view = 'play';
  const won = new Set(game.h.flatMap(x => LINES[x.l].c)), yes = game.m.filter(x => x === 1).length, y = scrollY, foc = document.activeElement?.id;
  app.innerHTML = `<h1>Bingo ${YEAR}</h1><p>${left()}</p><div class="game"><div class="board">${cards.c.map((x, i) => `<button id="c${i}" class="c ${['', 'si', 'no'][game.m[i]]}${won.has(i) ? ' win' : ''}" data-a="cell" data-i="${i}" aria-label="${esc(game.names[x.t] + ': ' + x.x + '. ' + ['Pendiente', 'Cumplida', 'No cumplida'][game.m[i]])}"><b>${esc(game.names[x.t])}</b><span>${esc(x.x)}</span></button>`).join('')}</div>
    <div class="side"><h2>${game.h.length ? 'Objetivos que os tocan' : 'Aún no hay línea'}</h2><p>${yes === 1 ? 'Se ha cumplido 1 predicción' : `Se han cumplido ${yes} predicciones`} de ${N}. ${game.h.length ? '' : 'Toca una casilla cuando se cumpla y pasará a ser una uva.'}</p>
    <ul class="obj">${game.h.map(x => `<li><small>${LINES[x.l].t}</small><p class="${x.d ? 'done' : ''}">${esc(cards.d[x.o].x)}</p><label><input type="checkbox" id="h${x.l}" data-h="${x.l}" ${x.d ? 'checked' : ''}>Ya lo hemos hecho</label></li>`).join('')}</ul>${bunch()}</div></div>`;
  if (foc) $(foc)?.focus({ preventScroll: true });
  scrollTo(0, y);
};
const openCell = i => { const x = cards.c[i];
  ask(`<h2>${esc(game.names[x.t])}</h2><p class="big">${esc(x.x)}</p><p class="s">Lo propuso ${esc(game.names[x.a])}.</p><div class="row">${[[1, 'Cumplida'], [2, 'No cumplida'], [0, 'Pendiente']].map(([v, t]) => `<button class="${game.m[i] === v ? 'p' : ''}" aria-pressed="${game.m[i] === v}" data-a="mark" data-i="${i}" data-v="${v}">${t}</button>`).join('')}</div><div class="row"><button data-a="close">Cerrar</button></div>`); };
const cheer = (fresh, h) => {
  const L = fresh.map(k => ({ t: LINES[k].t, o: cards.d[h.find(x => x.l === k).o] }));
  ask(`<h2>${L.length > 1 ? 'Habéis hecho varias líneas' : 'Habéis hecho línea'}</h2>${L.map(x => `<p style="margin-top:18px"><small>${x.t}. Os toca a los tres:</small></p><p class="big">${esc(x.o.x)}</p><p class="s">Objetivo de ${esc(game.names[x.o.a])}.</p>`).join('')}<div class="row"><a class="b p" target="_blank" rel="noopener" href="${esc(wa(`Línea en el Bingo ${YEAR}. Nos toca: ${L.map(x => x.o.x).join(' / ')} ${link()}`))}">Avisar por WhatsApp</a><button data-a="close">Cerrar</button></div>`);
};

/* ---------- navegación ---------- */
const render = () => {
  bar();
  if (me() < 0) return pick();
  if (game.state === 'jugando') return play();
  view === 'write' ? status() : write();
};
const close = () => { clearTimeout(timer); timer = null; pending = false; stop?.(); stop = null; game = null; cards = null; view = ''; };
const open = id => {
  close(); gid = id; bar(); show(`<h1>Bingo ${YEAR}</h1><p>Abriendo la partida…</p>`);
  history.replaceState(null, '', base + '#partida=' + id);
  const gone = () => { close(); gid = null; remember(null); history.replaceState(null, '', base); bar(); split(`<h1>No se puede abrir la partida</h1><p>El enlace está incompleto o la partida ya tiene a sus tres jugadores. Comprueba que has entrado con tu cuenta de Google de siempre.</p><button class="p" data-a="games">Ver tus partidas</button>`); };
  stop = F.onSnapshot(gref(), s => { if (!s.exists()) return gone(); game = s.data(); if (me() >= 0) remember(id); render(); }, e => { console.error(e); gone(); });
};
const games = async pickOne => {
  close(); gid = null; history.replaceState(null, '', base); bar(); show(`<h1>Bingo ${YEAR}</h1><p>Buscando tus partidas…</p>`);
  let l; try { l = (await F.getDocs(F.query(F.collection(db, 'games'), F.where('uids', 'array-contains', user.uid)))).docs; }
  catch (e) { fail(e); return split(`<h1>Bingo ${YEAR}</h1><p>No se han podido cargar tus partidas.</p><button class="p" data-a="games">Volver a intentarlo</button>`); }
  if (!l.length) return create();
  if (pickOne) return open((l.find(x => x.id === last()) || l[0]).id);
  split(`<h1>Tus partidas</h1><div class="names3">${l.map(x => `<button data-a="open" data-i="${esc(x.id)}">${esc(x.data().names.join(', '))}</button>`).join('')}</div><div class="row"><button class="p" data-a="create">Nueva partida</button></div>`);
};
const route = () => { const m = location.hash.match(/^#partida=([A-Za-z0-9]{10,40})$/); m ? open(m[1]) : games(true); };

/* ---------- acciones ---------- */
const once = async f => { if (busy) return; busy = true; try { await f(); } catch (e) { fail(e); } busy = false; };
const act = {
  in: async () => { try { await A.signInWithPopup(auth, new A.GoogleAuthProvider()); } catch (e) {
    if (['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code)) return; console.error(e);
    toast(e.code === 'auth/popup-blocked' ? 'El navegador ha bloqueado la ventana de Google. Permítela y vuelve a pulsar.' : e.code === 'auth/unauthorized-domain' ? 'Falta autorizar esta web en Firebase.' : 'No se ha podido entrar. Vuelve a intentarlo.'); } },
  out: async () => { if (pending) await save(); close(); await A.signOut(auth); },
  close: () => dlg.close(),
  games: async () => { if (pending) await save(); games(false); },
  open: d => open(d.i), create, retry: () => render(),
  copy: async () => { try { await navigator.clipboard.writeText(link()); toast('Enlace copiado'); } catch { ask(`<h2>Enlace de la partida</h2><input id="manual" readonly value="${esc(link())}"><div class="row"><button data-a="close">Cerrar</button></div>`); $('manual').select(); } },
  claim: d => once(() => F.runTransaction(db, async t => { const g = (await t.get(gref())).data(), i = +d.i;
    if (g.uids[i]) return toast('Ese nombre ya lo ha elegido otro.'); const u = [...g.uids]; u[i] = user.uid; t.update(gref(), { uids: u }); })),
  leave: () => ask(`<h2>¿No eres ${esc(game.names[me()])}?</h2><p>Se borra lo que has escrito y el nombre queda libre para que lo elija otro.</p><div class="row"><button class="p" data-a="left">Borrar y elegir otro nombre</button><button data-a="close">Cancelar</button></div>`),
  left: () => once(async () => { dlg.close(); clearTimeout(timer); pending = false; const b = F.writeBatch(db), i = me(), u = [...game.uids], r = [...game.ready]; u[i] = ''; r[i] = false;
    b.delete(cref(user.uid)); b.update(gref(), { uids: u, ready: r }); await b.commit(); }),
  start: () => ask('<h2>¿Crear el tablero?</h2><p>Se reparten las 30 predicciones y los tres podréis verlas. A partir de ahí ya no se pueden editar.</p><div class="row"><button class="p" data-a="go">Crear el tablero</button><button data-a="close">Seguir editando</button></div>'),
  go: () => once(async () => { dlg.close(); if (pending && !await save()) return;
    if (!game.ready.every(Boolean)) return toast('Alguien ha dejado una tarjeta vacía.');
    await F.runTransaction(db, async t => { const g = (await t.get(gref())).data(); if (g.state !== 'escribiendo') return; t.update(gref(), { state: 'jugando', seed: Math.floor(Math.random() * 1e9) + 1, m: Array(N).fill(0) }); }); }),
  cell: d => openCell(+d.i),
  mark: d => once(async () => { dlg.close(); let r; await F.runTransaction(db, async t => { const g = (await t.get(gref())).data(); r = mark(g.m, g.h, +d.i, +d.v); t.update(gref(), { m: r.m, h: r.h }); }); if (r.fresh.length) cheer(r.fresh, r.h); })
};
document.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (t) act[t.dataset.a](t.dataset); });
document.addEventListener('input', e => { if (!e.target.closest('#cards')) return; pending = true; $('saved').textContent = 'Guardando…'; clearTimeout(timer); timer = setTimeout(() => save(), 900); });
document.addEventListener('change', e => { const l = e.target.dataset.h; if (l === undefined) return; const on = e.target.checked;
  once(() => F.runTransaction(db, async t => { const g = (await t.get(gref())).data(); t.update(gref(), { h: g.h.map(x => x.l === +l ? { ...x, d: on } : x) }); })); });
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'names') {
    const n = [0, 1, 2].map(i => $('n' + i).value.trim());
    if (n.some(x => !x) || new Set(n.map(x => x.toLowerCase())).size < 3) { $('err').textContent = 'Escribe tres nombres distintos.'; return; }
    once(async () => { const r = F.doc(F.collection(db, 'games')); await F.setDoc(r, { names: n, uids: [user.uid, '', ''], ready: [false, false, false], state: 'escribiendo', seed: 0, m: [], h: [], created: F.serverTimestamp() }); open(r.id); });
  } else {
    const v = values(), k = [...v.p, ...v.o].findIndex(x => !x.trim());
    if (k >= 0) { toast(k < 2 * NP ? 'Te falta alguna predicción.' : 'Te falta algún objetivo.'); $(k < 2 * NP ? 'p' + k : 'o' + (k - 2 * NP)).focus(); return; }
    save(true);
  }
});
addEventListener('beforeunload', e => { if (pending) { save(); e.preventDefault(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden && pending) save(); });
addEventListener('hashchange', () => { if (user && !location.hash.endsWith('=' + gid)) route(); });

/* ---------- arranque ---------- */
if (!firebaseConfig) split(`<h1>Bingo ${YEAR}</h1><p>La web está publicada, pero falta conectarla con Firebase para poder entrar y guardar. Los pasos están en el README del repositorio.</p>`);
else try {
  const [a, b, c] = await Promise.all(['app', 'auth', 'firestore'].map(x => import(`${CDN}firebase-${x}.js`)));
  A = b; F = c; const fb = a.initializeApp(firebaseConfig); auth = A.getAuth(fb); auth.languageCode = 'es'; db = F.getFirestore(fb);
  A.onAuthStateChanged(auth, u => { close(); gid = null; user = u; bar(); u ? route() : login(); });
} catch (e) { console.error(e); split(`<h1>Bingo ${YEAR}</h1><p>No se ha podido conectar. Comprueba la conexión y recarga la página.</p>`); }
