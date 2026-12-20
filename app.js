"use strict";
// ============================================================
//  Přežij rok 2027! – logika aplikace
//  Obsah je v obsah.js. Tady se nic upravovat nemusí.
//  Tip pro testování: přidej na konec adresy ?datum=2027-03-14
//  a uvidíš, jak bude aplikace vypadat v daný den.
// ============================================================

const ROK = NASTAVENI.rok;
const ULOZISTE = "prezij2027";
const MESICE = ["leden","únor","březen","duben","květen","červen","červenec","srpen","září","říjen","listopad","prosinec"];
const MESICE_2 = ["ledna","února","března","dubna","května","června","července","srpna","září","října","listopadu","prosince"];
const DNY_TYDNE = ["neděle","pondělí","úterý","středa","čtvrtek","pátek","sobota"];

// ---------- stav ----------
const stav = (() => {
  try { return JSON.parse(localStorage.getItem(ULOZISTE)) || {}; } catch { return {}; }
})();
stav.otevreno = stav.otevreno || {};
stav.oblibene = stav.oblibene || [];
const uloz = () => { try { localStorage.setItem(ULOZISTE, JSON.stringify(stav)); } catch {} };

// ---------- anonymní statistika (GoatCounter, bez cookies) ----------
// ?santa=1 vyřadí tohle zařízení ze statistik natrvalo, ?santa=0 ho zase zapne.
(function () {
  const q = new URLSearchParams(location.search).get("santa");
  try { if (q === "1") localStorage.setItem("prezijSanta", "1"); if (q === "0") localStorage.removeItem("prezijSanta"); } catch {}
})();
function zaznam(cesta, titulek) {
  const kod = NASTAVENI.statistika;
  if (!kod || location.protocol === "file:") return;
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;   // místní prototyp se nepočítá
  if (new URLSearchParams(location.search).has("datum")) return;          // testování přetočeného data
  try { if (localStorage.getItem("prezijSanta")) return; } catch {}      // Santovo vlastní zařízení
  const url = `https://${kod}.goatcounter.com/count?p=${encodeURIComponent(cesta)}&t=${encodeURIComponent(titulek || cesta)}&e=true&rnd=${Math.random().toString(36).slice(2)}`;
  try { new Image().src = url; } catch {}
}
const popisDavky = p => `${(TYPY[p.typ] || TYPY.special).nazev}${p.titulek ? ": " + p.titulek : ""} (${p.klic})`;

// ---------- datum ----------
function dnes() {
  const q = new URLSearchParams(location.search).get("datum");
  if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) return zDne(q);
  const d = new Date(); d.setHours(12, 0, 0, 0); return d;
}
// ---------- roční období ----------
// Jaro od 20. 3., léto od 21. 6., podzim od 23. 9. (astronomicky 2027), zima od 1. 12. (ať jsou Vánoce zimní)
function obdobi(d) {
  const md = (d.getMonth() + 1) * 100 + d.getDate();
  if (md >= 320 && md < 621) return "jaro";
  if (md >= 621 && md < 923) return "leto";
  if (md >= 923 && md < 1201) return "podzim";
  return "zima";
}
const OBDOBI_NAZEV = { zima: "❄️ zima", jaro: "🌸 jaro", leto: "☀️ léto", podzim: "🍂 podzim" };
const OBDOBI_BARVA = { zima: "#14213d", jaro: "#1d4a39", leto: "#0a4a6e", podzim: "#3a1c13" };
const KONFETY = {
  zima: ["🎉", "✨", "❄️", "⭐", "💛", "🎊"],
  jaro: ["🌸", "🌷", "🐣", "🦋", "✨", "🌼"],
  leto: ["☀️", "🍹", "🌊", "🍉", "🏖️", "✨"],
  podzim: ["🍂", "🍁", "🍄", "🌰", "✨", "🎃"],
};
let aktualniObdobi = null;
function aplikujObdobi() {
  const ob = obdobi(dnes());
  if (ob === aktualniObdobi) return;
  aktualniObdobi = ob;
  document.documentElement.dataset.obdobi = ob;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = OBDOBI_BARVA[ob];
  castice(ob);
}
function prvniDenObdobi(d) {
  const vcera = new Date(d); vcera.setDate(d.getDate() - 1);
  return obdobi(vcera) !== obdobi(d);
}

// Rozvrh (ROZVRH, poradi, ROZJEZD_DNI, POCET_DNI…) je v rozvrh.js.

// ---------- pomocné ----------
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const hezkeDatum = d => `${DNY_TYDNE[d.getDay()]} ${d.getDate()}. ${MESICE_2[d.getMonth()]}`;
const ytOdkaz = id => `https://www.youtube.com/watch?v=${id}`;
const podpisText = () => esc(NASTAVENI.odesilatel.replace(/\s*🎅\s*/g, ""));

