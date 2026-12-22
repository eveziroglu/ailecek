/* ============ AKIŞ ============
   Oyunun "yol gösteren" katmanı: ekranlar arası geri gitme (telefonun geri tuşu dahil), alt menü,
   oyun sırasında mola, yarım kalan geceye devam, Hızlı Oyun, oyun anlatımları ve yedekleme.
   Kurallar:
   - Her ekran render'dan önce AKIS.yer("ad", arg) çağırır; ad YERLER tablosunda olmalıdır.
   - Alt adımlar (kart çevirme, tören adımı…) yer çağırmaz; geri tuşu bir üst ekrana döner.
   - Oyun sırasında geri tuşu geceyi silmez: önce Mola açılır, ikinci basışta gece saklanıp ana sayfaya dönülür. */
const AKIS_SURUM = "20261222-2124";

/* Oyunların kısa anlatımı: ilk karşılaşmada çarktan sonra, sonra Mola'da ve Hızlı Oyun'da */
const NASIL = {
  pandomim: ["Kartı yalnızca sırası gelen görür.", "Konuşmadan canlandırır; ses çıkarmak serbest.", "Ailesi 60 saniyede bilirse bir fidan dikilir."],
  ses: ["Herkes gözünü kapatır, sırası gelen karta bakar.", "Yalnızca ses çıkararak anlatır.", "45 saniyede bilinirse bir fidan dikilir."],
  bilgi: ["Soru, sırası gelenin yaşına göre gelir.", "Doğru cevaba dokunur. Ailesi yardım edebilir."],
  bilmece: ["Bilmeceyi yüksek sesle okuyun.", "Takılırsanız ipucu isteyin.", "Cevabı açın ve bilip bilmediğinizi işaretleyin."],
  senolsan: ["Bir durum okunur.", "Sırası gelen ne yapacağını söyler, en güzel davranışı seçer.", "Sonra ailece konuşun."],
  hikaye: ["Kısa hikâyeyi dinleyin.", "Soruyu birlikte konuşun.", "Sonunda hikmetini açın."],
  hayret: ["Kâinattan şaşırtıcı bir soru gelir.", "Herkes parmağıyla oyunu verir.", "Üçten geriye sayılır ve cevap açılır."],
  aile: ["Ailenizin yazdığı kart gelir.", "Sırası gelen anlatır, herkes dinler."],
  hoca: ["Telefon küçük hocadadır, cevabı yalnızca o görür.", "Soruyu ailesine sorar.", "Bildiler mi, bilemediler mi, hoca karar verir."],
  saskin: ["Yetişkin, karttaki hataları bilerek yapar.", "Çocuklar her hatada “Yakaladım!” der.", "Sonunda doğrusunu çocuklar gösterir."],
  bahane: ["Sırası gelen, bir kuşun bahanesini canlandırır.", "Ailesi hangi kuş olduğunu bulur."],
  hizli: ["Herkes aynı anda oynar.", "30 saniyede istenen şeyleri bağırarak sayın.", "Her cevapta sayaca dokunun."],
  kalkotur: ["Herkes ayağa kalkar.", "Cümle doğruysa zıplayın, yanlışsa çömelin."],
  hayvan: ["Ekrandaki hayvan gibi yürüyün.", "“Dur!” deyince heykel olun.", "Kıpırdayan gülümser ve devam eder; kimse elenmez."],
  sirala: ["Olaylar karışık gelir.", "İlk olandan başlayarak sırayla dokunun."],
  farkli: ["Dört şeyden biri gruba uymaz.", "Hangisi ve neden? Önce konuşun, sonra dokunun."],
  kalpdoktoru: ["Bir durum okunur.", "Kalpte hangi otun bittiğini seçin.", "Herkes bir ilaç önerir, sonra reçeteyi açın."],
  kainat: ["Bu haftaki Kâinat sayfasını hatırlayın.", "Herkes ne gördüğünü anlatır."]
};
/* Gece sonunda herkese bir unvan: sıralama yok, kaybeden yok */
const UNVAN = {
  pandomim: ["🎭", "Gecenin sessiz anlatıcısı"], ses: ["🔊", "Gecenin ses ustası"], bilgi: ["💡", "Gecenin meraklısı"], bilmece: ["❓", "Gecenin bilmececisi"],
  senolsan: ["🌿", "Gecenin güzel düşüneni"], hikaye: ["📖", "Gecenin can kulağı"], hayret: ["🔭", "Gecenin hayret edeni"], aile: ["🏡", "Gecenin hatıra bekçisi"],
  hoca: ["🎓", "Gecenin küçük hocası"], saskin: ["🙃", "Gecenin şaşkını"], bahane: ["🪶", "Gecenin kuş dostu"]
};
const UNVAN_YEDEK = [["🌟", "Gecenin neşesi"], ["🤝", "Gecenin yardımcısı"], ["🌻", "Gecenin güler yüzü"], ["🍯", "Gecenin tatlı dili"], ["🕯️", "Gecenin ışığı"], ["🌈", "Gecenin rengi"], ["🧩", "Gecenin takım arkadaşı"], ["🎈", "Gecenin coşkusu"]];

