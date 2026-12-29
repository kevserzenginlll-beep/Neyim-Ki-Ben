// 8 yer tutucu karakter.
// İleride kendi çizimlerini/renderlarını assets/avatars/ içine atıp
// avatarKutuOlustur fonksiyonundaki SVG yerine <img> döndürmen yeterli.
const KARAKTERLER = [
  { id: "karakter_1", etiket: "K1", renk: "#4A6FA5", dosya: "assets/avatars/karakter_1.webp" },
  { id: "karakter_2", etiket: "K2", renk: "#5D8A72", dosya: "assets/avatars/karakter_2.webp" },
  { id: "karakter_3", etiket: "K3", renk: "#B06D53", dosya: "assets/avatars/karakter_3.webp" },
  { id: "karakter_4", etiket: "K4", renk: "#7A6A9B", dosya: "assets/avatars/karakter_4.webp" },
  { id: "karakter_5", etiket: "K5", renk: "#8E735B", dosya: "assets/avatars/karakter_5.webp" },
  { id: "karakter_6", etiket: "K6", renk: "#4F818E", dosya: "assets/avatars/karakter_6.webp" },
  { id: "karakter_7", etiket: "K7", renk: "#9C5A6E", dosya: "assets/avatars/karakter_7.webp" },
  { id: "karakter_8", etiket: "K8", renk: "#64748B", dosya: "assets/avatars/karakter_8.webp" },
];

// Şimdilik önizleme amaçlı örnek kelimeler
const ORNEK_KELIMELER = ["İskender", "Karnıyarık", "Menemen", "Baklava", "Lahmacun", "Mantı", "Kumpir"];

const durum = {
  seciliAvatarKur: KARAKTERLER[0].id,
  seciliAvatarKatil: KARAKTERLER[1].id,
  odaKodu: "",
  kisiSiniri: 6,
  kelimeSayisi: 40,
  havuz: "Türk Yemekleri",
  ben: null,
  oyuncular: [],
};

// ---------------- YARDIMCILAR ----------------
function karakterBul(id) {
  return KARAKTERLER.find((k) => k.id === id) || KARAKTERLER[0];
}

// Yer tutucu büst SVG'si (ileride <img> ile değiştirilecek tek yer)
function avatarIcerigiOlustur(karakter) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 64 64");

  const arka = document.createElementNS(ns, "rect");
  arka.setAttribute("width", "64");
  arka.setAttribute("height", "64");
  arka.setAttribute("fill", karakter.renk);

  const omuz = document.createElementNS(ns, "path");
  omuz.setAttribute("d", "M12 64 C12 45 52 45 52 64 Z");
  omuz.setAttribute("fill", "rgba(255,255,255,0.88)");

  const bas = document.createElementNS(ns, "circle");
  bas.setAttribute("cx", "32");
  bas.setAttribute("cy", "26");
  bas.setAttribute("r", "13");
  bas.setAttribute("fill", "rgba(255,255,255,0.94)");

  svg.append(arka, omuz, bas);
  return svg;
}

function rastgeleOdaKodu() {
  const harfler = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Karışan O/0, I/1 çıkarıldı
  let kod = "";
  for (let i = 0; i < 4; i++) {
    kod += harfler[Math.floor(Math.random() * harfler.length)];
  }
  return kod;
}

function ekranGoster(ekranId) {
  document.querySelectorAll(".ekran").forEach((el) => el.classList.remove("aktif"));
  document.getElementById(ekranId).classList.add("aktif");
}

function modalAc(modalId) {
  document.getElementById(modalId).hidden = false;
}

function modalKapat(modalEl) {
  if (modalEl) modalEl.hidden = true;
}

function hataGoster(elId, mesaj) {
  const el = document.getElementById(elId);
  if (!mesaj) {
    el.textContent = "";
    el.hidden = true;
    return;
  }
  el.textContent = mesaj;
  el.hidden = false;
}

