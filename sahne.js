/* ============ SAHNE ============
   Oyunun görsel dünyası: yaşayan ana sahne, resimli yolculuk haritası, üç boyutlu simgeler,
   yıldız geçişi, ortam sesleri ve aile seviyesi.
   Simgeler: resim/ (Fluent Emoji, MIT). Metinlerdeki simgeler ekrana gelirken kendiliğinden resme döner;
   resmi olmayan simge olduğu gibi kalır. İnsan figürü, peygamber, melek ve kutsal kavram resmedilmez. */
const SAHNE_SURUM = "20261222-2019";

const SAHNE = (() => {
  /* ---------- Üç boyutlu simgeler ---------- */
  const kod = e => [...e].filter(c => c !== "\uFE0F").map(c => c.codePointAt(0).toString(16)).join("-");
  const yol = e => { const k = kod(e); return RESIMLER.has(k) ? `resim/${k}.webp` : ""; };
  /* SVG içinde kullanılacak simge */
  const rs = (e, x, y, b, ek = "") => `<image href="${yol(e)}" x="${x}" y="${y}" width="${b}" height="${b}" ${ek}/>`;
  const DESEN = /(?:[\u{1F300}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF\u23E9-\u23FA]\uFE0F?(?:\u200D[\u{1F300}-\u{1FAFF}\u2600-\u27BF]\uFE0F?)*)/gu;
  const ATLA = "script,style,textarea,option,select,input,title,svg";
  function resimle(kok) {
    if (kok.nodeType === 3) return degistir(kok);
    if (kok.nodeType !== 1 || kok.closest(ATLA)) return;
    const w = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT), l = [];
    while (w.nextNode()) l.push(w.currentNode);
    l.forEach(degistir);
  }
  function degistir(n) {
    const t = n.nodeValue; DESEN.lastIndex = 0;
    if (!t || !DESEN.test(t) || !n.parentElement || n.parentElement.closest(ATLA)) return;
    DESEN.lastIndex = 0; /* matchAll kaldığı yerden başlar; test() onu ilerletir */
    const f = document.createDocumentFragment(); let i = 0, var_ = false;
    for (const m of t.matchAll(DESEN)) {
      const y = yol(m[0]); if (!y) continue; var_ = true;
      if (m.index > i) f.append(t.slice(i, m.index));
      const im = new Image(); im.className = "rs"; im.alt = m[0]; im.draggable = false; im.decoding = "sync";
      im.onerror = () => im.replaceWith(document.createTextNode(m[0]) ); im.dataset.e = m[0]; im.src = y;
      f.append(im); i = m.index + m[0].length;
    }
    if (!var_) return; if (i < t.length) f.append(t.slice(i)); n.replaceWith(f);
  }
  const izle = () => { resimle(document.body); new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeName !== "IMG" && n.isConnected) resimle(n); }))).observe(document.body, { childList: true, subtree: true }); };
  /* İnternetsiz kullanım için resimler boş zamanda önbelleğe alınır */
  const RESIM_DEPO = "ailecek-resim-1";
  async function onYukle() {
    if (!("caches" in window) || !("serviceWorker" in navigator) || (navigator.connection || {}).saveData) return;
    try {
      await navigator.serviceWorker.ready; await new Promise(r => setTimeout(r, 2500));
      const c = await caches.open(RESIM_DEPO), var_ = new Set((await c.keys()).map(r => r.url.split("/").pop())), l = [...RESIMLER].filter(k => !var_.has(k + ".webp"));
      while (l.length) await Promise.all(l.splice(0, 10).map(k => c.add(`resim/${k}.webp`).catch(() => {})));
    } catch (e) {}
  }

  /* ---------- Günün vakti ---------- */
  function vakit() {
    const s = window.__saat ?? new Date().getHours() + new Date().getMinutes() / 60;
    return s < 5 ? "gece" : s < 8 ? "sabah" : s < 17 ? "gunduz" : s < 20 ? "aksam" : "gece";
  }
  const GOK = {
    sabah: ["#7cb7e8", "#ffd9b8", "#ffe9cf"], gunduz: ["#4fb2f2", "#a5dcfb", "#e3f6ff"],
    aksam: ["#33307f", "#c0587f", "#ffb36b"], gece: ["#0c1240", "#25307f", "#5661b3"]
  };
  const YER_RENK = {
    sabah: { dag: "#9fb3d6", tepe: "#7fc09a", cayir: ["#8fd17c", "#4fa35c"], isik: 0 }, gunduz: { dag: "#8fc0e6", tepe: "#6cc286", cayir: ["#8edb6b", "#3f9f55"], isik: 0 },
    aksam: { dag: "#7a4f8c", tepe: "#4c6f7a", cayir: ["#6fa860", "#2f6e4c"], isik: 1 }, gece: { dag: "#2c3a86", tepe: "#22566a", cayir: ["#3f8a63", "#174a44"], isik: 1 }
  };

  /* ---------- Aile seviyesi: bahçedeki fidan sayısıyla büyür ---------- */
  const SEVIYE = [[0, "Tohum"], [10, "Filiz"], [30, "Fidan"], [60, "Genç ağaç"], [100, "Ağaç"], [160, "Koru"], [240, "Bahçe"], [340, "Vaha"], [460, "Orman"], [600, "Ulu çınar"]];
  function seviye(n = gardenTotal) {
    let i = 0; while (i + 1 < SEVIYE.length && n >= SEVIYE[i + 1][0]) i++;
    const a = SEVIYE[i][0], b = SEVIYE[i + 1] && SEVIYE[i + 1][0];
    return { no: i + 1, ad: SEVIYE[i][1], oran: b ? (n - a) / (b - a) : 1, kalan: b ? b - n : 0, sonra: b ? SEVIYE[i + 1][1] : "" };
  }

  /* ---------- Ana sahne: bizim bahçe ---------- */
  const NAR = [[62, 352], [104, 340], [84, 372], [48, 384], [120, 372], [72, 400], [104, 404], [36, 364], [132, 398], [88, 326], [56, 416], [118, 424], [30, 402], [142, 372], [68, 334], [96, 356], [44, 342], [126, 350], [80, 424], [110, 386], [52, 368], [138, 414], [24, 384], [90, 388]];
  const CICEK = ["🌻", "🌸", "🌺", "🌼", "🌿", "🌻", "🌸", "🍀"];
  const BAHCE = [[232, 540], [262, 556], [296, 538], [330, 552], [362, 536], [22, 590], [58, 606], [94, 590], [246, 590], [282, 604], [318, 588], [354, 602], [-14, 560], [388, 570], [122, 612], [-20, 614], [404, 612], [214, 566], [306, 572], [40, 566]];
  const selvi = (x, y, h, c) => `<path d="M${x} ${y}c${-h * .2} ${-h * .2} ${-h * .16} ${-h * .75} 0 ${-h}c${h * .16} ${h * .25} ${h * .2} ${h * .8} 0 ${h}z" fill="${c}"/>`;
  const levha = (x, y, yazi, w) => `<g class="levha"><rect x="${x - w / 2}" y="${y}" width="${w}" height="27" rx="13.5" fill="#fff"/><rect x="${x - w / 2}" y="${y}" width="${w}" height="27" rx="13.5" fill="none" stroke="#e8a013" stroke-width="2.5"/><text x="${x}" y="${y + 18.5}" text-anchor="middle">${yazi}</text></g>`;
  const dokun = (act, ad, ic, bolge) => `<g class="nokta-g" role="button" tabindex="0" data-act="${act}" aria-label="${ad}"><rect x="${bolge[0]}" y="${bolge[1]}" width="${bolge[2]}" height="${bolge[3]}" fill="transparent"/>${ic}</g>`;
  function yildizlar(n, w, h, x0 = 0, y0 = 0) { let s = "", r = 7; const z = () => (r = r * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) s += `<circle class="parla" cx="${(x0 + z() * w).toFixed(1)}" cy="${(y0 + z() * h).toFixed(1)}" r="${(.7 + z() * 1.4).toFixed(1)}" style="animation-delay:${(-z() * 4).toFixed(1)}s"/>`; return `<g fill="#fff3cf">${s}</g>`; }
  const bulut = (x, y, o, cls = "") => `<g class="bulut ${cls}" fill="#fff" opacity="${o}"><ellipse cx="${x}" cy="${y}" rx="42" ry="13"/><circle cx="${x - 14}" cy="${y - 9}" r="15"/><circle cx="${x + 10}" cy="${y - 13}" r="20"/></g>`;

  function ev(isikli, n) {
    const P6 = [[222, 372], [262, 372], [302, 372], [222, 424], [306, 424]];
    const pen = P6.map(([x, y], i) => { const on = isikli && i < Math.max(2, n); return `<g><path d="M${x} ${y + 32}v-18a11 11 0 0 1 22 0v18z" fill="${on ? "url(#isik)" : "#7fa9c9"}"/>${on ? `<path d="M${x} ${y + 32}v-18a11 11 0 0 1 22 0v18z" fill="#ffc94d" class="pencere"/>` : ""}<path d="M${x + 11} ${y + 3}v29M${x} ${y + 18}h22" stroke="#8a5a34" stroke-width="2"/><path d="M${x - 3} ${y + 33}h28" stroke="#a87043" stroke-width="5" stroke-linecap="round"/>${rs("🌸", x - 1, y + 25, 10)}${rs("🌸", x + 12, y + 25, 10)}</g>`; }).join("");
    return `<ellipse cx="274" cy="482" rx="104" ry="13" fill="#0b2a2a" opacity=".3"/>
      <path d="M212 402h124v78H212z" fill="url(#duvar)"/><path d="M203 356h142v52H203z" fill="url(#duvar2)"/>
      <path d="M203 404h142l-9 10H212z" fill="#8a5a34"/><path d="M212 414h124v5H212z" fill="#000" opacity=".12"/>
      ${[216, 240, 308, 332].map(x => `<path d="M${x} 356v48" stroke="#a87043" stroke-width="3"/>`).join("")}
      <path d="M190 360L274 296l84 64z" fill="url(#cati)"/><path d="M190 360h168l-6 8H196z" fill="#6d2a2c"/>
      ${[[250, 316, 48], [232, 330, 84], [214, 344, 120]].map(([x, y, w]) => `<path d="M${x} ${y}q${w / 8} 7 ${w / 4} 0t${w / 4} 0t${w / 4} 0t${w / 4} 0" fill="none" stroke="#7c2e30" stroke-width="2" opacity=".6"/>`).join("")}
      <path d="M312 300h16v34l-16-12z" fill="#9b4a3c"/><path d="M309 296h22v7h-22z" fill="#7c2e30"/>
      <path class="duman" d="M320 292c-9-10 8-15 0-27c-7-10 7-14 2-24" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".35"/>
      ${pen}<path d="M259 480v-38a15 15 0 0 1 30 0v38z" fill="#7a4626"/><path d="M263 480v-37a11 11 0 0 1 22 0v37z" fill="#96592f"/><circle cx="281" cy="462" r="2.4" fill="#ffd977"/>
      <path d="M253 481h42v6h-42z" fill="#c9b48f"/>${isikli ? `<path d="M252 487L236 540h78l-16-53z" fill="#ffd977" opacity=".16"/>` : ""}`;
  }
  function narAgaci(n) {
    const g = Math.min(n, NAR.length), once = lastFruitCount == null ? g : lastFruitCount; lastFruitCount = n;
    return `<ellipse cx="86" cy="505" rx="62" ry="10" fill="#0b2a2a" opacity=".3"/>
      <path d="M76 508c4-32 0-52-16-76l12-6c8 12 12 20 14 28c2-14 8-26 20-38l10 8c-16 20-20 48-14 84z" fill="url(#govde)"/>
      <g class="sallan"><circle cx="52" cy="390" r="36" fill="#23784f"/><circle cx="122" cy="392" r="38" fill="#23784f"/><circle cx="86" cy="402" r="42" fill="#2a8757"/><circle cx="86" cy="356" r="44" fill="url(#yaprak)"/><circle cx="50" cy="372" r="28" fill="url(#yaprak)"/><circle cx="122" cy="370" r="29" fill="url(#yaprak)"/>
      ${NAR.slice(0, g).map(([x, y], i) => `<g class="${i >= once ? "yeni-nar" : ""}"><circle cx="${x}" cy="${y}" r="8" fill="url(#nar)"/><path d="M${x - 3.5} ${y - 7}l1.5-4 2 2.4 2-2.4 1.5 4z" fill="#8f1f2b"/><circle cx="${x - 2.6}" cy="${y - 2.6}" r="1.9" fill="#fff" opacity=".6"/></g>`).join("")}</g>`;
  }
  /* İyilik ekranındaki ağaç: ana sahnedekinin aynısı */
  const agac = n => `<svg class="agac" viewBox="8 304 158 216" role="img" aria-label="Nar ağacı, ${n} nar"><defs><linearGradient id="govde" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a26b3e"/><stop offset="1" stop-color="#60391f"/></linearGradient><radialGradient id="yaprak" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#8ddc7c"/><stop offset="1" stop-color="#23784f"/></radialGradient><radialGradient id="nar" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff7a70"/><stop offset="1" stop-color="#b8202f"/></radialGradient></defs>${narAgaci(n)}</svg>`;
  function anaSahne() {
    const v = vakit(), R = YER_RENK[v], gece = v === "gece", isik = R.isik, oz = ozelGun(), sen = oz && !oz.cuma;
    const cizgi = gardenTotal ? BAHCE.slice(0, Math.min(BAHCE.length, Math.ceil(gardenTotal / 2))) : [];
    const kk = KK.unlocked(), ampul = [...Array(9)].map((_, i) => { const t = i / 8, x = 128 + t * 78, y = 388 + Math.sin(t * Math.PI) * 24 - t * 22; return [x, y]; });
    return `<div class="dunya" data-vakit="${v}" style="--g1:${GOK[v][0]};--g2:${GOK[v][1]};--g3:${GOK[v][2]}" >
    <svg viewBox="0 0 390 760" preserveAspectRatio="xMidYMax meet" role="group" aria-label="Bahçemiz">
      <defs>
        <linearGradient id="cayir" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${R.cayir[0]}"/><stop offset=".55" stop-color="${R.cayir[1]}"/><stop offset="1" stop-color="${R.cayir[1]}"/></linearGradient>
        <linearGradient id="duvar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${isik ? "#e9cfa6" : "#fff3dc"}"/><stop offset="1" stop-color="${isik ? "#b98e76" : "#ecd3ab"}"/></linearGradient>
        <linearGradient id="duvar2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${isik ? "#f5dcb4" : "#fffaf0"}"/><stop offset="1" stop-color="${isik ? "#c49a80" : "#f3dfbd"}"/></linearGradient>
        <linearGradient id="cati" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e06a4e"/><stop offset="1" stop-color="#97323a"/></linearGradient>
        <linearGradient id="govde" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a26b3e"/><stop offset="1" stop-color="#60391f"/></linearGradient>
        <linearGradient id="yolr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6dfae"/><stop offset="1" stop-color="#d9b475"/></linearGradient>
        <radialGradient id="yaprak" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${isik ? "#5cb878" : "#8ddc7c"}"/><stop offset="1" stop-color="#23784f"/></radialGradient>
        <radialGradient id="nar" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff7a70"/><stop offset="1" stop-color="#b8202f"/></radialGradient>
        <radialGradient id="isik"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#ffb52e"/></radialGradient>
        <radialGradient id="hale"><stop offset="0" stop-color="#fff2b8" stop-opacity=".55"/><stop offset="1" stop-color="#fff2b8" stop-opacity="0"/></radialGradient>
      </defs>
      ${isik ? yildizlar(gece ? 90 : 36, 990, gece ? 460 : 250, -300, -180) : ""}
      ${gece || v === "aksam" ? `<circle cx="182" cy="262" r="80" fill="url(#hale)"/>${rs("🌙", 154, 233, 58, 'class="suzul"')}` : `<circle cx="182" cy="262" r="105" fill="url(#hale)"/>${rs("☀️", 148, 228, 68, 'class="don"')}`}
      ${bulut(40, 238, gece ? .1 : .8)}${bulut(400, 268, gece ? .08 : .7, "b2")}${bulut(-160, 200, gece ? .1 : .8)}${bulut(560, 210, gece ? .1 : .7, "b2")}
      <path d="M-300 352L-190 268L-110 318L-20 250L62 322L140 272L230 330L330 262L420 326L510 276L690 350V520H-300Z" fill="${R.dag}"/>
      <path d="M-300 382Q-150 306 10 356T300 338T690 366V560H-300Z" fill="${R.tepe}"/>
      <g fill="${gece ? "#16314f" : v === "aksam" ? "#3c3a63" : "#5d9f8e"}"><path d="M158 346v-16a14 14 0 0 1 28 0v16zM170 316h4v-7h-4zM194 346v-48l3-10 3 10v48z"/><path d="M130 348v-14l9-8 9 8v14zM112 350v-11l8-7 8 7v11zM-60 356v-14l10-8 10 8v14zM-34 354v-10l8-7 8 7v10z"/></g>
      ${isik ? `<g fill="#ffd977"><rect x="137" y="337" width="4" height="5"/><rect x="118" y="342" width="4" height="4"/><rect x="170" y="334" width="4" height="7" rx="2"/><rect x="-52" y="345" width="4" height="5"/></g>` : ""}
      ${[[8, 392, 50], [-24, 400, 64], [-120, 396, 70], [-90, 402, 50], [372, 390, 66], [398, 398, 48], [470, 398, 74], [530, 404, 54], [610, 400, 70]].map(a => selvi(...a, gece ? "#15504e" : v === "aksam" ? "#2c5a55" : "#2f8a5c")).join("")}
      <path d="M-300 440Q-120 398 60 428T370 426T690 420V1100H-300Z" fill="url(#cayir)"/>
      <path d="M262 486C250 528 330 548 288 590C246 632 110 640 120 760L300 760C300 690 360 640 340 590C326 552 300 530 290 486Z" fill="url(#yolr)"/>
      <path d="M120 760C112 700 150 664 200 640" fill="none" stroke="#fff" stroke-width="3" opacity=".25"/>
      ${dokun("ailemiz", "Ailemizin evi", ev(isik, family.length), [190, 290, 170, 200])}
      <path d="M128 388Q166 426 206 366" fill="none" stroke="#2b2146" stroke-width="2"/>${ampul.map(([x, y], i) => `<g>${isik ? `<circle cx="${x}" cy="${y + 6}" r="13" fill="url(#hale)"/>` : ""}<circle class="${isik ? "ampul" : ""}" style="animation-delay:${-i * .4}s" cx="${x}" cy="${y + 6}" r="4.6" fill="${["#ffd35c", "#ff8f70", "#7fe0d0"][i % 3]}"/></g>`).join("")}
      ${sen ? `${rs("🪔", 262, 270, 26)}` : ""}
      ${dokun("iyilik-ac", "Nar ağacımız", narAgaci(fruitTotal()) + levha(86, 508, `Nar ağacı · ${fruitTotal()}`, 118), [14, 310, 146, 226])}
      <g class="bitkiler">${cizgi.map(([x, y], i) => rs(CICEK[i % CICEK.length], x - 15, y - 26, 30 + i % 3 * 4, `class="sallan" style="animation-delay:${-i * .6}s"`)).join("")}</g>
      ${dokun("gun-sorusu", "Günün sorusu", `<ellipse cx="186" cy="574" rx="42" ry="8" fill="#0b2a2a" opacity=".28"/><path d="M160 552v22M212 552v22" stroke="#6d4325" stroke-width="6" stroke-linecap="round"/><ellipse cx="186" cy="551" rx="42" ry="13" fill="#8a5a34"/><ellipse cx="186" cy="547" rx="42" ry="13" fill="#c98d56"/><path d="M146 547a40 11 0 0 0 80 0" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="6 5" opacity=".7"/>${rs("🫖", 164, 510, 40, 'class="cay"')}${rs("🍵", 200, 528, 21)}${rs("🍵", 149, 529, 20)}` + levha(186, 580, "Günün sorusu", 110) + (gunBitti() ? "" : `<circle class="nabiz" cx="239" cy="582" r="7" fill="#e0454f" stroke="#fff" stroke-width="2.5"/>`), [130, 504, 116, 106])}
      ${kk ? dokun("kk-kitap", "Kâinat Kitabı", `<ellipse cx="346" cy="536" rx="28" ry="6" fill="#0b2a2a" opacity=".28"/>${rs("🔭", 316, 482, 58)}` + levha(346, 540, "Kâinat", 70), [306, 476, 84, 94]) : ""}
      ${gece ? `<g fill="#ffe98a">${[[40, 560], [150, 480], [360, 470], [250, 520], [110, 620], [320, 610], [-60, 520], [470, 540]].map(([x, y], i) => `<circle class="ates" cx="${x}" cy="${y}" r="2.4" style="animation-delay:${-i * 1.3}s"/>`).join("")}</g>` : v === "gunduz" || v === "sabah" ? `${rs("🦋", 226, 506, 20, 'class="ucus"')}` : ""}
    </svg></div>`;
  }

  /* ---------- Hüdhüd'e dokununca: sevinir, kâinattan doğru bir bilgi söyler ---------- */
  let sonBilgi = -1;
  function hudhud() {
    const l = HAYRET.filter(h => h.d && h.s.length < 75); let i; do i = Math.floor(Math.random() * l.length); while (i === sonBilgi && l.length > 1); sonBilgi = i;
    const b = document.querySelector(".ana__soz .ak-bubble"); if (!b) return;
    b.innerHTML = `<small>Biliyor muydunuz?</small>${esc(l[i].s)}`; b.classList.remove("belir"); void b.offsetWidth; b.classList.add("belir");
    sfx.pop(); happy(); kusSesi(); say({ text: `Biliyor muydunuz? ${l[i].s}`, ai: [l[i].s] });
  }

  /* ---------- Bahçemizin resmi: ailenin kendi bahçesi, isim olmadan paylaşılabilir bir kart ---------- */
  async function bahceKarti() {
    const W = 1080, H = 1350, d = document.createElement("div"); d.innerHTML = anaSahne();
    const s = d.querySelector("svg"); s.querySelectorAll(".levha,.nabiz").forEach(e => e.remove());
    s.setAttribute("xmlns", "http://www.w3.org/2000/svg"); s.setAttribute("viewBox", "-20 122 430 537.5"); s.setAttribute("width", W); s.setAttribute("height", H); s.setAttribute("preserveAspectRatio", "xMidYMid slice");
    const veri = {}; await Promise.all([...new Set([...s.querySelectorAll("image")].map(i => i.getAttribute("href")))].filter(Boolean).map(async u => { const b = await (await fetch(u)).blob(); veri[u] = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }); }));
    s.querySelectorAll("image").forEach(i => { const u = veri[i.getAttribute("href")]; u ? i.setAttribute("href", u) : i.remove(); });
    const im = new Image(); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(s)); await im.decode();
    const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, H * .7);
    GOK[vakit()].forEach((r, i) => g.addColorStop(i / 2, r)); x.fillStyle = g; x.fillRect(0, 0, W, H); x.drawImage(im, 0, 0, W, H);
    const yazi = (t, y, b, k = 700, r = "#fff") => { x.font = `${k} ${b}px "Baloo 2", sans-serif`; x.textAlign = "center"; x.fillStyle = r; x.shadowColor = "#0008"; x.shadowBlur = 16; x.fillText(t, W / 2, y); x.shadowBlur = 0; };
    const v = seviye(); yazi("Bizim bahçemiz", 128, 92, 800); yazi(`${v.no}. seviye · ${v.ad}`, 200, 50, 700, "#ffe08a");
    x.fillStyle = "#101644"; x.beginPath(); x.roundRect(60, H - 172, W - 120, 124, 62); x.fill();
    const L = [`${gardenTotal} fidan`, `${fruitTotal()} gizli iyilik`, `${landsDone()} durak`]; x.font = '700 42px "Baloo 2", sans-serif'; x.fillStyle = "#fff"; x.textAlign = "center"; x.fillText(L.join("   ·   "), W / 2, H - 112);
    x.font = '700 30px "Baloo 2", sans-serif'; x.fillStyle = "#ffd35c"; x.fillText("Ailecek · ailece iyilik oyunu", W / 2, H - 68);
    return new Promise(r => c.toBlob(r, "image/png"));
  }
  async function bahcePaylas(_, b) {
    if (b) b.disabled = true;
    try {
      const blob = await bahceKarti(), f = new File([blob], "bahcemiz.png", { type: "image/png" });
      const indir = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast("🌳", "Kaydedildi", "Bahçenizin resmi indirildi"); };
      if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia("(pointer: coarse)").matches) await navigator.share({ files: [f], title: "Bizim bahçemiz" }).catch(e => { if (e.name !== "AbortError") indir(); });
      else indir();
    } catch (e) { toast("🌱", "Olmadı", "Resim hazırlanamadı, yeniden deneyin"); }
    if (b) b.disabled = false;
  }

  /* ---------- Günün sorusu: her gün konuşulunca bahçeye bir fidan ---------- */
  const gunKimlik = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const gunBitti = () => store.get("gunFidan", "") === gunKimlik();
  function gunSorusu() {
    const oz = ozelGun(), ram = oz && oz.ramazan && !gunKaydir, q = ram ? oz.soru : gununSorusu(), bitti = gunBitti();
    document.getElementById("sheet-root").innerHTML = `<div class="sheet-bg" data-act="close-sheet"><div class="sheet ak soru-sayfa" role="dialog" aria-modal="true" aria-label="Günün sorusu">
      <div class="sheet-ust"><h2>${ram ? "🌙 İftar sofrası sorusu" : "🫖 Günün sorusu"}</h2><button class="icon-btn" data-act="close-sheet" aria-label="Kapat">✕</button></div>
      <p class="q-text" id="gunun-soru">${esc(q)}</p>
      <div class="btn-row"><button class="ak-btn ak-btn--ghost" data-act="gun-oku">🔈 Dinle</button><button class="ak-btn ak-btn--ghost" data-act="gun-baska">🎲 Başka soru</button></div>
      ${bitti ? `<p class="small bold muted center">Bugünün fidanını diktiniz. Yarın yeni bir soru var.</p>` : `<button class="ak-btn ak-btn--zumrut ak-btn--lg" data-act="gun-konustuk">🌱 Konuştuk, fidanı dik</button>`}
    </div></div>`; say(q);
  }
  function gunKonustuk() { if (gunBitti()) return; store.set("gunFidan", gunKimlik()); closeSheet(); grow(1); confetti(20); screenHome(); }

  /* ---------- Resimli harita: aşağıdan yukarı tırmanan yol ---------- */
  const BOLGE = {
    sukur: { yer: ["#b9d957", "#7fb342"], sus: [["🌾", 20, 60, 62], ["🌾", 66, 84, 54], ["🌻", 300, 30, 56], ["🌻", 340, 62, 48], ["🐝", 262, 14, 26], ["🧺", 306, 104, 46]] },
    sabir: { yer: ["#f6dfa0", "#e6bf72"], deniz: 1, sus: [["⛵", 40, 34, 74], ["🐬", 150, 48, 44], ["🌴", 318, 22, 72], ["🐢", 296, 112, 38], ["🐳", 104, 6, 40]] },
    merhamet: { yer: ["#9be08d", "#55b56e"], sus: [["🌳", 14, 6, 84], ["🐑", 86, 88, 44], ["🌸", 300, 40, 44], ["🌺", 340, 84, 40], ["🕊️", 280, 6, 40], ["🐑", 300, 108, 36]] },
    dogruluk: { yer: ["#8fcf9f", "#3f9a78"], dag: 1, sus: [["🏔️", 8, -26, 118], ["🌲", 312, 16, 62], ["🌲", 344, 52, 54], ["🌲", 100, 78, 44], ["🦅", 270, -14, 40]] },
    paylasma: { yer: ["#ffd9a0", "#eda95e"], sus: [["🏘️", 10, 10, 92], ["🍞", 98, 98, 34], ["🧺", 308, 92, 46], ["🍎", 350, 74, 30], ["🏠", 306, 4, 76], ["🎈", 266, -10, 36]] },
    aile: { yer: ["#a5e0a0", "#5cb377"], sus: [["🏡", 12, 0, 104], ["🐈", 104, 98, 38], ["🌳", 316, 4, 78], ["🌼", 296, 100, 36], ["🌼", 344, 112, 30]] },
    temizlik: { yer: ["#a8ecdc", "#4fb7ad"], deniz: 2, sus: [["🫧", 26, 10, 60], ["🪣", 84, 80, 48], ["💧", 326, 14, 42], ["🫧", 318, 84, 46], ["🌿", 280, 36, 40]] },
    final: { yer: ["#4a57b5", "#27307c"], gece: 1, sus: [["🪔", 24, 40, 56], ["🪔", 310, 40, 56], ["✨", 92, 12, 40], ["✨", 268, 12, 40], ["🌙", 306, -46, 46]] }
  };
  const VADI_SUS = [["🌾", "🪺", "🌿"], ["🌸", "🦋", "🌺"], ["📖", "🌲", "🏔️"], ["🌵", "🏜️", "🪨"], ["🌳", "🍃", "🐚"], ["✨", "🌙", "🌊"], ["🍂", "🪵", "☁️"]];
  const VADI_YER = [["#7fa7d8", "#4d6fb4"], ["#d98fb0", "#a5557f"], ["#7fc0b6", "#3f857f"], ["#d9b378", "#a87a45"], ["#8fc08a", "#4c8a5f"], ["#7f8fe0", "#4650a8"], ["#a59ad0", "#6a5aa0"]];
  /* o: { duraklar: [{ id, ad, ico, acik, simdi, yildiz, bolge }], act, final: { ad, ico, acik, simdi, id, not }, baslik, oran, ek } */
  function harita(o) {
    const n = o.duraklar.length, H1 = 196, UST = 128, ALT = 150, H = UST + (n + 1) * H1 + ALT;
    const L = [...o.duraklar, { ...o.final, son: true }], xs = i => [195, 118, 268, 128, 262, 116, 258, 195][i % 8];
    const yy = i => H - ALT - i * H1 - H1 / 2 + 24, N = L.map((d, i) => [i === n ? 195 : xs(i), yy(i)]);
    const egri = m => N.slice(0, m).map(([x, y], i) => { if (!i) return `M195 ${H}C195 ${H - 60} ${x} ${y + 90} ${x} ${y}`; const [a, b] = N[i - 1]; return `C${a} ${b - 96} ${x} ${y + 96} ${x} ${y}`; }).join("");
    const simdi = L.findIndex(d => d.simdi), kadar = simdi < 0 ? L.length : simdi + 1;
    const bant = L.map((d, i) => {
      const b = o.vadi && !d.son ? { yer: VADI_YER[i % 7], sus: [[VADI_SUS[i % 7][0], 16, 34, 66], [VADI_SUS[i % 7][1], 316, 24, 56], [VADI_SUS[i % 7][2], 300, 92, 48]] } : BOLGE[d.son ? "final" : d.id] || BOLGE.merhamet;
      const ust = yy(i) - H1 / 2 - 22, alt = H + 40, e = i % 2 ? 1 : -1;
      const kenar = `M-400 ${ust + 30}Q-200 ${ust - 22 * e} 0 ${ust + 14}T200 ${ust + 10 * e}T400 ${ust + 14}T800 ${ust + 10}`;
      return { ust, svg: `<g class="${d.acik ? "" : "uzak"}"><linearGradient id="b${i}" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="${b.yer[0]}"/><stop offset="${Math.min(1, 240 / (alt - ust)).toFixed(3)}" stop-color="${b.yer[1]}"/></linearGradient>
        <path d="${kenar}V${alt}H-400Z" fill="url(#b${i})"/><path d="${kenar}" fill="none" stroke="#fff" stroke-width="5" opacity=".35"/>
        ${b.deniz ? `<path d="M-400 ${ust + 74}Q-200 ${ust + 40} 0 ${ust + 62}T210 ${ust + 84}Q250 ${ust + 120} 150 ${ust + 130}T-400 ${ust + 150}Z" fill="${b.deniz === 1 ? "#3aa7dc" : "#7fdcf0"}"/><path class="dalga" d="M-60 ${ust + 96}q15-8 30 0t30 0t30 0M60 ${ust + 114}q15-8 30 0t30 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>` : ""}
        ${b.gece ? yildizlar(40, 800, 150, -200, ust - 100) : ""}
        ${b.sus.map(([e2, x, y, w], j) => yol(e2) ? rs(e2, x, ust + 26 + y, w, `class="${j % 2 ? "sallan" : ""}" style="animation-delay:${-j}s"`) : "").join("")}</g>` };
    });
    const sis = bant.map((b, i) => L[i].acik ? "" : `<g class="sis" style="animation-delay:${-i * 1.7}s">${[[20, 60], [140, 30], [260, 64], [380, 36], [80, 120], [320, 124], [-60, 100], [460, 110]].map(([x, y]) => `<g fill="#fff" opacity=".8"><ellipse cx="${x}" cy="${b.ust + y + 40}" rx="70" ry="24"/><circle cx="${x - 22}" cy="${b.ust + y + 24}" r="24"/><circle cx="${x + 16}" cy="${b.ust + y + 18}" r="31"/></g>`).join("")}</g>`).join("");
    const dur = L.map((d, i) => { const [x, y] = N[i];
      return `<button class="durak ${d.acik ? "" : "kilitli"} ${d.simdi ? "simdi" : ""} ${d.son ? "son" : ""}" style="left:${(x / 3.9).toFixed(2)}%;top:${(y / H * 100).toFixed(3)}%" data-act="${o.act}" data-arg="${d.id}" aria-label="${esc(d.ad)}${d.acik ? "" : " (kilitli)"}">
        ${d.simdi ? `<span class="durak__kus">${BIRD}</span>` : ""}<span class="durak__tas"><span class="durak__ico">${d.acik ? d.ico : "🔒"}</span></span>
        <span class="durak__ad">${esc(d.ad)}</span>${d.yildiz ? `<span class="durak__yildiz">${starStr(d.yildiz)}</span>` : d.simdi && !d.son ? `<span class="durak__oyna">Oyna</span>` : ""}</button>`; }).join("");
    setTimeout(() => { const s = document.querySelector(".durak.simdi") || document.querySelector(".durak.son"); if (s) window.scrollTo(0, s.getBoundingClientRect().top + scrollY - innerHeight * .52); }, 0);
    return `<div class="harita-ust"><b>${o.baslik}</b><span class="journey-bar">${o.duraklar.map(d => `<i class="${d.yildiz ? "on" : d.simdi ? "now" : ""}"></i>`).join("")}</span>${o.ek || ""}</div>
    <section class="harita" style="--oran:${H / 390}"><svg viewBox="0 0 390 ${H}" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="gokh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1240"/><stop offset="1" stop-color="#3a479f"/></linearGradient></defs>
      <rect x="-400" y="-400" width="1200" height="${H}" fill="url(#gokh)"/>${yildizlar(50, 800, 260, -200, -100)}
      ${bant.map(b => b.svg).reverse().join("")}
      <path d="${egri(L.length)}" fill="none" stroke="#7a5a35" stroke-opacity=".35" stroke-width="42" stroke-linecap="round" transform="translate(0 7)"/>
      <path d="${egri(L.length)}" fill="none" stroke="#fff3d6" stroke-width="36" stroke-linecap="round"/>
      <path d="${egri(kadar)}" fill="none" stroke="#ffc247" stroke-width="26" stroke-linecap="round"/>
      <path d="${egri(L.length)}" fill="none" stroke="#c79a55" stroke-opacity=".7" stroke-width="3" stroke-dasharray="3 14" stroke-linecap="round"/>
      ${sis}</svg>${dur}</section>`;
  }

  /* ---------- Seyirciler: sırasını bekleyen aile, oyun kartının arkasında ---------- */
  function seyirci() {
    let el = document.getElementById("seyirci");
    if (!oyunModu() || !G || !G.players) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement("div"); el.id = "seyirci"; el.setAttribute("aria-hidden", "true"); document.body.append(el); }
    const t = G.plan && G.plan[G.i], s = G.asama === "tur" || !G.asama ? t && t.player : null, l = G.players.slice(0, 7);
    const h = l.map(p => `<span class="seyirci__kisi ${s && s.name === p.name ? "sirada" : ""}"><i>${p.av}</i></span>`).join("") + `<span class="seyirci__kus">${BIRD}</span>`;
    if (el.dataset.h !== h) { el.innerHTML = h; el.dataset.h = h; }
  }
  function sevin() { const el = document.getElementById("seyirci"); if (!el) return; el.classList.remove("sevin"); void el.offsetWidth; el.classList.add("sevin"); }

  /* ---------- Yıldız geçişi ---------- */
  let geciste = false, gecisNo = 0;
  /* Geçiş sürerken geri basılırsa açılacak ekran iptal olur */
  const gecisIptal = () => { gecisNo++; };
  function gecis(renk, fn) {
    if (geciste) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return fn();
    geciste = true; const el = document.createElement("div"); el.className = "gecis"; el.style.setProperty("--c", renk || "var(--gece)"); el.innerHTML = "<i></i><b></b>"; document.body.append(el); sfx.flip();
    const no = ++gecisNo;
    setTimeout(() => { try { if (no === gecisNo) fn(); } finally { geciste = false; el.classList.add("ac"); setTimeout(() => el.remove(), 520); } }, 430);
  }

  /* ---------- Ortam sesi: çalgı yok; gece böcekleri, gündüz kuşlar, hafif rüzgâr ---------- */
  let ortamOn = null, ruzgar = null, ot = null;
  const ortamAcik = () => ortamOn ?? (ortamOn = store.get("ortam", true));
  function ortamBasla() {
    if (!ortamAcik() || !soundOn || ruzgar || document.hidden || !audio()) return;
    try {
      const b = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = b.getChannelData(0); let l = 0;
      for (let i = 0; i < d.length; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3 * Math.min(1, i / 4000, (d.length - i) / 4000); }
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; s.loop = true; f.type = "lowpass"; f.frequency.value = 480; g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(.05, ac.currentTime + 2); s.connect(f).connect(g).connect(ac.destination); s.start(); ruzgar = { s, g };
      const cal = () => { if (!ruzgar) return; if (!oyunModu()) vakit() === "gece" ? bocek() : kusSesi(); ot = setTimeout(cal, vakit() === "gece" ? 1500 + Math.random() * 1700 : 2600 + Math.random() * 4200); }; ot = setTimeout(cal, 1200);
    } catch (e) {}
  }
  const oyunModu = () => document.body.dataset.mod === "oyun";
  function bocek() { for (let i = 0; i < 5; i++) tone(4200 + Math.random() * 80, .035, "sine", i * .06, .012); }
  function kusSesi() { const f = 2100 + Math.random() * 900, n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) tone(f, .09, "sine", i * .14, .022, f * (i % 2 ? .82 : 1.25)); }
  function ortamDur() { clearTimeout(ot); if (!ruzgar) return; const r = ruzgar; ruzgar = null; try { r.g.gain.linearRampToValueAtTime(0, ac.currentTime + .4); r.s.stop(ac.currentTime + .5); } catch (e) {} }
  function ortamAyar() { if (ruzgar && (!soundOn || !ortamAcik())) ortamDur(); else ortamBasla(); }
  document.addEventListener("visibilitychange", () => document.hidden ? ortamDur() : ortamBasla());

  const actions = {
    hudhud, "bahce-paylas": bahcePaylas,
    "iyilik-ac": () => AKIS.iyilik(), "gun-sorusu": gunSorusu, "gun-konustuk": gunKonustuk,
    ortam: () => { ortamOn = !ortamAcik(); store.set("ortam", ortamOn); ortamAyar(); openSettings(false); }
  };
  document.addEventListener("keydown", e => { const g = e.target.closest && e.target.closest(".nokta-g"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
  return { bahceKarti, gecisIptal, agac, seyirci, sevin, rs, yol, resimle, izle, onYukle, vakit, seviye, anaSahne, harita, gecis, ortamBasla, ortamAyar, ortamAcik, gunBitti, actions };
})();
