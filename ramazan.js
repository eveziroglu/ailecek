/* Sürüm etiketi: node surum.mjs ile güncellenir; index.html ile aynı olmalı. */
const RAMAZAN_SURUM = "20261222-2124";
/* ============ RAMAZAN: MAHYA ============
   Her iftardan sonra beş dakika: sohbet, sofra oyunu, akşamın sözü, yarının iyiliği ve bir kandil.
   Her akşam mahyanın bir harfi yanar; yedi akşamda minareler arasına bir kelime yazılır.
   İlkeler: Kimseye "oruçlu muydun?" diye sorulmaz. Kaçan akşam kaybolmaz, sonra yakılır; zincir ve ceza yoktur.
   Ayet ve hadisler yayından önce bir hoca tarafından kontrol edilmelidir. */
const MAHYALAR = [
  { yazi: "RAMAZAN", ad: "Hoş geldin Ramazan" },
  { yazi: "BEREKET", ad: "Bereket haftası" },
  { yazi: "AİLECEK", ad: "Aile haftası" },
  { yazi: "SELÂMET", ad: "Huzur haftası" }
];
const RAMAZAN_SOZ = {
  davet: "Hayırlı Ramazanlar! Minarelerin arasına kandillerle yazı yazılır; adı mahyadır. Biz de her akşam bir harfini yakalım.",
  yol: "İşte mahyamız! Her akşam birlikte oynuyor, bir harfini daha yakıyoruz.",
  sohbet: "Önce sofranın en küçüğü konuşsun, sonra herkes.",
  kandil: "Şimdi harfimizi yakma zamanı. Herkes parmağını uzatsın!",
  yandi: "Maşallah! Bu akşamın harfi yandı.",
  hafta: "Maşallah! Yedi harf tamam, mahyamız yazıldı!"
};
/* oyun.tur: say (süreli sayaç), soru (on soruluk tahmin), ritim (davul taklidi) */
const RAMAZAN_AKSAMLAR = [
  { gun: 1, ad: "Hoş geldin", e: "🌙", color: "--cini",
    sohbet: "Ramazan'ın en çok neyini özledin?",
    oyun: { tur: "say", ad: "Sofradan Say", e: "🍲", nasil: ["Hepiniz aynı takımdasınız.", "Süre başlayınca sırayla değil, aklına gelen söyler.", "Her cevapta büyük düğmeye dokunun."],
      istek: "Ramazan deyince aklınıza ne geliyor?", sure: 45, hedef: 12 },
    nas: { tur: "ayet", text: "Ramazan ayı, insanlara yol gösteren Kur'an'ın indirildiği aydır.", ref: "Bakara Suresi, 185" },
    iyilik: "Yarın iftar sofrasını birlikte kurun. Herkes bir şey taşısın." },
  { gun: 2, ad: "Niyet", e: "💚", color: "--zumrut",
    sohbet: "Bu Ramazan ailece neye niyet edelim?",
    oyun: { tur: "soru", ad: "İçimden Tuttum", e: "🤫", nasil: ["Bir kişi sofradaki bir şeyi içinden tutar.", "Diğerleri yalnızca “evet” ya da “hayır” denecek sorular sorar.", "Her soruda düğmeye dokunun. On soruda bulun!"], hak: 10 },
    nas: { tur: "hadis", text: "Ameller niyetlere göredir.", ref: "Buhârî, Bed'ü'l-vahy 1; Müslim, İmâre 155" },
    iyilik: "Yarın bir işe başlamadan önce niyetini içinden söyle: Bunu kimi sevindirmek için yapıyorum?" },
  { gun: 3, ad: "Sahur", e: "🥁", color: "--lale",
    sohbet: "Sahurda en sevdiğin yemek ne? Seni kim, nasıl uyandırsın?",
    oyun: { tur: "ritim", ad: "Davulcu", e: "🥁", nasil: ["Davulcu bir ritim çalar, herkes dinler.", "Sonra hep birlikte masaya hafifçe vurarak aynısını çalın.", "Ritim her turda biraz uzar."] },
    nas: { tur: "hadis", text: "Sahur yapın, çünkü sahurda bereket vardır.", ref: "Buhârî, Savm 20; Müslim, Sıyâm 45" },
    iyilik: "Yarın evden birine uyanınca güzel bir söz söyle." }
];
/* Davulcu ritimleri: 1 kalın vuruş (düm), 2 ince vuruş (tek), 0 es */
const DAVUL_RITIM = [[1, 0, 2, 2], [1, 2, 0, 1, 2], [1, 1, 0, 2, 2, 1], [1, 0, 2, 2, 1, 0, 2, 1]];