// ---------------- KARAKTER SEÇİCİ ----------------
function karakterSeciciCiz(konteynerId, seciliAnahtar) {
  const konteyner = document.getElementById(konteynerId);
  konteyner.innerHTML = "";

  KARAKTERLER.forEach((karakter) => {
    const buton = document.createElement("button");
    buton.type = "button";
    buton.className = "avatar-secenek";
    if (durum[seciliAnahtar] === karakter.id) {
      buton.classList.add("secili");
    }

    const gorsel = document.createElement("span");
    gorsel.className = "avatar-secenek-gorsel";
    gorsel.appendChild(avatarIcerigiOlustur(karakter));

    const etiket = document.createElement("span");
    etiket.className = "avatar-secenek-etiket";
    etiket.textContent = karakter.etiket;

    buton.append(gorsel, etiket);
    buton.addEventListener("click", () => {
      durum[seciliAnahtar] = karakter.id;
      konteyner.querySelectorAll(".avatar-secenek").forEach((b) => b.classList.remove("secili"));
      buton.classList.add("secili");
    });

    konteyner.appendChild(buton);
  });
}

// ---------------- ÖNİZLEME OYUNCU LİSTESİ ----------------
// Firebase bağlanana kadar kendi kartın + 3 örnek arkadaş oluşturur
function testOyunculariHazirla(ben) {
  const bosKarakterler = KARAKTERLER.filter((k) => k.id !== ben.avatar);
  const ornekIsimler = ["Deniz", "Kerem", "Zeynep"];
  const arkadaslar = ornekIsimler.map((ad, idx) => ({
    ad,
    avatar: bosKarakterler[idx].id,
    kelime: ORNEK_KELIMELER[idx + 1],
    benMi: false,
  }));

  return [
    { ...ben, kelime: ORNEK_KELIMELER[0], benMi: true },
    ...arkadaslar,
  ];
}

// ---------------- LOBİ & OYUN ÇİZİMİ ----------------
function lobiCiz() {
  document.getElementById("lobi-oda-kodu").textContent = durum.odaKodu;
  document.getElementById("lobi-ayar-ozeti").textContent =
    `${durum.havuz} · ${durum.kelimeSayisi} kelime · Maks ${durum.kisiSiniri} kişi`;

  const liste = document.getElementById("lobi-oyuncu-listesi");
  liste.innerHTML = "";

  durum.oyuncular.forEach((o) => {
    const kart = document.createElement("div");
    kart.className = "lobi-oyuncu-kart";
    if (o.benMi) kart.classList.add("ben");

    const avatarKutu = document.createElement("div");
    avatarKutu.className = "oyuncu-avatar-kutu";
    avatarKutu.appendChild(avatarIcerigiOlustur(karakterBul(o.avatar)));

    const adEl = document.createElement("div");
    adEl.className = "lobi-oyuncu-ad";
    adEl.textContent = o.benMi ? `${o.ad} (Sen)` : o.ad;

    kart.append(avatarKutu, adEl);
    liste.appendChild(kart);
  });
}

function oyunCiz() {
  document.getElementById("oyun-oda-etiket").textContent = `Oda: ${durum.odaKodu}`;
  document.getElementById("oyun-kelime-etiket").textContent =
    `${durum.havuz} · ${durum.kelimeSayisi} kelime`;

  const alan = document.getElementById("oyun-oyuncular");
  alan.innerHTML = "";

  durum.oyuncular.forEach((o) => {
    const kart = document.createElement("div");
    kart.className = "oyuncu-kart";
    if (o.benMi) kart.classList.add("ben");

    // 1) Karakter
    const avatarKutu = document.createElement("div");
    avatarKutu.className = "oyuncu-avatar-kutu";
    avatarKutu.appendChild(avatarIcerigiOlustur(karakterBul(o.avatar)));

    // 2) Lakap
    const lakapEl = document.createElement("div");
    lakapEl.className = "oyuncu-lakap";
    lakapEl.textContent = o.ad;

    // 3) Lakabın hemen altında Kelime (kendi kartında gizli)
    const kelimeEl = document.createElement("div");
    kelimeEl.className = "oyuncu-kelime";
    kelimeEl.textContent = o.benMi ? "???" : o.kelime;

    kart.append(avatarKutu, lakapEl, kelimeEl);
    alan.appendChild(kart);
  });
}