function santaBar(d, text) {
  const ob = obdobi(d);
  if (!text) {
    const reci = SANTA_RECI[ob];
    text = prvniDenObdobi(d) && SANTA_RECI.novy[ob] ? SANTA_RECI.novy[ob] : reci[Math.abs(poradi(d)) % reci.length];
  }
  return `<section class="santa-bar">${santaSVG(ob)}<div class="reci">${esc(text)}</div></section>`;
}

function typInfo(p) {
  if (p.chybi) return { ikona: "🎁", nazev: "Santa ještě balí" };
  const t = TYPY[p.typ] || TYPY.special;
  const tema = p.typ === "bizar" ? null : TEMATA[p.tema || p.druh];   // u faktů a bizárů jen název kategorie
  return { ikona: t.ikona, nazev: tema ? `${t.nazev} · ${tema}` : t.nazev };
}
const otazkyKvizu = p => p.otazky || (p.otazka ? [p] : []);

function kartaHTML(p) {
  const t = typInfo(p);
  const nadpis = (p.typ === "special" || p.typ === "video" || p.typ === "tip") && p.titulek ? p.titulek
    : p.typ === "kviz" ? "Tři otázky pro tebe"
    : DEN_DAVKA[p.datum.getDay()];
  const video = p.video ? `
    <a class="video" data-klic="${p.klic}" href="${ytOdkaz(p.video.id)}" target="_blank" rel="noopener">
      <img src="https://i.ytimg.com/vi/${p.video.id}/hqdefault.jpg" alt="" loading="lazy">
      <div class="play"><span></span></div>
    </a>
    <p class="video-info">▶ Klepni a pustí se na YouTube${p.video.en ? " · 🇬🇧 v angličtině (dají se zapnout titulky)" : ""}</p>` : "";
  const fav = stav.oblibene.includes(p.klic);
  const cislo = p.rozjezd ? `Zahřívačka ${p.cislo}/${ROZJEZD_DNI}` : `Den ${p.cislo}`;
  const telo = p.typ === "kviz" ? kvizHTML(p)
    : p.druh === "afirmace" ? `<p class="afirmace-uvod">Řekni si to dneska nahlas (nebo aspoň v duchu):</p><p class="text afirmace">„${esc(p.text)}“</p>`
    : `<p class="text ${p.druh === "myslenka" ? "myslenka" : ""}">${esc(p.text)}</p>`;
  return `
  <article class="karta">
    <div class="karta-hlava">
      <span class="stitek ${p.typ === "special" && !p.chybi ? "special" : ""}">${t.ikona} ${esc(t.nazev)}</span>
      <span class="datum">${cislo} · ${p.datum.getDate()}. ${p.datum.getMonth() + 1}.</span>
    </div>
    <div class="karta-telo">
      <h3>${esc(nadpis)}</h3>
      ${telo}
      ${video}
      ${p.audio ? `<div class="audio"><div class="audio-nadpis">🎧 ${esc(p.audio.titulek || "Poslechni si záznam")}</div><audio controls preload="none" src="${esc(p.audio.url)}"></audio>${p.audio.popis ? `<div class="audio-popis">${esc(p.audio.popis)}</div>` : ""}</div>` : ""}
      ${p.zdroj ? `<a class="zdroj" data-klic="${p.klic}" href="${esc(p.zdroj.url)}" target="_blank" rel="noopener">🔗 Přečti si víc<span>${esc(p.zdroj.popis || "zdroj")}</span></a>` : ""}
    </div>
    <div class="karta-pata">
      <span class="podpis">${santaSVG(obdobi(p.datum), "mini")}${podpisText()}</span>
      ${p.chybi ? "" : `<button class="srdce ${fav ? "on" : ""}" data-fav="${p.klic}" aria-label="Uložit do oblíbených">${fav ? "❤️" : "🤍"}</button>`}
    </div>
  </article>`;
}