const AKIS = (() => {
  /* ---------- Yer ve geri ---------- */
  const YERLER = {
    ana: { sekme: "ana", ac: () => screenHome() },
    harita: { sekme: "harita", t: "Yolculuk", ac: () => screenMap() },
    iyilik: { sekme: "iyilik", t: "İyilik", ac: () => iyilik() },
    ailemiz: { sekme: "ailemiz", t: "Ailemiz", ac: () => screenAilemiz() },
    hizli: { t: "Hızlı Oyun", ac: () => hizliSec() },
    gece: { t: "Oyun gecesi", ac: a => startGame(a) },
    oyun: { oyun: true },
    son: { t: "Gece bitti", ac: () => screenHome() },
    aile: { t: "Ailemiz kimler?", ac: a => screenSetup(a) },
    tanitim: { t: "Nasıl oynanır?", ac: () => screenTour(0) },
    belge: { t: "Yolculuk belgesi", ac: () => screenCert() },
    album: { t: "Hazine Kartları", ac: a => screenAlbum(a) },
    kart: { t: "Hazine Kartı", ac: a => screenCard(a) },
    rozet: { t: "Rozetler", ac: () => screenBadges() },
    ailekart: { t: "Aile Kartlarımız", ac: () => screenAileKartlari() },
    defter: { t: "İyilik Defteri", ac: () => screenDefter() },
    zarf: { t: "Gizli kart", ac: () => iyilik() },
    toren: { t: "Açılış Töreni", ac: () => iyilik() },
    kaynak: { t: "Kaynaklar", ac: () => screenKaynaklar() },
    gorus: { t: "Görüşünüz", ac: () => screenFeedback() },
    kuslar: { t: "Kuşların Yolculuğu", ac: () => S2.actions["s2-map"]() },
    kussec: { t: "Kuşunu seç", ac: i => S2.birdPicker(+i) },
    kusgorev: { t: "Bahane Görevleri", ac: () => S2.actions["s2-gorev"]() },
    kusfinal: { t: "Kaf Dağı", ac: () => S2.actions["s2-map"]() },
    bahce: { t: "Kalp Bahçesi", ac: () => S3.actions["k3-bahce"]() },
    bahcebakim: { t: "Bahçe bakımı", ac: () => S3.actions["k3-bahce"]() },
    kitap: { t: "Kâinat Kitabı", ac: () => KK.kitap() },
    kitapsayfa: { t: "Kâinat Kitabı", ac: () => KK.kitap() },
    mahya: { t: "Mahyamız", ac: () => RZ.yol() },
    aksam: { t: "İftar sonrası", ac: a => RZ.ac(a) }
  };
  let yigin = [{ ad: "ana" }], yon = "";
  const tepe = () => yigin[yigin.length - 1];
  const tanim = () => YERLER[tepe().ad];
  function yer(ad, arg) {
    const y = YERLER[ad]; if (!y) return;
    if (y.sekme) yigin = ad === "ana" ? [{ ad }] : [{ ad: "ana" }, { ad }];
    else if (ad === "son") yigin = [{ ad: "ana" }, { ad }];
    else {
      const i = yigin.findIndex(x => x.ad === ad);
      if (i >= 0) yigin = yigin.slice(0, i);
      else if (ad === "oyun" && ["gece", "son"].includes(tepe().ad)) yigin.pop();
      yigin.push({ ad, arg });
    }
  }
  const oyunda = () => tepe().ad === "oyun" && !!G;

  /* Tarayıcı geçmişi yalnızca derinliği izler; hangi ekranın açılacağını yığın söyler.
     Yeni kayıt yalnızca bir dokunuştan sonra eklenir (tarayıcılar aksini geri tuşunda atlar). */
  let h = 0, yoksay = 0;
  const sayfaVar = () => !!document.querySelector("#sheet-root > *");
  const derinlik = () => yigin.length - 1 + (sayfaVar() ? 1 : 0);
  function esitle() {
    if (yoksay) return;
    const d = derinlik();
    try {
      if (d > h) { while (h < d) { h++; history.pushState({ ailecek: h }, ""); } }
      else if (d < h) { const f = d - h; h = d; yoksay++; history.go(f); setTimeout(() => { if (yoksay) { yoksay = 0; esitle(); } }, 700); }
    } catch (e) {}
  }
  addEventListener("popstate", e => {
    const s = e.state && e.state.ailecek || 0;
    if (yoksay) { yoksay--; h = s; if (!yoksay && derinlik() !== h) setTimeout(esitle, 0); return; }
    if (s >= h) { h = s; return; }
    h = s; SAHNE.gecisIptal(); geri();
    /* Yalnızca fazlalık varsa kısalt; yeni kayıt bir sonraki dokunuşu bekler */
    if (derinlik() < h) esitle();
  });
  try { history.replaceState({ ailecek: 0 }, ""); } catch (e) {}

  function geri() {
    if (sayfaVar()) {
      const mola = !!document.querySelector("[data-mola]");
      closeSheet(); if (mola) cik(); return;
    }
    if (oyunda()) return molaAc();
    if (tepe().ad === "aile" && !aileDuzelt()) return;
    if (yigin.length < 2) return;
    yigin.pop(); yon = "geri-yon";
    const y = tepe(); (YERLER[y.ad].ac || screenHome)(y.arg);
  }
  /* Aile ekranından çıkarken boş ya da aynı isim kalmasın */
  function aileDuzelt() {
    if (family.some(p => (p.name || "").trim())) family = family.filter(p => (p.name || "").trim());
    else family = DEFAULT_FAMILY.map(p => ({ ...p }));
    const g = new Set();
    family.forEach(p => { let n = p.name.trim(), k = 2; const b = n.slice(0, 13); while (g.has(n.toLocaleLowerCase("tr"))) n = b + " " + k++; g.add(n.toLocaleLowerCase("tr")); p.name = n; });
    commitFamily(); return true;
  }
  function git(ad, arg) { if (tepe().ad === "aile") aileDuzelt(); closeSheet(); (YERLER[ad].ac)(arg); }

  /* ---------- Üst çubuk ve alt menü ---------- */
  const IK = {
    ana: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.9 2.9M15.5 15.5l2.9 2.9M5.6 18.4l2.9-2.9M15.5 8.5l2.9-2.9"/><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="12" r="2.4"/>',
    harita: '<path d="M6 20.5c6 0 12-1.5 12-5s-12-3-12-7 6-5 9-5"/><path d="M15 1.5v6l5-2.6z" fill="currentColor"/><circle cx="5" cy="20.5" r="1.6" fill="currentColor"/>',
    iyilik: '<rect x="3" y="5.5" width="18" height="13.5" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/><path d="M12 18.2c-2-1.4-3-2.3-3-3.5 0-1 .7-1.6 1.5-1.6.7 0 1.2.4 1.5 1 .3-.6.8-1 1.5-1 .8 0 1.5.6 1.5 1.6 0 1.2-1 2.1-3 3.5z" fill="currentColor" stroke="none"/>',
    ailemiz: '<path d="M3 11.5L12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M12 17.6c-2.4-1.7-3.6-2.8-3.6-4.2 0-1.2.9-1.9 1.8-1.9.8 0 1.5.5 1.8 1.2.3-.7 1-1.2 1.8-1.2.9 0 1.8.7 1.8 1.9 0 1.4-1.2 2.5-3.6 4.2z" fill="currentColor" stroke="none"/>'
  };
  const SEKME = [["ana", "Oyna"], ["harita", "Yolculuk"], ["iyilik", "İyilik"], ["ailemiz", "Ailemiz"]];
  const ikon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  function cubuk() {
    const t = tanim(), mod = oyunda() ? "oyun" : t.sekme ? "ana" : "ic";
    document.body.dataset.mod = mod; document.body.dataset.ekran = tepe().ad; document.body.dataset.vakit = SAHNE.vakit();
    const kart = document.querySelector('#app .ak-card--game'); document.body.style.setProperty('--oyun', kart && kart.style.getPropertyValue('--c') || 'var(--gece)'); document.body.classList.toggle('altin', !!kart && /kandil/.test(kart.style.getPropertyValue('--c')));
    document.getElementById("bar-baslik").textContent = mod === "ic" ? t.t || "" : "";
    const nav = document.getElementById("sekmeler");
    nav.innerHTML = SEKME.map(([k, ad]) => `<button data-act="sekme" data-arg="${k}" ${t.sekme === k ? 'aria-current="page"' : ""}>${ikon(IK[k])}<span>${ad}</span>${k === "iyilik" && week && weekDay() >= 7 ? `<i class="nokta" aria-label="Tören zamanı"></i>` : ""}</button>`).join("");
    if (mod === "oyun") {
      const n = G.plan.length, i = Math.min(G.i, n);
      const y = G.asama === "derin" ? "Sohbet zamanı" : G.asama === "zarf" ? "Gizli iyilik" : G.hizli ? (n > 1 ? `Sıra ${i + 1} / ${n}` : GAMES[G.hizli].name) : `Tur ${Math.min(i + 1, n)} / ${n}`;
      document.getElementById("tur-yazi").textContent = y;
      document.getElementById("tur-dolu").style.width = (["derin", "zarf"].includes(G.asama) ? 100 : (i + .5) / n * 100) + "%";
      document.getElementById("fidan-n").textContent = G.fidan;
    }
    sesDugme(); SAHNE.seyirci();
  }
  function sesDugme() {
    const b = document.getElementById("b-ses"); if (!b) return;
    b.setAttribute("aria-pressed", String(voiceOn)); b.setAttribute("aria-label", voiceOn ? "Hüdhüd'ü sustur" : "Hüdhüd'ün sesini aç");
    b.innerHTML = ikon('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/>' + (voiceOn ? '<path d="M15.5 9a4 4 0 010 6M18 6.5a8 8 0 010 11"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5"/>'));
  }
  const yonAl = () => { const y = yon; yon = ""; return y; };

  /* ---------- Yarım kalan gece ---------- */
  const SAAT = 3600000;
  function kaydet(asama, adim = 0) {
    if (!G || G.hizli) return;
    store.set("gece", { t: Date.now(), asama, adim, theme: G.theme, sure: G.sure, i: G.i, fidan: G.fidan, players: G.players, lastType: G.lastType, saskinCount: G.saskinCount,
      newCards: G.newCards, newBadges: (G.newBadges || []).map(b => b.id), koseHikaye: G.koseHikaye, plan: G.plan.map(t => ({ group: !!t.group, type: t.type || null, p: t.player ? G.players.indexOf(t.player) : -1 })) });
  }
  function yarim() {
    const s = store.get("gece", null);
    if (!s || !s.plan || !s.plan.length || Date.now() - s.t > 18 * SAAT || !TH(s.theme)) return null;
    return s;
  }
  const unut = () => store.set("gece", null);
  function devam() {
    const s = yarim(); if (!s) return screenHome();
    const players = s.players;
    G = { theme: s.theme, players, sure: s.sure, i: s.i, fidan: s.fidan, used: {}, lastType: s.lastType, saskinCount: s.saskinCount || 0, newCards: s.newCards || [], koseHikaye: s.koseHikaye,
      newBadges: (s.newBadges || []).map(id => ROZETLER.find(b => b.id === id)).filter(Boolean),
      plan: s.plan.map(t => t.group ? { group: true, type: t.type } : { player: players[t.p] || players[0], type: t.type || undefined }) };
    uyanik(); yer("oyun");
    if (s.asama === "derin" || G.i >= G.plan.length) screenDeep(s.adim || 0); else screenTurn();
  }
  function cik() { hush(); clearTimers(); closeSheet(); G = null; yon = "geri-yon"; screenHome(); }
  function uyanik() { try { navigator.wakeLock && navigator.wakeLock.request("screen").catch(() => {}); } catch (e) {} }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { hush(); if (oyunda()) zamanDur(); }
    else if (oyunda()) { uyanik(); if (!document.querySelector("[data-mola]")) zamanDevam(); }
  });

  /* ---------- Mola ---------- */
  const anahtar = (ad, act, on) => `<button class="mola-satir" role="switch" aria-checked="${on}" data-act="${act}"><span>${ad}</span><span class="switch" aria-checked="${on}" aria-hidden="true"></span></button>`;
  function molaAc() {
    if (!oyunda()) return;
    hush(); zamanDur();
    const t = G.plan[G.i], turda = G.asama === "tur" && t, belli = turda && (t.group || G.acik) && t.type;
    const n = NASIL[belli || ""], g = belli && GAMES[t.type];
    document.getElementById("sheet-root").innerHTML = `
    <div class="sheet-bg" data-act="mola-devam"><div class="sheet ak" data-mola role="dialog" aria-modal="true" aria-label="Mola">
      <div class="mola-ust"><h2>Mola</h2><span class="small bold muted">${document.getElementById("tur-yazi").textContent} · 🌱 ${G.fidan}</span></div>
      <button class="ak-btn ak-btn--kandil ak-btn--lg" data-act="mola-devam">Oyuna dön</button>
      ${n ? `<section class="nasil"><b>${g.ico} ${g.name} nasıl oynanır?</b><ol>${n.map(x => `<li>${x}</li>`).join("")}</ol></section>` : ""}
      ${turda ? `<div class="btn-row">${G.hizli || t.type === "kainat" ? "" : `<button class="ak-btn ak-btn--ghost" data-act="mola-degis">Başka oyun</button>`}<button class="ak-btn ak-btn--ghost" ${G.hizli || t.type === "kainat" ? 'style="grid-column:1/-1"' : ""} data-act="mola-gec">Bu turu geç</button></div>` : ""}
      <div class="mola-liste">
        ${anahtar("Hüdhüd sesli okusun", "mola-ses", voiceOn)}
        ${anahtar("Efekt sesleri", "mola-efekt", soundOn)}
        ${turda ? `<button class="mola-satir" data-act="mola-bitir"><span>${G.hizli ? "Oyunu bitir" : "Oyunu bitir, sohbete geç"}</span><span aria-hidden="true">›</span></button>` : ""}
        <button class="mola-satir" data-act="mola-cik"><span>${G.hizli ? "Ana sayfaya dön" : "Kaydet ve ana sayfaya dön"}<small>${G.hizli ? "" : "Geceye kaldığınız yerden devam edebilirsiniz."}</small></span><span aria-hidden="true">›</span></button>
      </div>
    </div></div>`;
    odakla();
  }
  function odakla() { const b = document.querySelector("#sheet-root .ak-btn, #sheet-root button"); if (b) try { b.focus({ preventScroll: true, focusVisible: false }); } catch (e) {} }
  function molaDevam() { closeSheet(); zamanDevam(); }
  function degistir() {
    const t = G.plan[G.i], eski = t.type; closeSheet();
    if (t.group) { const l = GROUPS.filter(x => x !== eski && (G.sure !== "sakin" || SAKIN_GRUP.includes(x))); t.type = rnd(l.length ? l : GROUPS); }
    else { G.lastType = eski; t.type = chooseType(t.player); }
    screenTurn();
  }

  /* ---------- Hızlı Oyun ---------- */
  const HIZLI_OYUNLAR = () => {
    const bk = !!GAMES.hayret && KK.unlocked();
    return {
      sira: ["pandomim", "ses", "bilgi", "bilmece", "senolsan", "hoca", "saskin", "hikaye", ...(bk ? ["hayret"] : []), ...(aileKartlari.length ? ["aile"] : [])].filter(k => GAMES[k] && oyuncular(k).length && (!["hoca", "saskin"].includes(k) || family.length > 1)),
      grup: GROUPS
    };
  };
  function oyuncular(k) {
    const hepsi = family.filter(p => !yok.has(p.name)), l = hepsi.length ? hepsi : family;
    if (k === "saskin") return l.some(p => p.age !== "y") ? l.filter(p => p.age === "y") : [];
    if (k === "hoca") return l.filter(p => p.age !== "y" && ageOf(p.age).lvl >= 1);
    return l;
  }
  function hizliSec() {
    closeSheet(); G = null; yer("hizli");
    const L = HIZLI_OYUNLAR(), kare = k => { const g = GAMES[k]; return `<button class="oyun-kare" style="--c:var(${g.color})" data-act="hizli-basla" data-arg="${k}"><span class="oyun-kare__ico">${g.ico}</span><b>${g.name}</b><small>${esc(g.short)}</small></button>`; };
    const line = "Bir oyun seçin, hemen başlayalım!";
    render(`${guide(line)}
      <button class="ak-btn ak-btn--night ak-btn--lg" data-act="hizli-basla" data-arg="karisik">🎲 Hüdhüd seçsin</button>
      <div class="section-head"><h2>Hep birlikte</h2><span class="small bold muted">Herkes aynı anda</span></div>
      <div class="oyun-kareler">${L.grup.map(kare).join("")}</div>
      <div class="section-head"><h2>Sırayla</h2><span class="small bold muted">Herkese bir tur</span></div>
      <div class="oyun-kareler">${L.sira.map(kare).join("")}</div>`, line);
  }
  function hizliBasla(k) {
    const L = HIZLI_OYUNLAR(), hepsi = [...L.sira, ...L.grup];
    if (k === "karisik") k = rnd(hepsi.filter(x => x !== store.get("sonHizli", ""))); if (!hepsi.includes(k)) return hizliSec();
    store.set("sonHizli", k);
    const l = oyuncular(k).map(p => ({ ...p })), hep = family.filter(p => !yok.has(p.name)).map(p => l.find(x => x.name === p.name) || { ...p });
    G = { hizli: k, theme: rnd(DURAKLAR.filter(d => landUnlocked(d.tema))).tema, players: hep.length ? hep : l, plan: L.grup.includes(k) ? [{ group: true, type: k }] : shuffle(l).map(p => ({ player: p, type: k })), i: 0, fidan: 0, used: {}, lastType: null, saskinCount: 0, newCards: [], newBadges: [], sure: "kisa" };
    uyanik(); screenTurn();
  }
  function hizliSon() {
    const k = G.hizli, f = G.fidan, g = GAMES[k], kart = (G.newCards || []).length; G = null; yer("son");
    const line = f ? "Maşallah, elinize sağlık! Bir oyun daha mı?" : "Güzel oynadınız! Bir oyun daha mı?";
    render(`<section class="ak-card center">
      ${madalya(g.ico, g.color)}
      <h2 style="font:700 28px/32px var(--font-display)">${g.name} bitti!</h2>
      ${f || kart ? `<div class="ak-chips">${f ? `<span class="ak-chip">🌱 ${f} fidan</span>` : ""}${kart ? `<span class="ak-chip">🃏 ${kart} yeni kart</span>` : ""}</div>` : ""}
      ${guide(line, { noSpeak: true, soft: true })}
      <button class="ak-btn ak-btn--kandil ak-btn--lg" data-act="hizli-basla" data-arg="${k}">Bir daha oyna</button>
      <button class="ak-btn ak-btn--ghost" data-act="hizli">Başka oyun seç</button>
      <button class="link muted" data-act="home">Ana sayfa</button>
    </section>`, line);
    document.getElementById("bar-baslik").textContent = "Oyun bitti"; confetti(26); sfx.win();
  }
  /* Hızlı Oyun'da çark yoktur: sıra ve oyun doğrudan gösterilir */
  function hizliTur(t) {
    const p = t.player;
    render(card(t.type, `<div class="stack center">
      <div class="sira-kim">${avatar(p)}<h2>Sıra ${esc(ek(p.name, "de"))}!</h2></div>
      ${tanit(t)}
    </div>`), oyunSozu(t));
  }

  /* ---------- Oyunun tanıtılması (çark durunca, Hızlı Oyun'da) ---------- */
  const madalya = (ico, renk) => `<div class="madalya ${onFor(renk)}" style="--c:var(${renk})"><i class="madalya__isin"></i><i class="madalya__yildiz"></i><span>${ico}</span></div>`;
  const GIZLI = ["pandomim", "ses", "saskin", "hoca", "bahane"];
  function tanit(t) {
    const g = GAMES[t.type], ilk = !(P.tanidi || {})[t.type], n = NASIL[t.type]; G.acik = true;
    if (ilk) { (P.tanidi ||= {})[t.type] = 1; saveP(); }
    return `${madalya(g.ico, g.color)}
      <h2 class="oyun-adi">${g.name}</h2>
      ${ilk && n ? `<ol class="nasil-liste">${n.map(x => `<li>${x}</li>`).join("")}</ol>` : `<p class="q-text" style="font-size:20px">${esc(g.short)}</p>`}
      ${t.player && GIZLI.includes(t.type) ? `<p class="gizli-not">🤫 Telefonu ${esc(ek(t.player.name, "e"))} verin. Diğerleri bakmasın!</p>` : ""}
      <button class="ak-btn ak-btn--kandil ak-btn--lg ak-btn--pulse" data-act="play">${t.player ? "Hazırım" : "Hazırız"}</button>`;
  }
  const oyunSozu = t => { const g = GAMES[t.type], s = GIZLI.includes(t.type); return { text: `${g.name}! ${g.short}${s ? ` Telefonu ${ek(t.player.name, "e")} verin, diğerleri bakmasın!` : ""}`, ai: [`${g.name}! ${g.short}`, s && "Telefonu sırası gelene verin, diğerleri bakmasın!"] }; };

  /* ---------- Bu gece kimler var ---------- */
  const yok = new Set();
  const bugun = () => { const l = family.filter(p => !yok.has(p.name)); return l.length ? l : family; };
  const kimler = () => family.length < 2 ? "" : `<div class="kimler" role="group" aria-label="Bu gece kimler oynuyor?">${family.map((p, i) => { const b = S2.birdOf(p.name), v = !yok.has(p.name); return `<button class="kim" aria-pressed="${v}" data-act="kim" data-arg="${i}"><span class="ak-avatar ak-avatar--sm" style="--c:var(${memberColor(p.name)})">${b ? b.e : p.av}</span><span>${esc(p.name)}</span></button>`; }).join("")}</div>`;
  function kim(i) {
    const ad = family[+i].name;
    if (yok.has(ad)) yok.delete(ad); else if (bugun().length > 1) yok.add(ad); else return toast("👋", "Bu gece", "En az bir kişi oynamalı");
    sfx.pop(); startGame(G.theme, true);
  }

  /* ---------- Gece sonu unvanları ---------- */
  function unvanlar() {
    if (!G || G.players.length < 2) return "";
    const alinan = new Set(), yedek = shuffle(UNVAN_YEDEK);
    return `<section class="unvanlar"><h3>Gecenin unvanları</h3>${G.players.map((p, i) => {
      const oynanan = shuffle([...new Set(G.plan.slice(0, G.oynanan ?? G.plan.length).filter(t => t.player === p && UNVAN[t.type]).map(t => t.type))]).filter(t => !alinan.has(t));
      let u; if (oynanan.length) { alinan.add(oynanan[0]); u = UNVAN[oynanan[0]]; } else u = yedek.pop() || UNVAN_YEDEK[0];
      return `<div class="unvan" style="animation-delay:${.5 + i * .18}s">${avatar(p, "ak-avatar--sm")}<span><b>${esc(p.name)}</b><small>${u[1]}</small></span><i>${u[0]}</i></div>`; }).join("")}</section>`;
  }

  /* ---------- İyilik sekmesi ---------- */
  function iyilik() {
    if (week) return screenWeek(false);
    closeSheet(); G = null; yer("iyilik");
    const line = "Gizli iyilik, oyun gecesinin sonunda dağıtılan zarflarla başlar.";
    render(`${guide(line)}
      <section class="ak-card tree-card">${treeSVG(fruitTotal())}<div class="stack" style="gap:6px"><span class="ak-label">Nar Ağacımız</span><span class="tree-num">${fruitTotal()}</span><p class="small bold muted">Yapılan her gizli iyilik ağaca bir nar ekler.</p></div></section>
      <section class="ak-card"><h2 style="font-size:22px">Nasıl işler?</h2><ol class="nasil-liste">
        <li>Gecenin sonunda herkes gizli bir dost ve ona yapacağı iyiliği seçer.</li><li>Bir hafta boyunca belli etmeden iyilik yapar, burada işaretler.</li><li>Yedinci gün Açılış Töreni'nde kim kimin dostuymuş, tahmin edersiniz.</li></ol>
        <button class="ak-btn ak-btn--kandil ak-btn--lg" data-act="basla">Oyun gecesi başlat</button>
        ${defter.length ? `<button class="ak-btn ak-btn--ghost" data-act="defter">İyilik Defteri · ${defter.length} hafta</button>` : ""}</section>`, line);
  }

  /* ---------- Sıradaki gece ---------- */
  function siradakiTema() {
    const c = currentLand(); if (c) return c.tema;
    return S2.siradakiGece() || S3.siradakiGece() || rnd(DURAKLAR).tema;
  }
  function basla() {
    closeSheet();
    if (!store.get("family", null)) return screenSetup("oyun");
    const k = siradakiTema();
    /* Kalp Bahçesi'nde önce bekleyen çiçeğin bakımı yapılır; o yüzden köşe bahçenin kapısından açılır */
    if (S3.isKose(k)) return S3.actions["k3-kose"](S3.koseOf(k));
    startGame(k);
  }

  /* ---------- Yedek ---------- */
  const DISI = ["gece", "gunFidan", "yedekUyari"];
  function yedekAl() {
    const v = {};
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith("ailecek:") && !DISI.includes(k.slice(8))) v[k.slice(8)] = JSON.parse(localStorage.getItem(k)); } } catch (e) {}
    const ad = `ailecek-yedek-${new Date().toISOString().slice(0, 10)}.json`, metin = JSON.stringify({ uygulama: "ailecek", tarih: Date.now(), veri: v });
    const indir = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([metin], { type: "application/json" })); a.download = ad; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast("💾", "Yedek", "Dosya indirildi"); };
    try { const f = new File([metin], ad, { type: "application/json" }); if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia("(pointer: coarse)").matches) { navigator.share({ files: [f], title: "Ailecek yedeği" }).catch(e => { if (e.name !== "AbortError") indir(); }); return; } } catch (e) {}
    indir();
  }
  /* Dosya dışarıdan gelir: yalnızca bilinen anahtarlar alınır, metinlerden işaretleme karakterleri çıkarılır */
  const BILINEN = { family: Array.isArray, garden: Number.isFinite, sound: isBool, drum: isBool, voice: isBool, week: isNesne, defter: Array.isArray, ilerleme: isNesne, gorulen: isNesne, aileKartlari: Array.isArray, geriBildirim: isNesne, geceSure: isYazi, voiceStyle: isYazi, buyukYazi: isBool, tanitim: isBool };
  function isBool(x) { return typeof x === "boolean"; } function isYazi(x) { return typeof x === "string"; } function isNesne(x) { return x === null || typeof x === "object" && !Array.isArray(x); }
  const arit = x => typeof x === "string" ? x.replace(/[<>"`]/g, "") : Array.isArray(x) ? x.map(arit) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([k]) => k !== "__proto__").map(([k, v]) => [arit(k), arit(v)])) : x;
  let bekleyen = null;
  function yedekOku(dosya) {
    dosya.text().then(t => {
      const d = JSON.parse(t); if (!d || d.uygulama !== "ailecek" || !isNesne(d.veri) || !d.veri) throw 0;
      const v = arit(d.veri), al = {}; Object.keys(BILINEN).forEach(k => { if (k in v && BILINEN[k](v[k])) al[k] = v[k]; });
      if (al.family) { al.family = al.family.filter(p => p && isYazi(p.name) && AGES.some(a => a.id === p.age)).slice(0, 8).map(p => ({ name: p.name.slice(0, 16), age: p.age, av: AVATARS.includes(p.av) ? p.av : AVATARS[0] })); if (!al.family.length) delete al.family; }
      if (!al.family && !al.ilerleme) throw 0;
      bekleyen = al;
      document.getElementById("sheet-root").innerHTML = `<div class="sheet-bg" data-act="close-sheet"><div class="sheet ak" role="dialog" aria-modal="true" aria-label="Yedeği geri yükle">
        <h2>Yedeği geri yükle</h2><p>${al.family ? `Yedekteki aile: <b>${al.family.map(p => esc(p.name)).join(", ")}</b>.` : ""} Bu telefondaki yolculuk, kartlar ve iyilikler yedektekiyle değişecek.</p>
        <div class="btn-row"><button class="ak-btn ak-btn--ghost" data-act="close-sheet">Vazgeç</button><button class="ak-btn" data-act="yedek-uygula">Geri yükle</button></div></div></div>`;
    }).catch(() => toast("⚠️", "Yedek", "Bu dosya bir Ailecek yedeği değil"));
  }
  function yedekUygula() { if (!bekleyen) return; ["gece", ...Object.keys(BILINEN)].forEach(k => { try { localStorage.removeItem("ailecek:" + k); } catch (e) {} }); Object.entries(bekleyen).forEach(([k, v]) => store.set(k, v)); store.set("tanitim", true); location.reload(); }

  const lines = () => ["Bir oyun seçin, hemen başlayalım!", "Maşallah, elinize sağlık! Bir oyun daha mı?", "Güzel oynadınız! Bir oyun daha mı?", "Gizli iyilik, oyun gecesinin sonunda dağıtılan zarflarla başlar.", "Kaldığınız yerden devam edelim mi?"];

  const actions = {
    geri: () => { if (sayfaVar() || yigin.length > 1) geri(); },
    sekme: k => { if (YERLER[k] && YERLER[k].sekme) git(k); },
    basla, devam,
    "yeni-gece": () => { unut(); basla(); },
    hizli: hizliSec, "hizli-basla": hizliBasla,
    mola: molaAc, "mola-devam": molaDevam, "mola-degis": degistir,
    "mola-gec": () => { closeSheet(); const t = G.plan[G.i]; if (!t.group) t.type = null; nextTurn(); },
    "mola-bitir": () => { closeSheet(); if (G.hizli) return hizliSon(); G.oynanan = G.i; screenDeep(0); },
    "mola-cik": cik,
    "mola-ses": () => { voiceOn = !voiceOn; store.set("voice", voiceOn); sesDugme(); molaAc(); },
    "mola-efekt": () => { soundOn = !soundOn; store.set("sound", soundOn); molaAc(); },
    "ses-hizli": () => { voiceOn = !voiceOn; store.set("voice", voiceOn); if (!voiceOn) hush(); else if (lastSay) say(lastSay); sesDugme(); },
    kim, "yedek-al": yedekAl, "yedek-sec": () => document.getElementById("yedek-dosya").click(), "yedek-uygula": yedekUygula
  };
  return { yer, geri, cubuk, esitle, yonAl, oyunda, kaydet, yarim, unut, basla, iyilik, bugun, kimler, tanit, oyunSozu, madalya, hizliTur, hizliSon, unvanlar, siradakiTema, uyanik, yedekOku, lines, actions };
})();
