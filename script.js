import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {
  getDatabase,
  ref,
  set,
  get,
  update,
  remove,
  onValue,
  onDisconnect,
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js";

// Firebase bağlantısı (senin projen)
const firebaseConfig = {
  apiKey: "AIzaSyAmUW-euo-6IxOpXmDPm0F9BrcuUSVgEcc",
  authDomain: "ben-kimim-3b0ae.firebaseapp.com",
  databaseURL: "https://ben-kimim-3b0ae-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "ben-kimim-3b0ae",
  storageBucket: "ben-kimim-3b0ae.firebasestorage.app",
  messagingSenderId: "227636035076",
  appId: "1:227636035076:web:503dbefb315facb7fc7f51",
  measurementId: "G-MQ79JSL889",
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// 8 yer tutucu karakter.
// İleride kendi çizimlerini/renderlarını assets/avatars/ içine atıp
// avatarIcerigiOlustur fonksiyonundaki SVG yerine <img> döndürmen yeterli.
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

// 2. adımda kelimeler.js ile 40-80 kelimelik tam havuza geçecek
const ORNEK_KELIMELER = [
  "İskender",
  "Karnıyarık",
  "Menemen",
  "Baklava",
  "Lahmacun",
  "Mantı",
  "Kumpir",
  "Börek",
  "Sarma",
  "Künefe",
  "Mercimek Çorbası",
  "Pide",
];

// Her sekme / cihaz için benzersiz oyuncu kimliği
function oyuncuIdAl() {
  let id = sessionStorage.getItem("ben_kimim_oyuncu_id");
  if (!id) {
    id = "o_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
    sessionStorage.setItem("ben_kimim_oyuncu_id", id);
  }
  return id;
}

const benimId = oyuncuIdAl();

const durum = {
  seciliAvatarKur: KARAKTERLER[0].id,
  seciliAvatarKatil: KARAKTERLER[1].id,
  odaKodu: "",
  kurucuId: "",
  odaAsama: "lobi",
  kisiSiniri: 6,
  kelimeSayisi: 40,
  havuz: "Türk Yemekleri",
  ben: null,
  oyuncular: [],
};

let odaDinleyiciKapat = null;
let odadanCikiyorum = false;
let yenidenEkleniyor = false;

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

function karistir(dizi) {
  const kopya = [...dizi];
  for (let i = kopya.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kopya[i], kopya[j]] = [kopya[j], kopya[i]];
  }
  return kopya;
}

function kurucuMu() {
  return Boolean(durum.kurucuId && durum.kurucuId === benimId);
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

function aktifKurucuBelirle(kayitliKurucuId, oyuncular) {
  if (oyuncular.some((o) => o.id === kayitliKurucuId)) {
    return kayitliKurucuId;
  }
  return oyuncular.length > 0 ? oyuncular[0].id : kayitliKurucuId;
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

// ---------------- FIREBASE ODA İŞLEMLERİ ----------------
async function cikisKancasiKur(kod) {
  try {
    const oyuncuRef = ref(db, `odalar/${kod}/oyuncular/${benimId}`);
    await onDisconnect(oyuncuRef).remove();
  } catch (err) {
    console.warn("onDisconnect kurulamadı:", err);
  }
}

function dinleyiciyiDurdur() {
  if (typeof odaDinleyiciKapat === "function") {
    odaDinleyiciKapat();
    odaDinleyiciKapat = null;
  }
}

function odaDinlemeyiBaslat(kod) {
  dinleyiciyiDurdur();
  odadanCikiyorum = false;

  const odaRef = ref(db, `odalar/${kod}`);

  odaDinleyiciKapat = onValue(
    odaRef,
    async (snapshot) => {
      if (!snapshot.exists()) {
        dinleyiciyiDurdur();
        durum.odaKodu = "";
        durum.kurucuId = "";
        durum.oyuncular = [];
        durum.ben = null;
        ekranGoster("ekran-ana");
        return;
      }

      const oda = snapshot.val();
      const ayarlar = oda.ayarlar || {};
      durum.odaKodu = oda.kod || kod;
      durum.odaAsama = oda.durum || "lobi";
      durum.kisiSiniri = Number(ayarlar.kisiSiniri || 6);
      durum.kelimeSayisi = Number(ayarlar.kelimeSayisi || 40);
      durum.havuz = ayarlar.havuz || "Türk Yemekleri";

      const hamOyuncular = oda.oyuncular ? Object.values(oda.oyuncular) : [];
      hamOyuncular.sort((a, b) => (a.katilmaZamani || 0) - (b.katilmaZamani || 0));

      // Telefonda WhatsApp'a geçip dönünce bağlantı koptuğu için silindiyse kendini geri ekle
      const benListede = hamOyuncular.some((o) => o.id === benimId);
      if (!benListede && !odadanCikiyorum && durum.ben && !yenidenEkleniyor) {
        if (hamOyuncular.length < durum.kisiSiniri) {
          yenidenEkleniyor = true;
          try {
            const oyuncuRef = ref(db, `odalar/${kod}/oyuncular/${benimId}`);
            await set(oyuncuRef, {
              id: benimId,
              ad: durum.ben.ad,
              avatar: durum.ben.avatar,
              kelime: durum.ben.kelime || "",
              katilmaZamani: Date.now(),
            });
            await cikisKancasiKur(kod);
          } catch (err) {
            console.error("Odaya yeniden bağlanılamadı:", err);
          } finally {
            yenidenEkleniyor = false;
          }
          return;
        }
      }

      durum.oyuncular = hamOyuncular.map((o) => {
        const benMi = o.id === benimId;
        if (benMi && durum.ben) {
          durum.ben.kelime = o.kelime || "";
        }
        return {
          ...o,
          kelime: o.kelime || "",
          benMi,
        };
      });

      durum.kurucuId = aktifKurucuBelirle(oda.kurucuId || "", durum.oyuncular);

      if (durum.odaAsama === "oyun") {
        oyunCiz();
        ekranGoster("ekran-oyun");
      } else {
        lobiCiz();
        ekranGoster("ekran-lobi");
      }
    },
    (error) => {
      console.error("Firebase dinleme hatası:", error);
    }
  );
}

async function odadanCik() {
  const kod = durum.odaKodu;
  if (!kod) {
    ekranGoster("ekran-ana");
    return;
  }

  odadanCikiyorum = true;
  const kalanOyuncuSayisi = durum.oyuncular.filter((o) => o.id !== benimId).length;
  dinleyiciyiDurdur();

  try {
    const oyuncuRef = ref(db, `odalar/${kod}/oyuncular/${benimId}`);
    await onDisconnect(oyuncuRef).cancel();

    if (kalanOyuncuSayisi === 0) {
      await remove(ref(db, `odalar/${kod}`));
    } else {
      await remove(oyuncuRef);
    }
  } catch (err) {
    console.error("Odadan çıkarken hata:", err);
  } finally {
    durum.odaKodu = "";
    durum.kurucuId = "";
    durum.oyuncular = [];
    durum.ben = null;
    odadanCikiyorum = false;
    ekranGoster("ekran-ana");
  }
}

// ---------------- LOBİ & OYUN ÇİZİMİ ----------------
function lobiCiz() {
  document.getElementById("lobi-oda-kodu").textContent = durum.odaKodu;
  document.getElementById("lobi-ayar-ozeti").textContent =
    `${durum.havuz} · ${durum.kelimeSayisi} kelime · Maks ${durum.kisiSiniri} kişi`;

  const listeBaslik = document.querySelector(".lobi-liste-baslik");
  if (listeBaslik) {
    listeBaslik.textContent = `Oyuncular (${durum.oyuncular.length}/${durum.kisiSiniri})`;
  }

  const liste = document.getElementById("lobi-oyuncu-listesi");
  liste.innerHTML = "";

  durum.oyuncular.forEach((o) => {
    const kart = document.createElement("div");
    kart.className = "lobi-oyuncu-kart";
    if (o.benMi) kart.classList.add("ben");

    const avatarKutu = document.createElement("div");
    avatarKutu.className = "oyuncu-avatar-kutu";
    avatarKutu.appendChild(avatarIcerigiOlustur(karakterBul(o.avatar)));

    const etiketler = [];
    if (o.benMi) etiketler.push("Sen");
    if (o.id === durum.kurucuId) etiketler.push("Kurucu");

    const adEl = document.createElement("div");
    adEl.className = "lobi-oyuncu-ad";
    adEl.textContent = etiketler.length > 0 ? `${o.ad} (${etiketler.join(" · ")})` : o.ad;

    kart.append(avatarKutu, adEl);
    liste.appendChild(kart);
  });

  const btnBaslat = document.getElementById("btn-oyunu-baslat");
  if (kurucuMu()) {
    btnBaslat.disabled = false;
    btnBaslat.textContent = "Oyunu Başlat";
  } else {
    btnBaslat.disabled = true;
    btnBaslat.textContent = "Kurucu bekleniyor...";
  }
}

function oyunCiz() {
  document.getElementById("oyun-oda-etiket").textContent = `Oda: ${durum.odaKodu}`;
  document.getElementById("oyun-kelime-etiket").textContent =
    `${durum.havuz} · ${durum.kelimeSayisi} kelime`;

  const btnDon = document.getElementById("btn-lobiye-don");
  btnDon.textContent = kurucuMu() ? "← Lobi" : "← Çık";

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
    lakapEl.textContent = o.benMi ? `${o.ad} (Sen)` : o.ad;

    // 3) Lakabın hemen altında Kelime (kendi kartında gizli)
    const kelimeEl = document.createElement("div");
    kelimeEl.className = "oyuncu-kelime";
    kelimeEl.textContent = o.benMi ? "???" : o.kelime || "-";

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
document.getElementById("form-oda-kur").addEventListener("submit", async (e) => {
  e.preventDefault();
  hataGoster("kur-hata", "");

  const ad = document.getElementById("kur-isim").value.trim();
  if (!ad) {
    hataGoster("kur-hata", "Lütfen bir isim veya lakap yaz.");
    return;
  }

  const gonderBtn = e.target.querySelector('button[type="submit"]');
  const eskiYazi = gonderBtn.textContent;
  gonderBtn.disabled = true;
  gonderBtn.textContent = "Oluşturuluyor...";

  try {
    let kod = "";
    for (let deneme = 0; deneme < 5; deneme++) {
      const aday = rastgeleOdaKodu();
      const varMi = await get(ref(db, `odalar/${aday}`));
      if (!varMi.exists()) {
        kod = aday;
        break;
      }
    }

    if (!kod) {
      throw new Error("Uygun oda kodu üretilemedi, tekrar dene.");
    }

    const kisiSiniri = Number(document.getElementById("kur-kisi-siniri").value);
    const kelimeSayisi = Number(document.getElementById("kur-kelime-sayisi").value);
    const havuz = document.getElementById("kur-havuz").value;

    const yeniOda = {
      kod,
      durum: "lobi",
      kurucuId: benimId,
      ayarlar: {
        kisiSiniri,
        kelimeSayisi,
        havuz,
      },
      olusturmaZamani: Date.now(),
      oyuncular: {
        [benimId]: {
          id: benimId,
          ad,
          avatar: durum.seciliAvatarKur,
          kelime: "",
          katilmaZamani: Date.now(),
        },
      },
    };

    await set(ref(db, `odalar/${kod}`), yeniOda);
    durum.odaKodu = kod;
    durum.ben = { ad, avatar: durum.seciliAvatarKur, kelime: "" };

    await cikisKancasiKur(kod);
    modalKapat(document.getElementById("modal-oda-kur"));
    odaDinlemeyiBaslat(kod);
  } catch (err) {
    console.error("Oda kurma hatası:", err);
    hataGoster("kur-hata", "Oda kurulamadı: " + (err.message || "Bağlantı hatası."));
  } finally {
    gonderBtn.disabled = false;
    gonderBtn.textContent = eskiYazi;
  }
});

// Odaya Katıl Formu
document.getElementById("form-oda-katil").addEventListener("submit", async (e) => {
  e.preventDefault();
  hataGoster("katil-hata", "");

  const kod = document.getElementById("katil-kod").value.replace(/\s+/g, "").toUpperCase();
  const ad = document.getElementById("katil-isim").value.trim();

  if (kod.length !== 4) {
    hataGoster("katil-hata", "4 haneli oda kodunu eksiksiz gir.");
    return;
  }
  if (!ad) {
    hataGoster("katil-hata", "Lütfen bir isim veya lakap yaz.");
    return;
  }

  const gonderBtn = e.target.querySelector('button[type="submit"]');
  const eskiYazi = gonderBtn.textContent;
  gonderBtn.disabled = true;
  gonderBtn.textContent = "Bağlanılıyor...";

  try {
    const odaRef = ref(db, `odalar/${kod}`);
    const snap = await get(odaRef);

    if (!snap.exists()) {
      hataGoster("katil-hata", "Bu koda ait bir oda bulunamadı.");
      return;
    }

    const oda = snap.val();
    const mevcutOyuncular = oda.oyuncular || {};
    const oyuncuSayisi = Object.keys(mevcutOyuncular).length;
    const kisiSiniri = Number(oda.ayarlar?.kisiSiniri || 6);
    const zatenIcinde = Boolean(mevcutOyuncular[benimId]);

    if (!zatenIcinde && oda.durum === "oyun") {
      hataGoster("katil-hata", "Bu odada oyun zaten başlamış.");
      return;
    }
    if (!zatenIcinde && oyuncuSayisi >= kisiSiniri) {
      hataGoster("katil-hata", "Bu oda dolu.");
      return;
    }

    await set(ref(db, `odalar/${kod}/oyuncular/${benimId}`), {
      id: benimId,
      ad,
      avatar: durum.seciliAvatarKatil,
      kelime: mevcutOyuncular[benimId]?.kelime || "",
      katilmaZamani: mevcutOyuncular[benimId]?.katilmaZamani || Date.now(),
    });

    durum.odaKodu = kod;
    durum.ben = { ad, avatar: durum.seciliAvatarKatil, kelime: "" };

    await cikisKancasiKur(kod);
    modalKapat(document.getElementById("modal-oda-katil"));
    odaDinlemeyiBaslat(kod);
  } catch (err) {
    console.error("Odaya katılma hatası:", err);
    hataGoster("katil-hata", "Odaya katılınamadı: " + (err.message || "Bağlantı hatası."));
  } finally {
    gonderBtn.disabled = false;
    gonderBtn.textContent = eskiYazi;
  }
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

document.getElementById("btn-lobiden-cik").addEventListener("click", () => {
  odadanCik();
});

document.getElementById("btn-oyunu-baslat").addEventListener("click", async () => {
  if (!kurucuMu() || !durum.odaKodu) return;

  const btn = document.getElementById("btn-oyunu-baslat");
  btn.disabled = true;

  try {
    const karisik = karistir(ORNEK_KELIMELER);
    const guncelleme = { durum: "oyun" };

    durum.oyuncular.forEach((o, idx) => {
      guncelleme[`oyuncular/${o.id}/kelime`] = karisik[idx % karisik.length];
    });

    await update(ref(db, `odalar/${durum.odaKodu}`), guncelleme);
  } catch (err) {
    console.error("Oyun başlatma hatası:", err);
    btn.disabled = false;
  }
});

document.getElementById("btn-lobiye-don").addEventListener("click", async () => {
  if (!durum.odaKodu) return;

  if (kurucuMu()) {
    try {
      await update(ref(db, `odalar/${durum.odaKodu}`), { durum: "lobi" });
    } catch (err) {
      console.error("Lobiye dönüş hatası:", err);
    }
  } else {
    odadanCik();
  }
});