function odpovediKvizu(k) {
  const v = stav.kviz ? stav.kviz[k] : undefined;
  return Array.isArray(v) ? v : v === undefined ? [] : [v];
}
function kvizHTML(p) {
  const otazky = otazkyKvizu(p), odp = odpovediKvizu(p.klic);
  const hotovo = !!(stav.kvizHotovo && stav.kvizHotovo[p.klic]);
  const vse = otazky.every((_, n) => odp[n] !== undefined && odp[n] !== null);
  const bloky = otazky.map((q, n) => {
    const volba = odp[n];
    const tlacitka = q.moznosti.map((m, i) => {
      const tr = hotovo ? (i === q.spravne ? "spravne" : i === volba ? "spatne" : "jine") : (i === volba ? "vybrano" : "");
      return `<button class="kviz-moznost ${tr}" data-kviz="${p.klic}" data-otazka="${n}" data-volba="${i}" ${hotovo ? "disabled" : ""}><b>${"ABC"[i]}</b>${esc(m)}</button>`;
    }).join("");
    const vysledek = hotovo ? `<div class="kviz-vysledek ${volba === q.spravne ? "ok" : "ne"}">
        <b>${volba === q.spravne ? "Správně! 🎉" : "Tentokrát ne 🙂"}</b> ${esc(q.vysvetleni)}</div>` : "";
    return `<div class="kviz-otazka"><p class="kviz-cislo">${otazky.length > 1 ? `Otázka ${n + 1} ze ${otazky.length}` : ""}</p>
      <p class="kviz-text">${esc(q.otazka)}</p>${tlacitka}${vysledek}</div>`;
  }).join("");
  const body = otazky.filter((q, n) => odp[n] === q.spravne).length;
  const hodnoceni = ["Nevadí, příště to vyjde! 💪", "Jedna ze tří, dobrý začátek! 🙂", "Dvě ze tří, skvělé! 👏", "Všechny tři! Jsi kvízová královna! 👑"];
  const konec = hotovo
    ? `<div class="kviz-skore">${body} z ${otazky.length} správně. ${hodnoceni[Math.min(body, 3)]}</div>`
    : `<button class="tlacitko kviz-vyhodnotit" data-vyhodnotit="${p.klic}" ${vse ? "" : "disabled"}>${vse ? "Vyhodnotit 🎯" : "Odpověz na všechny otázky"}</button>`;
  return `<div class="kviz" data-kviz-box="${p.klic}">${bloky}${konec}</div>`;
}
function prekresliKviz(k) {
  const p = ROZVRH.find(x => x.klic === k);
  if (p) document.querySelectorAll(`[data-kviz-box="${k}"]`).forEach(box => { box.outerHTML = kvizHTML(p); });
  return p;
}
document.addEventListener("click", e => {
  const v = e.target.closest("[data-vyhodnotit]");
  if (v && !v.disabled) {
    const k = v.dataset.vyhodnotit;
    stav.kvizHotovo = stav.kvizHotovo || {}; stav.kvizHotovo[k] = 1; uloz();
    const p = prekresliKviz(k);
    const body = otazkyKvizu(p).filter((q, n) => odpovediKvizu(k)[n] === q.spravne).length;
    zaznam(`/kviz/${k}/${body}z3`, `Kvíz ${k}: ${body} ze 3`);
    if (body >= 2) konfety(body === 3 ? 60 : 30);
    return;
  }
  const b = e.target.closest("[data-kviz]");
  if (!b || b.disabled) return;
  const k = b.dataset.kviz, n = +b.dataset.otazka, volba = +b.dataset.volba;
  const odp = odpovediKvizu(k).slice();
  odp[n] = volba;
  stav.kviz = stav.kviz || {}; stav.kviz[k] = odp; uloz();
  prekresliKviz(k);
});

function prepniOblibene(k, btn) {
  const i = stav.oblibene.indexOf(k);
  if (i >= 0) stav.oblibene.splice(i, 1); else { stav.oblibene.push(k); const p = ROZVRH.find(x => x.klic === k); if (p) zaznam(`/oblibene/${k}`, "Srdíčko: " + popisDavky(p)); }
  uloz();
  if (btn) { btn.textContent = i >= 0 ? "🤍" : "❤️"; btn.classList.remove("on"); void btn.offsetWidth; btn.classList.add("on"); }
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-fav]");
  if (b) prepniOblibene(b.dataset.fav, b);
});

function konfety(pocet = 40, sada = KONFETY[aktualniObdobi] || KONFETY.zima) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < pocet; i++) {
    const s = document.createElement("span");
    s.className = "konfeta";
    s.textContent = sada[i % sada.length];
    s.style.left = Math.random() * 100 + "vw";
    s.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
    s.style.setProperty("--rot", (Math.random() * 720 - 360) + "deg");
    s.style.animationDuration = 2.2 + Math.random() * 2 + "s";
    s.style.animationDelay = Math.random() * .6 + "s";
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 5200);
  }
}

