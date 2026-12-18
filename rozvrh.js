"use strict";
// ============================================================
//  Rozvrh: co se kdy odemkne
//  Čte pevný kalendář DNY z dny.js. Den, který v kalendáři ještě
//  není (obsah se doplňuje průběžně), ukáže „Santa ještě balí“.
// ============================================================

const pad = n => String(n).padStart(2, "0");
const klic = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const zDne = s => new Date(s + "T12:00:00");
const dniMezi = (a, b) => Math.round((b - a) / 864e5);

const START = zDne(NASTAVENI.start || `${NASTAVENI.rok}-01-01`);
const zacatek = new Date(NASTAVENI.rok, 0, 1, 12);
const POCET_DNI = dniMezi(zacatek, new Date(NASTAVENI.rok + 1, 0, 1, 12));   // 365
const ROZJEZD_DNI = Math.max(0, dniMezi(START, zacatek));                     // 14
const poradi = d => dniMezi(START, d);                                        // index v ROZVRH
const DEN_DAVKA = ["Nedělní dávka", "Pondělní dávka", "Úterní dávka", "Středeční dávka", "Čtvrteční dávka", "Páteční dávka", "Sobotní dávka"];
const POSLEDNI_HOTOVY = Object.keys(DNY).sort().pop();   // do kdy je obsah naplněný

function sestavRozvrh() {
  const rozvrh = [];
  const celkem = ROZJEZD_DNI + POCET_DNI;
  for (let i = 0; i < celkem; i++) {
    const d = new Date(START); d.setDate(d.getDate() + i);
    const k = klic(d);
    const x = DNY[k];
    const p = x
      ? JSON.parse(JSON.stringify(x))
      : { typ: "special", chybi: true, titulek: "Santa ještě balí 🎁",
          text: "Dávka na tenhle den se ještě chystá. Santa ji brzy dobalí! Mezitím si můžeš v kalendáři otevřít starší dny." };
    const rozjezd = i < ROZJEZD_DNI;
    rozvrh.push(Object.assign(p, { datum: d, klic: k, cislo: rozjezd ? i + 1 : i - ROZJEZD_DNI + 1, rozjezd }));
  }
  return rozvrh;
}
const ROZVRH = sestavRozvrh();
