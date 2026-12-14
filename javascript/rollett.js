const RØD = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
const REKKE = [0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,
               24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
const BILLIG = ['#ddd','#d32f2f','#1565c0','#2e7d32','#111'];

let saldo = 1000;
let innsats = 0;
let brikke = 10;
let bets = {};
let snurrer = false;
let rot = 0;

const saldoEl = document.getElementById('saldo');
const innsatsEl = document.getElementById('innsats');
const melding = document.getElementById('melding');
const bord = document.getElementById('bord');
const hjulRot = document.getElementById('hjulRot');
const hjul = document.getElementById('hjul');

const regler = {
  low:   n => n >= 1 && n <= 18,
  high:  n => n >= 19 && n <= 36,
  even:  n => n !== 0 && n % 2 === 0,
  odd:   n => n !== 0 && n % 2 === 1,
  red:   n => RØD.has(n),
  black: n => n !== 0 && !RØD.has(n),
  dusin: (n, v) => n >= v * 12 + 1 && n <= v * 12 + 12
};

// Hvor mange ganger innsatsen du får TILBAKE (0 = tapt)
function multiplikator(b, n) {
  if (b.type === 'num') return b.verdi === n ? 36 : 0;
  if (!regler[b.type](n, b.verdi)) return 0;
  return b.type === 'dusin' ? 3 : 2;
}

/* ---- Hjul fikse hjulet ---- */
const NS = 'http://www.w3.org/2000/svg';
const steg = 360 / 37;

function punkt(r, d) {
  const rad = (d - 90) * Math.PI / 180;
  return [150 + r * Math.cos(rad), 150 + r * Math.sin(rad)];
}

REKKE.forEach((n, i) => {
  const a0 = i * steg, a1 = a0 + steg;
  const [x1, y1] = punkt(142, a0);
  const [x2, y2] = punkt(142, a1);

  const sti = document.createElementNS(NS, 'path');
  sti.setAttribute('d', `M150 150 L${x1} ${y1} A142 142 0 0 1 ${x2} ${y2} Z`);
  sti.setAttribute('fill', n === 0 ? '#0f7a3d' : RØD.has(n) ? '#c62828' : '#151515');
  hjul.appendChild(sti);

  const [tx, ty] = punkt(116, a0 + steg / 2);
  const t = document.createElementNS(NS, 'text');
  t.setAttribute('x', tx);
  t.setAttribute('y', ty);
  t.setAttribute('fill', '#fff');
  t.setAttribute('font-size', 12);
  t.setAttribute('text-anchor', 'middle');
  t.setAttribute('dominant-baseline', 'middle');
  t.setAttribute('transform', `rotate(${a0 + steg / 2} ${tx} ${ty})`);
  t.textContent = n;
  hjul.appendChild(t);
});

/* ---- Bord ---- */
bord.style.gridTemplateColumns = '44px repeat(12,52px)';
bord.style.gridTemplateRows = 'repeat(3,42px) 38px 38px';

function felt(id, type, verdi, tekst, område, klasse) {
  const el = document.createElement('div');
  el.className = 'felt ' + klasse;
  el.textContent = tekst;
  el.style.gridArea = område;
  el.dataset.id = id;
  el.onclick = () => legg(id, type, Number(verdi));
  bord.appendChild(el);
}

felt('n0', 'num', 0, '0', '1 / 1 / 4 / 2', 'n');

for (let n = 1; n <= 36; n++) {
  const c = Math.floor((n - 1) / 3);
  const r = 2 - ((n - 1) % 3);
  felt('n' + n, 'num', n, n, `${r + 1} / ${c + 2}`, RØD.has(n) ? 'r' : 's');
}

for (let d = 0; d < 3; d++) {
  felt('d' + d, 'dusin', d, `${d + 1}. DUSIN`, `4 / ${2 + d * 4} / 5 / ${6 + d * 4}`, 'ute');
}

[['low','1-18'],['even','PAR'],['red','RØD'],['black','SORT'],['odd','ODD'],['high','19-36']]
  .forEach(([id, tekst], i) => felt(id, id, 0, tekst, `5 / ${2 + i * 2} / 6 / ${4 + i * 2}`, 'ute'));

/* ---- Brikker ---- */
const brikker = document.getElementById('brikker');

[1, 5, 10, 25, 100].forEach((v, i) => {
  const b = document.createElement('div');
  b.className = 'brikke' + (v === brikke ? ' valgt' : '');
  b.textContent = v;
  b.style.background = BILLIG[i];
  b.onclick = () => {
    brikke = v;
    [...brikker.children].forEach(x => x.classList.toggle('valgt', x.textContent == v));
  };
  brikker.appendChild(b);
});

/* ---- Satsing ---- */
function legg(id, type, verdi) {
  if (snurrer) return;
  if (saldo < brikke) {
    melding.textContent = 'Ikke nok penger!';
    return;
  }

  saldo -= brikke;
  innsats += brikke;
  bets[id] = bets[id] || { type, verdi, sum: 0 };
  bets[id].sum += brikke;

  tegnBets();
  oppdater();
}

function tegnBets() {
  document.querySelectorAll('.sum').forEach(e => e.remove());
  for (const id in bets) {
    const s = document.createElement('span');
    s.className = 'sum';
    s.textContent = bets[id].sum;
    bord.querySelector(`[data-id="${id}"]`).appendChild(s);
  }
}

function oppdater() {
  saldoEl.textContent = saldo;
  innsatsEl.textContent = innsats;
  document.getElementById('spinn').disabled = snurrer || innsats === 0;
}

/* ---- Spinn ---- */
document.getElementById('spinn').onclick = () => {
  if (snurrer) return;
  snurrer = true;
  melding.textContent = 'Hjulet snurrer...';
  melding.className = '';

  const idx = Math.floor(Math.random() * 37);
  const vinner = REKKE[idx];
  const midt = idx * steg + steg / 2;
  const må = ((360 - midt - (rot % 360)) % 360 + 360) % 360;

  rot += 4 * 360 + må;
  hjulRot.style.transform = `rotate(${rot}deg)`;
  oppdater();

  setTimeout(() => {
    let utbetalt = 0;
    for (const b of Object.values(bets)) utbetalt += b.sum * multiplikator(b, vinner);

    const satset = innsats;
    saldo += utbetalt;
    innsats = 0;
    bets = {};
    tegnBets();

    const celle = bord.querySelector(`[data-id="n${vinner}"]`);
    if (celle) {
      celle.classList.add('vant');
      setTimeout(() => celle.classList.remove('vant'), 2500);
    }

    if (utbetalt > 0) {
      melding.textContent = `Tallet ble ${vinner}. Du satte ${satset} og får ${utbetalt} tilbake.`;
      melding.className = 'vunnet';
    } else {
      melding.textContent = `Tallet ble ${vinner}. Du tapte ${satset}.`;
      melding.className = 'tapt';
      saldoEl.classList.add('tapt');
      setTimeout(() => saldoEl.classList.remove('tapt'), 500);
    }

    snurrer = false;
    oppdater();
  }, 3800);
};

/* ---- Fjern alt ---- */
document.getElementById('fjern').onclick = () => {
  if (snurrer) return;
  saldo += innsats;
  innsats = 0;
  bets = {};
  tegnBets();
  oppdater();
  melding.textContent = 'Innsatsen er fjernet.';
  melding.className = '';
};

/* ---- Fyll på ---- */
document.getElementById('fyll').onclick = () => {
  saldo += 500;
  oppdater();
  melding.textContent = 'Du fylte på 500.';
  melding.className = '';
};

oppdater();

// Snø
const snø = document.getElementById('snø');

for (let i = 0; i < 40; i++) {
  const fnugg = document.createElement('div');

  fnugg.className = 'snøfnugg';
  fnugg.textContent = '❄';

  fnugg.style.left = Math.random() * 100 + '%';
  fnugg.style.fontSize = (10 + Math.random() * 15) + 'px';
  fnugg.style.animationDuration = (5 + Math.random() * 8) + 's';
  fnugg.style.animationDelay = Math.random() * -10 + 's';

  snø.appendChild(fnugg);
}