// ---------- padající sníh / květy / bubliny / listí ----------
function castice(ob) {
  const s = $("#snih");
  s.innerHTML = "";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const nahoda = (a, b) => a + Math.random() * (b - a);
  if (ob === "zima") {
    for (let i = 0; i < 28; i++) {
      const v = document.createElement("i");
      const vel = nahoda(2, 6);
      v.style.cssText = `left:${nahoda(0, 100)}vw;width:${vel}px;height:${vel}px;animation-duration:${nahoda(8, 18)}s;animation-delay:-${nahoda(0, 18)}s;opacity:${nahoda(.2, .7)}`;
      v.style.setProperty("--dx", nahoda(-40, 40) + "px");
      s.appendChild(v);
    }
  } else if (ob === "leto") {
    for (let i = 0; i < 16; i++) {
      const v = document.createElement("span");
      v.className = "bub";
      const vel = nahoda(6, 20);
      v.style.cssText = `left:${nahoda(0, 100)}vw;width:${vel}px;height:${vel}px;animation-duration:${nahoda(10, 20)}s;animation-delay:-${nahoda(0, 20)}s;opacity:${nahoda(.35, .8)}`;
      v.style.setProperty("--dx", nahoda(-30, 30) + "px");
      s.appendChild(v);
    }
  } else {
    const sada = ob === "jaro" ? ["🌸", "🌸", "🌸", "🌼", "🌷"] : ["🍂", "🍁", "🍂", "🍁", "🍃"];
    for (let i = 0; i < 14; i++) {
      const v = document.createElement("span");
      v.className = "em";
      v.textContent = sada[i % sada.length];
      v.style.cssText = `left:${nahoda(0, 100)}vw;font-size:${nahoda(12, 22)}px;animation-duration:${nahoda(10, 20)}s;animation-delay:-${nahoda(0, 20)}s;opacity:${nahoda(.45, .85)}`;
      v.style.setProperty("--dx", nahoda(-80, 80) + "px");
      v.style.setProperty("--rot", nahoda(-360, 360) + "deg");
      s.appendChild(v);
    }
  }
}

// věta pod dávkou o zítřku (střídají se po dnech, nic neprozradí)
const ZITRA_TEXTY = [
  "Co tě čeká zítra? <b>Překvapení!</b> 🎁",
  "Zítřejší dávka je zabalená a čeká. 🤫",
  "Nespi moc dlouho, zítra tu něco bude. ⏰",
  "Zítra zase tady? Budu čekat. 🎅",
];
// pozdrav podle denní doby (skutečný čas v telefonu)
function pozdrav() {
  const h = new Date().getHours(), o = esc(NASTAVENI.osloveni);
  if (h >= 4 && h < 10) return `Dobré ráno, ${o}! ☀️`;
  if (h >= 10 && h < 17) return `Ahoj ${o}! 👋`;
  if (h >= 17 && h < 22) return `Krásný večer, ${o}! 🌙`;
  return `Ještě vzhůru, ${o}? 🌟`;
}
// ---------- obrazovky ----------
function hlavicka() {
  const jmeno = NASTAVENI.jmeno === "Romča" ? "Romču" : NASTAVENI.jmeno;
  return `
  <header class="hlava">
    <img src="ikony/ikona-192.png" alt="">
    <div><h1>Přežij rok ${ROK}!</h1><small>Balíček přežití pro ${esc(jmeno)}<span class="obdobi-stitek">${OBDOBI_NAZEV[aktualniObdobi]}</span></small></div>
  </header>`;
}

function postupHTML(p) {
  if (p.rozjezd) {
    const proc = Math.round(p.cislo / ROZJEZD_DNI * 100);
    const zbyva = ROZJEZD_DNI - p.cislo + 1;
    return `
    <section class="postup">
      <div class="postup-radek"><span>Zahřívací kolo <b>${p.cislo}</b>/${ROZJEZD_DNI}</span><span>start mise za <b>${zbyva} ${zbyva === 1 ? "den" : zbyva < 5 ? "dny" : "dní"}</b></span></div>
      <div class="pruh"><span style="width:${proc}%"></span></div>
    </section>`;
  }
  const prezito = Math.max(0, Math.min(POCET_DNI, p.cislo));
  const proc = Math.round(prezito / POCET_DNI * 100);
  return `
  <section class="postup">
    <div class="postup-radek"><span>Den <b>${prezito}</b> z ${POCET_DNI}</span><span>přežito <b>${proc} %</b></span></div>
    <div class="pruh"><span style="width:${proc}%"></span></div>
  </section>`;
}

