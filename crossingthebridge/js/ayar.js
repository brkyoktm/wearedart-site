// ---------- AYARLAR MENÜSÜ: ses, görüntü, oyun ----------
const SET = { genel: 100, muzik: 60, efekt: 70, kalite: 'orta', shake: !CALM, tips: true };
try { Object.assign(SET, JSON.parse(store.get('ayar') || '{}')) } catch { }
let setOpen = false;
const saveSet = () => store.set('ayar', JSON.stringify(SET));
const ROWS = { ince: 420, orta: 300, iri: 200 };
function quality() { rows = ROWS[SET.kalite] || (SET.kalite = 'orta', 300); size() } // yavaş cihazda gölge kendiliğinden kapanır (game.js frame)
function showSet() {
  for (const k of ['genel', 'muzik', 'efekt']) { $('v-' + k).value = SET[k]; $('o-' + k).textContent = SET[k] + '%'; $('v-' + k).style.setProperty('--p', SET[k] + '%') }
  $('v-shake').checked = SET.shake; $('v-tips').checked = SET.tips; document.querySelectorAll('#kalite button').forEach(b => b.setAttribute('aria-pressed', b.value === SET.kalite)); $('muted').hidden = !muted;
}
function openSet() { if (state === 'run') togglePause(); audio(); setOpen = true; showSet(); $('settings').hidden = false; $('closeSet').focus({ preventScroll: true }) }
function closeSet() { setOpen = false; $('settings').hidden = true; document.activeElement?.blur?.() }
let previewT = 0;
for (const k of ['genel', 'muzik', 'efekt']) $('v-' + k).addEventListener('input', e => { SET[k] = +e.target.value; if (muted) { muted = false; store.set('mute', 0) } saveSet(); levels(); showSet(); if (k !== 'muzik' && performance.now() - previewT > 220) { previewT = performance.now(); sfx.jump() } });
for (const k of ['shake', 'tips']) $('v-' + k).addEventListener('change', e => { SET[k] = e.target.checked; saveSet() });
document.querySelectorAll('#kalite button').forEach(b => b.onclick = () => { SET.kalite = b.value; saveSet(); quality(); showSet() });
$('closeSet').onclick = closeSet; document.querySelectorAll('[data-set]').forEach(b => b.onclick = openSet);
$('restart').onclick = () => start(); $('toMenu').onclick = () => menu(); $('pauseBtn').onclick = () => { togglePause(); $('pauseBtn').blur() };
quality();