// ---------------- OLAYLAR ----------------
karakterSeciciCiz("kur-avatar-listesi", "seciliAvatarKur");
karakterSeciciCiz("katil-avatar-listesi", "seciliAvatarKatil");

document.getElementById("btn-oda-kur-ac").addEventListener("click", () => {
  hataGoster("kur-hata", "");
  modalAc("modal-oda-kur");
});

document.getElementById("btn-oda-katil-ac").addEventListener("click", () => {
  hataGoster("katil-hata", "");
  modalAc("modal-oda-katil");
});

document.getElementById("btn-nasil-oynanir").addEventListener("click", () => {
  modalAc("modal-bilgi");
});

document.querySelectorAll("[data-kapat]").forEach((btn) => {
  btn.addEventListener("click", () => modalKapat(btn.closest(".modal-arka")));
});

document.querySelectorAll(".modal-arka").forEach((modal) => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modalKapat(modal);
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.querySelectorAll(".modal-arka").forEach((m) => modalKapat(m));
  }
});

// Oda Kur Formu
document.getElementById("form-oda-kur").addEventListener("submit", (e) => {
  e.preventDefault();
  const ad = document.getElementById("kur-isim").value.trim();
  if (!ad) {
    hataGoster("kur-hata", "Lütfen bir isim veya lakap yaz.");
    return;
  }

  durum.odaKodu = rastgeleOdaKodu();
  durum.kisiSiniri = Number(document.getElementById("kur-kisi-siniri").value);
  durum.kelimeSayisi = Number(document.getElementById("kur-kelime-sayisi").value);
  durum.havuz = document.getElementById("kur-havuz").value;
  durum.ben = { ad, avatar: durum.seciliAvatarKur };
  durum.oyuncular = testOyunculariHazirla(durum.ben);

  modalKapat(document.getElementById("modal-oda-kur"));
  lobiCiz();
  ekranGoster("ekran-lobi");
});

// Odaya Katıl Formu
document.getElementById("form-oda-katil").addEventListener("submit", (e) => {
  e.preventDefault();
  const kod = document.getElementById("katil-kod").value.trim().toUpperCase();
  const ad = document.getElementById("katil-isim").value.trim();

  if (kod.length !== 4) {
    hataGoster("katil-hata", "4 haneli oda kodunu eksiksiz gir.");
    return;
  }
  if (!ad) {
    hataGoster("katil-hata", "Lütfen bir isim veya lakap yaz.");
    return;
  }

  durum.odaKodu = kod;
  durum.ben = { ad, avatar: durum.seciliAvatarKatil };
  durum.oyuncular = testOyunculariHazirla(durum.ben);

  modalKapat(document.getElementById("modal-oda-katil"));
  lobiCiz();
  ekranGoster("ekran-lobi");
});

// Lobi & Oyun Geçişleri
document.getElementById("btn-kodu-kopyala").addEventListener("click", async (e) => {
  try {
    await navigator.clipboard.writeText(durum.odaKodu);
    e.target.textContent = "Kopyalandı";
    setTimeout(() => (e.target.textContent = "Kopyala"), 1200);
  } catch {
    e.target.textContent = durum.odaKodu;
  }
});

document.getElementById("btn-lobiden-cik").addEventListener("click", () => ekranGoster("ekran-ana"));

document.getElementById("btn-oyunu-baslat").addEventListener("click", () => {
  oyunCiz();
  ekranGoster("ekran-oyun");
});

document.getElementById("btn-lobiye-don").addEventListener("click", () => ekranGoster("ekran-lobi"));