function obrazovkaDnes() {
  const d = dnes();
  const j = poradi(d);
  const app = $("#app");

  // Před předáním dárku: odpočet
  if (j < 0) {
    const zbyva = -j;
    app.innerHTML = hlavicka() + santaBar(d, "Ho ho ho! Už se nemůžu dočkat, až to začne!") + `
      <section class="darek-wrap">
        <div class="darek"><div class="krabice"></div><div class="stuha-v"></div><div class="viko"></div><div class="stuha-h"></div><div class="masle">🎀</div></div>
        <p>Balíček přežití se otevře <b>${START.getDate()}. ${MESICE_2[START.getMonth()]}</b>.</p>
        <div class="odpocet">${zbyva}</div>
        <p>${zbyva === 1 ? "den" : zbyva < 5 ? "dny" : "dní"} do rozbalení 🎁</p>
      </section>
      <article class="karta">
        <div class="karta-hlava"><span class="stitek special">🍪 Ochutnávka</span></div>
        <div class="karta-telo">
          <h3>Na zahřátí</h3>
          <p class="text">Malý bizarní fakt na Vánoce: sobi mají oči, které v létě svítí zlatě a v zimě modře. Mění se jim tak, aby líp viděli v polární tmě. Sobí noční vidění, co ty na to? 🦌✨</p>
        </div>
        <div class="karta-pata"><span class="podpis">${santaSVG(obdobi(d), "mini")}${podpisText()}</span></div>
      </article>`;
    return;
  }

  // Po konci roku: všechno odemčené
  if (j >= ROZVRH.length) {
    const p = ROZVRH[ROZVRH.length - 1];
    app.innerHTML = hlavicka() + postupHTML(p) + santaBar(d, "Mise splněna! Jsem na tebe pyšný. 🏆") + kartaHTML(p) +
      `<p class="zitra">Celý rok si můžeš kdykoli projít v <b>Kalendáři</b>.</p>`;
    return;
  }

  const p = ROZVRH[j];
  const zitra = ROZVRH[j + 1];
  const zitraTxt = !zitra
    ? `Zítra začíná rok ${ROK + 1}. Zvládla jsi to! 🥂`
    : zitra.cislo === 1 && !zitra.rozjezd
      ? `Zítra startuje <b>ostrá mise Přežij rok ${ROK}!</b> 🚀`
      : zitra.typ === "special" && !zitra.chybi ? `Zítra tě čeká <b>něco speciálního</b> ⭐` : ZITRA_TEXTY[j % ZITRA_TEXTY.length];

  if (!stav.otevreno[p.klic]) {
    app.innerHTML = hlavicka() + postupHTML(p) + santaBar(d) + `
      <section class="darek-wrap">
        <div class="darek" id="darek"><div class="krabice"></div><div class="stuha-v"></div><div class="viko"></div><div class="stuha-h"></div><div class="masle">🎀</div></div>
        <h2>${j === 0 ? `Ahoj ${esc(NASTAVENI.osloveni)}! 🎉` : pozdrav()}</h2>
        <p>Dnešní dávka přežití je připravená.<br>${hezkeDatum(d)}</p>
        <button class="tlacitko" id="rozbalit">Rozbalit 🎁</button>
      </section>`;
    $("#rozbalit").onclick = () => {
      $("#darek").classList.add("otvira");
      $("#rozbalit").disabled = true;
      stav.otevreno[p.klic] = 1; uloz();
      zaznam(`/rozbaleno/${p.klic}`, "Rozbalila: " + popisDavky(p));
      setTimeout(() => {
        konfety(p.final ? 120 : 36);
        vykresliDnes(p, d, zitraTxt);
      }, 650);
    };
    return;
  }
  vykresliDnes(p, d, zitraTxt);
}

function vykresliDnes(p, d, zitraTxt) {
  $("#app").innerHTML = hlavicka() + postupHTML(p) + santaBar(d) + kartaHTML(p) + `<p class="zitra">${zitraTxt}</p>`;
}

function obrazovkaKalendar() {
  const di = poradi(dnes());
  let html = hlavicka() + `<h2 class="nadpis-sekce">📅 Kalendář přežití</h2>`;
  const mesice = [];
  for (const p of ROZVRH) {
    const k = p.datum.getFullYear() * 12 + p.datum.getMonth();
    if (!mesice.length || mesice[mesice.length - 1].k !== k) mesice.push({ k, dny: [] });
    mesice[mesice.length - 1].dny.push(p);
  }
  for (const { dny } of mesice) {
    const m = dny[0].datum.getMonth(), r = dny[0].datum.getFullYear();
    const prvni = (dny[0].datum.getDay() + 6) % 7; // pondělí = 0
    const nazev = r !== ROK ? `${MESICE[m]} ${r} · zahřívací kolo` : MESICE[m];
    html += `<section class="mesic"><h3>${nazev}</h3>
      <div class="dny-hlava">${["Po","Út","St","Čt","Pá","So","Ne"].map(x => `<span>${x}</span>`).join("")}</div>
      <div class="dny">${"<div class='den prazdny'></div>".repeat(prvni)}`;
    for (const p of dny) {
      const idx = poradi(p.datum);
      const odem = idx <= di;
      const tridy = ["den", odem ? "" : "zamceno", idx === di ? "dnes" : "", odem && !stav.otevreno[p.klic] ? "neotevreno" : ""].join(" ");
      html += `<button class="${tridy}" ${odem ? `data-den="${idx}"` : "disabled"} aria-label="${p.datum.getDate()}. ${MESICE_2[m]}">
        <span class="em">${odem ? typInfo(p).ikona : "🔒"}</span>${p.datum.getDate()}</button>`;
    }
    html += `</div></section>`;
  }
  $("#app").innerHTML = html;
  $("#app").querySelectorAll("[data-den]").forEach(b => b.onclick = () => otevriDen(+b.dataset.den));
  const dnesBtn = $("#app .den.dnes");
  if (dnesBtn) dnesBtn.scrollIntoView({ block: "center" });
}