const RZ = (() => {
  const TOPLAM = MAHYALAR.length * 7;
  let onizle = 0; /* #ramazan adresi: Ramazan dışında ilk akşamları denemek için; kandiller kaydedilmez */
  let deneme = {};
  const simdi = () => window.__tarih ? new Date(window.__tarih) : new Date();
  const bugun = () => { if (onizle) return onizle; const h = hicri(simdi()); return h && h.ay === 9 ? h.gun : 0; };
  /* Her Ramazan yeni bir mahya: kayıt, Ramazan'ın miladi yılıyla tutulur */
  const yil = () => String(simdi().getFullYear());
  const yanan = () => onizle ? deneme : ((P.rz ||= {})[yil()] ||= {});
  const aksam = n => RAMAZAN_AKSAMLAR.find(x => x.gun === n);
  const harf = n => n <= TOPLAM ? [...MAHYALAR[Math.floor((n - 1) / 7)].yazi][(n - 1) % 7] : "★";
  const acik = () => !!bugun() && RAMAZAN_AKSAMLAR.length > 0;
  /* Takvimler bir gün oynayabilir: yarının akşamı da açılabilir */
  const acilir = n => !!aksam(n) && n <= bugun() + 1;
  const siradaki = () => { const b = bugun(), y = yanan(); if (aksam(b) && !y[b]) return b; const e = RAMAZAN_AKSAMLAR.find(x => x.gun <= b && !y[x.gun]); return e ? e.gun : 0; };

  /* ---------- Mahya çizimi: 5x7 kandil harfleri, şapka ve nokta için üstte iki sıra ---------- */
  const H = {
    R: "11110 10001 10001 11110 10100 10010 10001", A: "01110 10001 10001 11111 10001 10001 10001", M: "10001 11011 10101 10101 10001 10001 10001", Z: "11111 00001 00010 00100 01000 10000 11111",
    N: "10001 11001 10101 10101 10011 10001 10001", B: "11110 10001 10001 11110 10001 10001 11110", E: "11111 10000 10000 11110 10000 10000 11111", K: "10001 10010 10100 11000 10100 10010 10001",
    T: "11111 00100 00100 00100 00100 00100 00100", S: "01111 10000 10000 01110 00001 00001 11110", V: "10001 10001 10001 10001 10001 01010 00100", L: "10000 10000 10000 10000 10000 10000 11111",
    C: "01111 10000 10000 10000 10000 10000 01111", "İ": "01110 00100 00100 00100 00100 00100 01110", "Â": "01110 10001 10001 11111 10001 10001 10001", Y: "10001 10001 01010 00100 00100 00100 00100"
  };
  const UST = { "İ": [[2, -2]], "Â": [[1, -1.5], [2, -2.4], [3, -1.5]] };
  const noktalar = h => [...(UST[h] || []), ...H[h].split(" ").flatMap((s, y) => [...s].flatMap((c, x) => c === "1" ? [[x, y]] : []))];
  function minare(x) {
    return `<g fill="#0a1033"><path d="M${x - 9} 250V104h18v146z"/><path d="M${x - 14} 128h28l-4 8h-20zM${x - 13} 176h26l-4 8h-18z"/><path d="M${x - 9} 104L${x} 58l9 46z"/><path d="M${x - 1} 60v-12h2v12z"/></g><circle cx="${x}" cy="45" r="3" fill="#ffd35c"/>
      <g fill="#ffd977"><circle cx="${x - 10}" cy="126" r="1.8"/><circle cx="${x}" cy="126" r="1.8"/><circle cx="${x + 10}" cy="126" r="1.8"/><circle cx="${x - 9}" cy="174" r="1.8"/><circle cx="${x}" cy="174" r="1.8"/><circle cx="${x + 9}" cy="174" r="1.8"/></g>`;
  }
  /* yanik: [0..6] içinden yanan harfler; yeni: bu an yanan harf */
  function mahya(yazi, yanik, yeni = -1, simdiki = -1) {
    const L = [...yazi], a = 6.7, w = L.length * 6 * a - a, x0 = 195 - w / 2 + a / 2 - 1, egri = x => 26 * (1 - ((x - 195) / 150) ** 2);
    const harfler = L.map((h, i) => {
      const on = yanik.includes(i), c = on ? "yanik" : i === simdiki ? "bekler" : "";
      return `<g class="kandiller ${c} ${i === yeni ? "yeni" : ""}">${on ? `<circle cx="${x0 + i * 6 * a + 2 * a}" cy="${102 + egri(x0 + i * 6 * a + 2 * a)}" r="34" fill="url(#mhale)"/>` : ""}${noktalar(h).map(([x, y], j) => { const X = x0 + (i * 6 + x) * a, Y = 80 + y * a * 1.08 + egri(x0 + (i * 6 + 2) * a); return `<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="2.5" style="animation-delay:${i === yeni ? (j * .045).toFixed(2) : -(j * .37 + i).toFixed(2)}s"/>`; }).join("")}</g>`;
    }).join("");
    let z = 11; const r = () => (z = z * 16807 % 2147483647) / 2147483647;
    return `<svg class="mahya" viewBox="0 0 390 250" role="img" aria-label="Mahya: ${yazi}. Yanan harf: ${yanik.length}/${L.length}"><defs>
      <linearGradient id="mgok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1038"/><stop offset=".7" stop-color="#2b3486"/><stop offset="1" stop-color="#6a4a8c"/></linearGradient>
      <radialGradient id="mhale"><stop offset="0" stop-color="#ffd35c" stop-opacity=".34"/><stop offset="1" stop-color="#ffd35c" stop-opacity="0"/></radialGradient></defs>
      <rect width="390" height="250" fill="url(#mgok)"/>${[...Array(46)].map(() => `<circle cx="${(r() * 390).toFixed(0)}" cy="${(r() * 150).toFixed(0)}" r="${(.5 + r() * .9).toFixed(1)}" fill="#fff" opacity="${(.3 + r() * .5).toFixed(2)}"/>`).join("")}
      <path d="M0 232Q60 214 130 226T270 222T390 230V250H0Z" fill="#141b4d"/>
      <g fill="#0a1033"><path d="M118 250v-28q0-6 6-6h142q6 0 6 6v28z"/><path d="M145 218a50 44 0 0 1 100 0z"/><path d="M104 226a20 17 0 0 1 40 0zM246 226a20 17 0 0 1 40 0z"/><path d="M194 176v-10h2v10z"/></g><circle cx="195" cy="163" r="3" fill="#ffd35c"/>
      <g fill="#ffd977" opacity=".9"><path d="M160 250v-13a6 6 0 0 1 12 0v13zM189 250v-15a6 6 0 0 1 12 0v15zM218 250v-13a6 6 0 0 1 12 0v13z"/></g>
      ${minare(24)}${minare(366)}
      <path d="M28 62Q195 ${62 + 30} 362 62" fill="none" stroke="#8f98d8" stroke-width="1.2" opacity=".7"/><path d="M28 126Q195 ${126 + 62} 362 126" fill="none" stroke="#8f98d8" stroke-width="1.2" opacity=".7"/>
      ${harfler}</svg>`;
  }
  const haftaYanik = hf => [...Array(7)].map((_, i) => i).filter(i => yanan()[hf * 7 + i + 1]);

  /* ---------- Mahya ekranı ---------- */
  let hafta = null;
  function yol(h) {
    closeSheet(); G = null; AKIS.yer("mahya");
    if (!acik()) { toast("🌙", "Ramazan", "Mahya Ramazan'ın ilk akşamı açılır"); return screenHome(); }
    const b = bugun(), s = siradaki(); hafta = h != null && h !== "" ? +h : Math.min(3, Math.floor((Math.max(1, s || b) - 1) / 7));
    const M = MAHYALAR[hafta], n = Object.keys(yanan()).length, line = n ? RAMAZAN_SOZ.yol : RAMAZAN_SOZ.davet;
    render(`
      <section class="mahya-kart">${mahya(M.yazi, haftaYanik(hafta), -1, s && Math.floor((s - 1) / 7) === hafta ? (s - 1) % 7 : -1)}
        <div class="mahya-alt"><b>${esc(M.ad)}</b><span>${haftaYanik(hafta).length}/7 harf</span></div></section>
      <div class="mahya-haftalar" role="group" aria-label="Haftalar">${MAHYALAR.map((m, i) => `<button data-act="rz-hafta" data-arg="${i}" aria-pressed="${i === hafta}">${i + 1}. hafta</button>`).join("")}</div>
      ${guide(line)}
      ${s ? `<button class="ak-btn ak-btn--kandil ak-btn--lg ak-btn--pulse" data-act="rz-aksam" data-arg="${s}">🪔 ${s === b ? "Bu akşamın" : `${s}. akşamın`} kandilini yak</button>`
        : `<p class="small bold center mahya-not">${aksam(b) ? "Bu akşamın harfi yandı. Yarın iftardan sonra görüşürüz!" : "Bu akşamın oyunu hazırlanıyor."}</p>`}
      <div class="aksamlar">${[...Array(7)].map((_, i) => { const g = hafta * 7 + i + 1, x = aksam(g), y = yanan()[g], a = acilir(g);
        return `<button class="aksam ${y ? "yandi" : ""} ${g === b ? "bugun" : ""}" data-act="rz-aksam" data-arg="${g}" ${a ? "" : "disabled"} aria-label="${g}. akşam${x ? ", " + esc(x.ad) : ""}${y ? ", yandı" : a ? "" : ", kapalı"}"><i>${harf(g)}</i><span><small>${g}. akşam${g === b ? " · Bugün" : ""}</small><b>${x ? esc(x.ad) : "Yakında"}</b></span></button>`; }).join("")}</div>
      <p class="small bold center mahya-not">Bir akşamı kaçırdınız mı? Sorun değil, kandilini istediğiniz gün yakabilirsiniz.</p>`, line);
  }

  /* ---------- Bir akşam: beş adım ---------- */
  let A = null;
  const ADIM = ["Sohbet", "Oyun", "Söz", "İyilik", "Kandil"];
  function ac(n) {
    n = +n; if (!acilir(n)) return yol();
    A = { n, x: aksam(n), adim: 0 }; closeSheet(); AKIS.yer("aksam", n); sfx.flip(); AKIS.uyanik(); ciz();
  }
  const ileri = (yazi, cls = "ak-btn--kandil") => `<button class="ak-btn ${cls} ak-btn--lg" data-act="rz-ileri">${yazi}</button>`;
  function kart(ic, soz) {
    const { x, n, adim } = A;
    render(`<div class="aksam-yol" aria-label="${adim + 1}. adım: ${ADIM[adim]}">${ADIM.map((a, i) => `<span class="${i < adim ? "on" : i === adim ? "now" : ""}"><i></i>${a}</span>`).join("")}</div>
      <section class="ak-card ak-card--game center ${onFor(x.color)}" style="--c:var(${x.color})"><header class="ak-card__head"><span class="ak-card__title"><span class="ak-card__ico">${x.e}</span>${n}. akşam · ${esc(x.ad)}</span></header>${ic}</section>`, soz);
  }
  function ciz() {
    const { x, n, adim } = A, o = x.oyun;
    if (adim === 0) kart(`<span class="mega bounce">🫖</span><p class="q-text">${esc(x.sohbet)}</p><span class="ak-chip">${RAMAZAN_SOZ.sohbet}</span>${ileri("Konuştuk")}`, { text: `${x.sohbet} ${RAMAZAN_SOZ.sohbet}`, ai: [x.sohbet, RAMAZAN_SOZ.sohbet] });
    else if (adim === 1) kart(`${AKIS.madalya(o.e, x.color)}<h2 class="oyun-adi">${esc(o.ad)}</h2><ol class="nasil-liste">${o.nasil.map(s => `<li>${esc(s)}</li>`).join("")}</ol><button class="ak-btn ak-btn--kandil ak-btn--lg ak-btn--pulse" data-act="rz-oyna">Hazırız</button>`, { text: `${o.ad}! ${o.nasil.join(" ")}`, ai: [`${o.ad}!`, ...o.nasil] });
    else if (adim === 2) kart(`<span class="mega">📖</span><span class="ak-label">${x.nas.tur === "ayet" ? "Kur'an'dan" : "Peygamberimiz (s.a.v.) buyurdu"}</span><blockquote>“${esc(x.nas.text)}”<cite>${esc(x.nas.ref)}</cite></blockquote>${ileri("Devam")}`, x.nas.tur === "ayet" ? x.nas.text : "Peygamberimiz s.a.v. buyurdu: " + x.nas.text);
    else if (adim === 3) kart(`<span class="mega bounce">🤝</span><span class="ak-label">Yarının iyiliği</span><p class="q-text">${esc(x.iyilik)}</p>${ileri("Niyet ettik")}`, x.iyilik);
    else kandil();
  }
  function kandil() {
    const { n } = A, hf = Math.floor((n - 1) / 7), y = haftaYanik(hf), i = (n - 1) % 7;
    if (yanan()[n]) return yandi(false);
    render(`<section class="mahya-kart">${mahya(MAHYALAR[hf].yazi, y, -1, i)}</section>
      ${guide(RAMAZAN_SOZ.kandil)}
      <button class="kandil-yak" data-act="rz-yak" aria-label="${harf(n)} harfini yak"><i>${harf(n)}</i><b>Dokunun ve yakın</b></button>`, RAMAZAN_SOZ.kandil);
  }
  function yandi(yeni) {
    const { n } = A, hf = Math.floor((n - 1) / 7), y = haftaYanik(hf), tam = y.length === 7, line = tam ? RAMAZAN_SOZ.hafta : RAMAZAN_SOZ.yandi;
    render(`<section class="mahya-kart parlak">${mahya(MAHYALAR[hf].yazi, y, yeni ? (n - 1) % 7 : -1)}<div class="mahya-alt"><b>${tam ? esc(MAHYALAR[hf].ad) : `${harf(n)} harfi yandı`}</b><span>${y.length}/7 harf</span></div></section>
      ${guide(line, { noSpeak: true })}
      ${yeni ? `<div class="ak-chips"><span class="ak-chip">🌱 Bahçenize bir fidan dikildi</span></div>` : ""}
      <button class="ak-btn ak-btn--kandil ak-btn--lg" data-act="rz-yol">Mahyamıza bak</button><button class="link mahya-not" data-act="home">Ana sayfa</button>`, line);
  }
  function yak() {
    if (!A || yanan()[A.n]) return; yanan()[A.n] = Date.now();
    if (!onizle) { saveP(); grow(1); checkBadges(); }
    sfx.win(); yandi(true); later(() => confetti(26), 700);
  }

  /* ---------- Sofra oyunları ---------- */
  const OYUN = {
    say() {
      const o = A.x.oyun; A.sayi = 0; A.kalan = o.sure;
      kart(`<p class="q-text">${esc(o.istek)}</p><div class="rz-sure" id="rz-sure">${o.sure}</div><button class="counter" id="rz-say" data-act="rz-say"><b>0</b><span>/ ${o.hedef} · her cevapta dokun</span></button><div id="rz-son"></div>`, o.istek);
      const tik = () => { A.kalan--; const el = document.getElementById("rz-sure"); if (!el) return; el.textContent = A.kalan; if (A.kalan <= 5 && A.kalan > 0) sfx.tick(); if (A.kalan > 0) return later(tik, 1000);
        document.getElementById("rz-say").disabled = true; bitti(A.sayi >= o.hedef ? `Maşallah! ${A.sayi} cevap buldunuz.` : `${A.sayi} cevap buldunuz. Elinize sağlık!`, A.sayi >= o.hedef); };
      later(tik, 1000);
    },
    soru() {
      A.hak = A.x.oyun.hak;
      kart(`<p class="q-text">Tutan kişi sofradan bir şey seçti mi? Sorular başlasın!</p><button class="counter" id="rz-say" data-act="rz-soru"><b>${A.hak}</b><span>soru kaldı · her soruda dokun</span></button>
        <button class="ak-btn ak-btn--zumrut" style="align-self:center" data-act="rz-bildik">✓ Bildik!</button><div id="rz-son"></div>`, "Sorular başlasın!");
    },
    ritim() {
      A.tur ??= 0; const r = DAVUL_RITIM[A.tur];
      kart(`<span class="ak-label">Ritim ${A.tur + 1}/${DAVUL_RITIM.length}</span><div class="ritim" id="ritim">${r.map(v => `<i class="${v === 1 ? "dum" : v === 2 ? "tek" : "es"}"></i>`).join("")}</div>
        <p class="ritim-soz" id="ritim-soz">Dinleyin…</p>${soundOn ? "" : `<p class="small muted bold">Telefonun efekt sesleri kapalı. Büyük nokta “düm”, küçük nokta “tek”.</p>`}<div class="btn-row"><button class="ak-btn ak-btn--ghost" data-act="rz-dinle">Tekrar dinle</button><button class="ak-btn ak-btn--zumrut" data-act="rz-calindi">Çaldık!</button></div><div id="rz-son"></div>`);
      later(cal, 700);
    }
  };
  function vur(v) { if (!audio()) return; if (v === 1) { tone(112, .3, "sine", 0, .5, 58); tone(190, .06, "triangle", 0, .14, 90); } else tone(430, .07, "triangle", 0, .24, 300); }
  function cal() {
    const el = document.getElementById("ritim"), s = document.getElementById("ritim-soz"); if (!el || A.caliyor) return; A.caliyor = true; const r = DAVUL_RITIM[A.tur], v = [...el.children]; s.textContent = "Dinleyin…";
    r.forEach((x, i) => later(() => { v.forEach((e, j) => e.classList.toggle("vur", j === i)); if (x) vur(x); }, i * 400));
    later(() => { A.caliyor = false; v.forEach(e => e.classList.remove("vur")); s.textContent = "Şimdi sıra sizde! Masaya vurun."; }, r.length * 400 + 150);
  }
  function calindi() {
    if (A.caliyor) return; A.tur++; if (A.tur < DAVUL_RITIM.length) { sfx.ok(); return OYUN.ritim(); }
    A.tur = DAVUL_RITIM.length - 1; document.querySelectorAll("[data-act=rz-dinle],[data-act=rz-calindi]").forEach(b => b.remove()); const s = document.getElementById("ritim-soz"); if (s) s.remove(); bitti("Maşallah! Bütün mahalle sahura kalktı.", true);
  }
  function bitti(yazi, iyi) {
    const el = document.getElementById("rz-son"); if (!el || el.innerHTML) return; clearTimers(); if (iyi) { confetti(18); sfx.win(); } else sfx.pop();
    el.className = "stack center"; el.style.width = "100%"; el.innerHTML = `<p class="q-text belir">${esc(yazi)}</p>${ileri("Devam")}`; el.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  const saySoru = () => { if (!A || A.hak <= 0) return; A.hak--; sfx.pop(); document.querySelector("#rz-say b").textContent = A.hak; if (!A.hak) { document.getElementById("rz-say").disabled = true; bildikSil(); bitti("On soru bitti! Tutan kişi cevabı söylesin.", false); } };
  const bildikSil = () => { const b = document.querySelector("[data-act=rz-bildik]"); if (b) b.remove(); };

  const actions = {
    "rz-yol": () => yol(), "rz-hafta": h => yol(h), "rz-aksam": ac,
    "rz-ileri": () => { if (!A) return yol(); A.adim++; A.tur = undefined; A.caliyor = false; sfx.flip(); ciz(); },
    "rz-oyna": () => { if (A) OYUN[A.x.oyun.tur](); }, "rz-yak": yak,
    "rz-say": () => { if (!A || A.kalan <= 0) return; A.sayi++; sfx.pop(); document.querySelector("#rz-say b").textContent = A.sayi; },
    "rz-soru": saySoru, "rz-bildik": () => { bildikSil(); document.getElementById("rz-say").disabled = true; bitti(`Maşallah! ${A.x.oyun.hak - A.hak || 1}. soruda buldunuz.`, true); A.hak = 0; },
    "rz-dinle": () => { if (!A.caliyor) cal(); }, "rz-calindi": calindi
  };
  function onizleme(n = 3) { onizle = n; deneme = {}; yol(); }
  const olay = () => acik() ? `<button class="olay olay--mahya" data-act="rz-yol">🪔 ${siradaki() ? "Mahyanın harfini yakın" : `Mahyamız · ${bugun()}. akşam`}</button>` : "";
  const lines = () => [Object.values(RAMAZAN_SOZ), "Sorular başlasın!", RAMAZAN_AKSAMLAR.map(x => [x.sohbet, `${x.oyun.ad}!`, x.oyun.nasil, x.oyun.istek, x.nas.tur === "ayet" ? x.nas.text : "Peygamberimiz s.a.v. buyurdu: " + x.nas.text, x.iyilik])].flat(Infinity).filter(Boolean);
  return { acik, yol, ac, olay, onizleme, lines, mahya, bugun, actions };
})();