function otevriDen(idx) {
  const p = ROZVRH[idx];
  zaznam(`/kalendar/${p.klic}`, "Otevřela z kalendáře: " + popisDavky(p));
  stav.otevreno[p.klic] = 1; uloz();
  const m = document.createElement("div");
  m.className = "modal";
  m.innerHTML = `<div class="obal">${kartaHTML(p)}<button class="zavrit">Zavřít ✕</button></div>`;
  m.onclick = e => {
    if (e.target === m || e.target.classList.contains("zavrit")) {
      m.remove();
      if (aktualni === "kalendar") obrazovkaKalendar();
      if (aktualni === "oblibene") obrazovkaOblibene();
    }
  };
  document.body.appendChild(m);
}

const MNOZNE = { bizar: "Fakta a bizáry", kviz: "Kvízy", video: "Videa", tip: "Tipy", motivace: "Motivace", vzkaz: "Vzkazy", special: "Speciální dny" };
let filtrOblibenych = "vse";
function nahledPolozky(p) {
  const t = typInfo(p);
  const q = otazkyKvizu(p);
  const nadpis = p.typ === "kviz" ? q[0].otazka : p.titulek || t.nazev;
  const text = (p.typ === "kviz" ? q.slice(1).map(x => x.otazka).join(" · ") : p.text) || "";
  return { nadpis, text: text.replace(/\s+/g, " ") };
}
function obrazovkaOblibene() {
  const vse = ROZVRH.filter(p => stav.oblibene.includes(p.klic)).sort((a, b) => b.datum - a.datum);
  let html = hlavicka() + `<h2 class="nadpis-sekce">❤️ Oblíbené${vse.length ? ` <small class="pocet">${vse.length}</small>` : ""}</h2>`;
  if (!vse.length) {
    $("#app").innerHTML = html + `<div class="prazdno"><div style="font-size:54px">🤍</div><p>Zatím tu nic není.<br>Když se ti nějaká dávka líbí, klepni na srdíčko a uloží se sem.</p></div>`;
    return;
  }
  const pocty = {};
  for (const p of vse) pocty[p.typ] = (pocty[p.typ] || 0) + 1;
  if (filtrOblibenych !== "vse" && !pocty[filtrOblibenych]) filtrOblibenych = "vse";
  const typy = Object.keys(TYPY).filter(t => pocty[t]);
  if (typy.length > 1) {
    html += `<div class="filtry">
      <button class="filtr ${filtrOblibenych === "vse" ? "on" : ""}" data-filtr="vse">Vše <span>${vse.length}</span></button>
      ${typy.map(t => `<button class="filtr ${filtrOblibenych === t ? "on" : ""}" data-filtr="${t}">${TYPY[t].ikona} ${MNOZNE[t]} <span>${pocty[t]}</span></button>`).join("")}
    </div>`;
  }
  const vyber = filtrOblibenych === "vse" ? vse : vse.filter(p => p.typ === filtrOblibenych);
  html += `<div class="seznam-radku">` + vyber.map(p => {
    const t = typInfo(p);
    const { nadpis, text } = nahledPolozky(p);
    const ikona = p.video
      ? `<span class="ik nahl" style="background-image:url(https://i.ytimg.com/vi/${p.video.id}/mqdefault.jpg)">▶</span>`
      : `<span class="ik">${t.ikona}</span>`;
    return `<button class="radek" data-den="${poradi(p.datum)}">${ikona}
      <span class="stred"><span class="nad">${esc(nadpis)}</span><span class="nah">${esc(text)}</span></span>
      <span class="dat">${p.datum.getDate()}. ${p.datum.getMonth() + 1}.</span></button>`;
  }).join("") + `</div><p class="zitra">Klepni na dávku a otevře se celá. Srdíčkem ji z oblíbených zase odebereš.</p>`;
  $("#app").innerHTML = html;
  $("#app").querySelectorAll("[data-filtr]").forEach(b => b.onclick = () => { filtrOblibenych = b.dataset.filtr; obrazovkaOblibene(); });
  $("#app").querySelectorAll(".radek").forEach(b => b.onclick = () => otevriDen(+b.dataset.den));
}

// ---------- intro ----------
let instalacniVyzva = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); instalacniVyzva = e; });
const jeIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const jeNainstalovana = matchMedia("(display-mode: standalone)").matches || navigator.standalone;

function introSlidy() {
  const o = esc(NASTAVENI.osloveni);
  const celkem = ROZJEZD_DNI + POCET_DNI;
  const instal = jeNainstalovana
    ? `<p>Appku už máš na ploše. Paráda, jsi připravená! ✅</p>`
    : jeIOS
      ? `<div class="krok">1. V Safari klepni na <b>Sdílet</b> (čtvereček se šipkou ⬆️, v novějším iOS ho najdeš pod <b>⋯</b>)</div>
         <div class="krok">2. Vyber <b>Přidat na plochu</b></div>
         <div class="krok">3. Klepni na <b>Přidat</b>. Hotovo, appka je na ploše jako každá jiná. 🎉</div>`
      : `<div class="krok">1. V prohlížeči Chrome klepni vpravo nahoře na <b>⋮</b></div>
         <div class="krok">2. Vyber <b>Přidat na plochu</b> nebo <b>Nainstalovat aplikaci</b></div>
         <div class="krok">3. Potvrď. Hotovo, appka je na ploše jako každá jiná. 🎉</div>
         <p style="margin-top:14px"><button class="tlacitko svetle skryte" id="instalovat">📲 Nainstalovat teď</button></p>`;
  return [
    `${santaSVG(aktualniObdobi)}
     <h2>Ahoj ${o}!</h2>
     <p>Právě se díváš do appky, která je <b>jen pro tebe</b>.</p>
     <p>Je to dárek od tvého Secret Santy na téma <b>Přežij rok ${ROK}!</b></p>`,
    `<div class="velke">🛟</div>
     <h2>Tvůj balíček přežití</h2>
     <p>Každý den se tu odemkne <b>jedna nová dávka</b> něčeho dobrého. Něco, co ti den aspoň trochu zlepší.</p>
     <p>Do Silvestra běží <b>zahřívací kolo</b>, 1. ledna startuje <b>ostrá mise</b> a potrvá celý rok ${ROK}. Celkem ${celkem} malých překvapení. Nejde to ošidit: zítřek se otevře až zítra. 😉</p>`,
    `<div class="velke">🎁</div>
     <h2>Každý den překvapení</h2>
     <p>Nikdy nevíš, co tě čeká. Typy se míchají a žádný nepřijde dva dny po sobě.</p>
     <ul>
       <li>🤯 Fakta a bizáry</li>
       <li>🧩 Kvízy</li>
       <li>🎬 Videa</li>
       <li>🛟 Tipy na přežití</li>
       <li>🔋 Motivace, myšlenky a afirmace</li>
       <li>💌 Vzkazy od tvého Santy</li>
       <li>⭐ A na výjimečné dny něco speciálního</li>
     </ul>`,
    `<div class="velke">🐣☀️🍂</div>
     <h2>Appka se mění s rokem</h2>
     <p>Na jaře rozkvete, v létě se ohřeje a na podzim zrezaví. A tvůj Santa se pokaždé převleče. Schválně, v čem ho uvidíš na jaře?</p>`,
    `<div class="velke">❤️</div>
     <h2>Nic ti neuteče</h2>
     <p>Když nějaký den nestihneš, nevadí. V <b>Kalendáři</b> si můžeš otevřít všechny dny, které už proběhly.</p>
     <p>A co se ti líbí, si ulož <b>srdíčkem</b> do Oblíbených. Třeba myšlenku, ke které se chceš vrátit, nebo video, které chceš pustit dětem.</p>`,
    `<div class="velke">📲</div>
     <h2>Přidej si mě na plochu</h2>
     ${instal}`,
  ];
}

function zobrazIntro(odZacatku = true) {
  const slidy = introSlidy();
  let k = 0;
  const el = document.createElement("div");
  el.className = "intro";
  el.innerHTML = `<div class="intro-slidy" id="slidy"></div><div class="tecky" id="tecky"></div>
    <div class="intro-tlacitka"><button class="tlacitko svetle" id="zpet">←</button><button class="tlacitko" id="dal">Dál →</button></div>`;
  document.body.appendChild(el);
  const kresli = () => {
    el.querySelector("#slidy").innerHTML = `<div class="slide">${slidy[k]}</div>`;
    el.querySelector("#tecky").innerHTML = slidy.map((_, j) => `<i class="${j === k ? "on" : ""}"></i>`).join("");
    el.querySelector("#zpet").style.display = k ? "" : "none";
    el.querySelector("#dal").textContent = k === slidy.length - 1 ? "Jdeme na to! 🚀" : "Dál →";
    const ib = el.querySelector("#instalovat");
    if (ib && instalacniVyzva) {
      ib.classList.remove("skryte");
      ib.onclick = async () => { instalacniVyzva.prompt(); await instalacniVyzva.userChoice; instalacniVyzva = null; ib.classList.add("skryte"); };
    }
  };
  el.querySelector("#zpet").onclick = () => { if (k) { k--; kresli(); } };
  el.querySelector("#dal").onclick = () => {
    if (k < slidy.length - 1) { k++; kresli(); return; }
    el.remove(); stav.introVideno = 1; uloz();
    if (odZacatku) zaznam("/intro-dokonceno", "Prošla intro");
    if (odZacatku) konfety(30);
    prepni("dnes");
  };
  let sx = null;
  el.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
  el.addEventListener("touchend", e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (dx < -50 && k < slidy.length - 1) { k++; kresli(); }
    if (dx > 50 && k > 0) { k--; kresli(); }
  });
  kresli();
}

// ---------- navigace ----------
let aktualni = "dnes";
function prepni(v) {
  if (v === "intro") { zobrazIntro(false); return; }
  aktualni = v;
  document.querySelectorAll("#menu button").forEach(b => b.classList.toggle("aktivni", b.dataset.v === v));
  window.scrollTo(0, 0);
  ({ dnes: obrazovkaDnes, kalendar: obrazovkaKalendar, oblibene: obrazovkaOblibene })[v]();
}
document.querySelectorAll("#menu button").forEach(b => b.onclick = () => prepni(b.dataset.v));

// když appka zůstane otevřená přes půlnoc, po návratu se obnoví
let posledniDen = klic(dnes());
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && klic(dnes()) !== posledniDen) {
    posledniDen = klic(dnes()); aplikujObdobi(); prepni(aktualni);
  }
});

aplikujObdobi();
prepni("dnes");
if (!stav.introVideno) zobrazIntro(true);

// statistika: otevření apky, návraty a kliknutí na video / zdroj
zaznam("/otevreni", "Otevřela apku");
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") zaznam("/navrat", "Vrátila se do apky"); });
document.addEventListener("click", e => {
  const a = e.target.closest("a.video, a.zdroj");
  if (!a) return;
  const p = ROZVRH.find(x => x.klic === a.dataset.klic);
  if (p) zaznam(`/${a.classList.contains("video") ? "video" : "zdroj"}/${p.klic}`, (a.classList.contains("video") ? "Pustila video: " : "Četla zdroj: ") + popisDavky(p));
});

// ---------- aktualizace: nová verze se stáhne sama ----------
// Při otevření a při každém návratu do apky se zkontroluje, jestli se soubory
// na serveru nezměnily. Když ano, apka se tiše obnoví.
const SLEDOVANE = ["index.html", "dny.js", "obsah.js", "app.js", "rozvrh.js", "santa.js"];
let otiskVerze = null, kontrolaBezi = false;
async function zjistiOtisk() {
  const texty = await Promise.all(SLEDOVANE.map(f =>
    fetch(`${f}?kontrola=${Date.now()}`, { cache: "no-store" }).then(r => { if (!r.ok) throw 0; return r.text(); })));
  let h = 0;
  for (const t of texty) for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
  return String(h);
}
async function zkontrolujAktualizaci() {
  if (kontrolaBezi || location.protocol === "file:" || !navigator.onLine) return;
  kontrolaBezi = true;
  try {
    const novy = await zjistiOtisk();
    if (otiskVerze === null) otiskVerze = novy;
    else if (novy !== otiskVerze && !document.querySelector(".modal, .intro")) {
      try { sessionStorage.setItem("prezijObnova", "-" + Date.now()); } catch {}
      location.reload();
      return;
    }
  } catch { /* bez internetu nebo chyba serveru: zkusí se příště */ }
  kontrolaBezi = false;
  if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {});
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") zkontrolujAktualizaci(); });
window.addEventListener("online", zkontrolujAktualizaci);
setInterval(zkontrolujAktualizaci, 30 * 60 * 1000);
setTimeout(zkontrolujAktualizaci, 1500);


if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}

// Tajné přepnutí „Santova zařízení“ (vyřadí ze statistik i nainstalovanou apku na ploše,
// která má na iPhonu vlastní úložiště): 5× rychle klepnout na ikonu v záhlaví.
(() => {
  let n = 0, t = 0;
  document.addEventListener("click", e => {
    if (!e.target.closest(".hlava img")) return;
    const ted = Date.now(); n = ted - t < 800 ? n + 1 : 1; t = ted;
    if (n < 5) return;
    n = 0;
    try {
      if (localStorage.getItem("prezijSanta")) { localStorage.removeItem("prezijSanta"); alert("Santa režim vypnut: toto zařízení se zase počítá do statistik."); }
      else { localStorage.setItem("prezijSanta", "1"); alert("🎅 Santa režim zapnut: toto zařízení se nepočítá do statistik."); }
    } catch {}
  });
})();
