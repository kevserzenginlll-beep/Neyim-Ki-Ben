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
  runTransaction,
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js";
import { KELIME_HAVUZLARI } from "./kelimeler.js";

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

// Puan ayarları
const SIRA_PUANLARI = [23.5, 21, 19, 17, 15, 13, 11, 9, 7, 6, 5, 4, 3, 2, 1];
const YANLIS_PUANI = 0.5;
const VARSAYILAN_SIRA_SURESI = 120;
const KRITIK_SURE_ESIGI = 15;
const KARAKTER_GORSEL_KULLAN = false;

// 8 yer tutucu karakter.
const KARAKTERLER = [
  { id: "karakter_1", etiket: "K1", renk: "#4A6FA5", dosya: "assets/avatars/karakter_1.webp" },
  { id: "karakter_2", etiket: "K2", renk: "#5D8A72", dosya: "assets/avatars/karakter_2.webp" },
  { id: "karakter_3", etiket: "K3", renk: "#B55E45", dosya: "assets/avatars/karakter_3.webp" },
  { id: "karakter_4", etiket: "K4", renk: "#7A6A9B", dosya: "assets/avatars/karakter_4.webp" },
  { id: "karakter_5", etiket: "K5", renk: "#7D5E46", dosya: "assets/avatars/karakter_5.webp" },
  { id: "karakter_6", etiket: "K6", renk: "#4F818E", dosya: "assets/avatars/karakter_6.webp" },
  { id: "karakter_7", etiket: "K7", renk: "#C26B8A", dosya: "assets/avatars/karakter_7.webp" },
  { id: "karakter_8", etiket: "K8", renk: "#64748B", dosya: "assets/avatars/karakter_8.webp" },
  { id: "karakter_9", etiket: "K9", renk: "#C99036", dosya: "assets/avatars/karakter_9.webp" },
  { id: "karakter_10", etiket: "K10", renk: "#3B7A4A", dosya: "assets/avatars/karakter_10.webp" },
  { id: "karakter_11", etiket: "K11", renk: "#8C3B58", dosya: "assets/avatars/karakter_11.webp" },
  { id: "karakter_12", etiket: "K12", renk: "#3E5591", dosya: "assets/avatars/karakter_12.webp" },
  { id: "karakter_13", etiket: "K13", renk: "#7FA35B", dosya: "assets/avatars/karakter_13.webp" },
  { id: "karakter_14", etiket: "K14", renk: "#B24438", dosya: "assets/avatars/karakter_14.webp" },
  { id: "karakter_15", etiket: "K15", renk: "#388E87", dosya: "assets/avatars/karakter_15.webp" },
  { id: "karakter_16", etiket: "K16", renk: "#8D5084", dosya: "assets/avatars/karakter_16.webp" },
  { id: "karakter_17", etiket: "K17", renk: "#B5A442", dosya: "assets/avatars/karakter_17.webp" },
  { id: "karakter_18", etiket: "K18", renk: "#D48A5A", dosya: "assets/avatars/karakter_18.webp" },
  { id: "karakter_19", etiket: "K19", renk: "#4A90B8", dosya: "assets/avatars/karakter_19.webp" },
  { id: "karakter_20", etiket: "K20", renk: "#4D382B", dosya: "assets/avatars/karakter_20.webp" },
];

const KELIME_SAYFA_BASI = 20;
const MASAUSTU_MIN_GENISLIK = 860;
const DOKUNMATIK_OFSET_X = -10;
const DOKUNMATIK_OFSET_Y = -44;

// Sunucu saat farkı (telefon ve bilgisayarda aynı saniye görünsün)
let sunucuSaatFarki = 0;
onValue(ref(db, ".info/serverTimeOffset"), (snap) => {
  sunucuSaatFarki = Number(snap.val() || 0);
});

function sunucuSimdi() {
  return Date.now() + sunucuSaatFarki;
}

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
  oyunId: "",
  mevcutTur: 0,
  toplamTur: 3,
  siraSuresi: VARSAYILAN_SIRA_SURESI,
  kisiSiniri: 6,
  kelimeSayisi: 40,
  havuz: "Türk Yemekleri",
  oyunKelimeleri: [],
  kullanilanGizliKelimeler: [],
  turBilenler: { sayac: 0, kayitlar: {} },
  turGecmisi: {},
  sira: {
    oyuncuId: "",
    turNo: 0,
    siraNo: 0,
    baslangicZamani: 0,
    bitisZamani: 0,
  },
  ben: null,
  oyuncular: [],
};

// Defter & kalem-silgi durumu (her oyuncuya özel, yerel tutulur)
const defterDurum = {
  arac: "kalem",
  renk: "#1f2937",
  ofsetAcik: true,
  sayfaIndex: 0,
  sayfaCizimleri: {},
  cizimGecmisi: [],
};

let odaDinleyiciKapat = null;
let odadanCikiyorum = false;
let yenidenEkleniyor = false;
let sonCizilenOyunId = null;
let sonCiftSayfaDurumu = window.innerWidth >= MASAUSTU_MIN_GENISLIK;
let turBitirmeZamanlayici = null;
let turBitiriliyor = false;

// Sıra zamanlayıcı kontrolü
let siraSayacInterval = null;
let siraGecisYapiliyor = false;
let sonZamanAsimiSiraNo = -1;
let sonZamanAsimiDenemeZamani = 0;
let sonOtoGecisSiraNo = -1;
let sonOtoGecisDenemeZamani = 0;

// Tahmin & onay modalı durumu
let seciliTahminKelime = "";
let onayAksiyon = "cikis"; // "cikis" | "tur_bitir"

// ---------------- YARDIMCILAR ----------------
function karakterBul(id) {
  return KARAKTERLER.find((k) => k.id === id) || KARAKTERLER[0];
}

function puanFormat(puan) {
  const sayi = Number(puan || 0);
  return Number.isInteger(sayi) ? String(sayi) : sayi.toFixed(1).replace(/\.0$/, "");
}

function turKelimeleriSec(havuzAdi, istenenSayi) {
  if (havuzAdi !== "Karışık") {
    const kaynak = KELIME_HAVUZLARI[havuzAdi] || KELIME_HAVUZLARI["Türk Yemekleri"];
    return karistir(kaynak).slice(0, istenenSayi);
  }

  const havuzAdlari = Object.keys(KELIME_HAVUZLARI);
  const karisikHavuzlar = havuzAdlari.map((ad) => karistir(KELIME_HAVUZLARI[ad]));
  const sonuc = [];
  let sira = 0;

  while (sonuc.length < istenenSayi) {
    let eklendi = false;
    for (let i = 0; i < karisikHavuzlar.length && sonuc.length < istenenSayi; i++) {
      if (sira < karisikHavuzlar[i].length) {
        const kelime = karisikHavuzlar[i][sira];
        if (!sonuc.includes(kelime)) {
          sonuc.push(kelime);
        }
        eklendi = true;
      }
    }
    if (!eklendi) break;
    sira++;
  }

  return karistir(sonuc);
}

function avatarSiluetOlustur(karakter) {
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

function avatarIcerigiOlustur(karakter) {
  if (!KARAKTER_GORSEL_KULLAN || !karakter.dosya) {
    return avatarSiluetOlustur(karakter);
  }

  const img = document.createElement("img");
  img.src = karakter.dosya;
  img.alt = karakter.etiket;
  img.loading = "lazy";
  img.decoding = "async";
  img.onerror = () => {
    img.replaceWith(avatarSiluetOlustur(karakter));
  };
  return img;
}

function rastgeleOdaKodu() {
  const harfler = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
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

function siraBendeMi() {
  return Boolean(durum.sira.oyuncuId && durum.sira.oyuncuId === benimId);
}

function aktifOyunculariGetir(oyuncular = durum.oyuncular, kayitlar = durum.turBilenler.kayitlar || {}) {
  return oyuncular.filter(
    (o) => !kayitlar[o.id] && o.turDurum !== "bildi" && o.turDurum !== "yanlis"
  );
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

function oyuncuToplamPuan(oyuncuId) {
  let toplam = 0;
  Object.values(durum.turGecmisi || {}).forEach((tur) => {
    if (tur && tur[oyuncuId]) {
      toplam += Number(tur[oyuncuId].puan || 0);
    }
  });

  if (durum.odaAsama === "oyun") {
    const buTurYazildiMi = Boolean(durum.turGecmisi?.[durum.mevcutTur]?.[oyuncuId]);
    if (!buTurYazildiMi) {
      const aktifKayit = durum.turBilenler?.kayitlar?.[oyuncuId];
      if (aktifKayit) {
        toplam += Number(aktifKayit.puan || 0);
      } else {
        const oyuncu = durum.oyuncular.find((o) => o.id === oyuncuId);
        if (oyuncu?.turDurum === "yanlis") {
          toplam += YANLIS_PUANI;
        }
      }
    }
  }
  return toplam;
}

function tumOyuncularBittiMi(oyuncular, kayitlar) {
  if (!oyuncular.length) return false;
  return oyuncular.every(
    (o) => Boolean(kayitlar[o.id]) || o.turDurum === "bildi" || o.turDurum === "yanlis"
  );
}

// ---------------- SIRA VE SAYAÇ YÖNETİMİ ----------------
function siraSayacBaslat() {
  if (siraSayacInterval) return;
  siraSayacInterval = setInterval(siraSayacGuncelle, 250);
}

function siraSayacDurdur() {
  if (siraSayacInterval) {
    clearInterval(siraSayacInterval);
    siraSayacInterval = null;
  }
}

function sonrakiAktifOyuncuBul(mevcutOyuncuId, haricId = "") {
  const kayitlar = durum.turBilenler.kayitlar || {};
  const tumu = durum.oyuncular;
  if (!tumu.length) return null;

  const aktifMi = (o) =>
    o.id !== haricId &&
    !kayitlar[o.id] &&
    o.turDurum !== "bildi" &&
    o.turDurum !== "yanlis";

  const suankiIndex = tumu.findIndex((o) => o.id === mevcutOyuncuId);
  for (let adim = 1; adim <= tumu.length; adim++) {
    const aday = tumu[(suankiIndex + adim + tumu.length) % tumu.length];
    if (aktifMi(aday)) return aday;
  }
  return null;
}

async function siraBaslatKurucu() {
  if (!kurucuMu() || !durum.odaKodu || durum.odaAsama !== "oyun") return;
  const aktifler = aktifOyunculariGetir();
  if (!aktifler.length) return;

  const simdi = sunucuSimdi();
  const sureMs = Math.max(10, Number(durum.siraSuresi || VARSAYILAN_SIRA_SURESI)) * 1000;
  await set(ref(db, `odalar/${durum.odaKodu}/sira`), {
    oyuncuId: aktifler[0].id,
    turNo: durum.mevcutTur,
    siraNo: 1,
    baslangicZamani: simdi,
    bitisZamani: simdi + sureMs,
  });
}

async function sonrakiSirayaGec({
  beklenenSiraNo = durum.sira.siraNo,
  beklenenOyuncuId = durum.sira.oyuncuId,
  zamanAsimiMi = false,
  haricId = "",
} = {}) {
  if (!durum.odaKodu || durum.odaAsama !== "oyun" || siraGecisYapiliyor) return;

  const hedef = sonrakiAktifOyuncuBul(beklenenOyuncuId, haricId);
  if (!hedef) return;

  siraGecisYapiliyor = true;
  const atlaBtn = document.getElementById("btn-sirayi-atla");
  if (atlaBtn) atlaBtn.disabled = true;

  try {
    const sureMs = Math.max(10, Number(durum.siraSuresi || VARSAYILAN_SIRA_SURESI)) * 1000;
    const siraRef = ref(db, `odalar/${durum.odaKodu}/sira`);

    await runTransaction(siraRef, (mevcut) => {
      if (!mevcut || typeof mevcut !== "object") return;
      if (Number(mevcut.turNo || 0) !== durum.mevcutTur) return;
      if (Number(mevcut.siraNo || 0) !== Number(beklenenSiraNo || 0)) return;

      const simdi = sunucuSimdi();
      if (zamanAsimiMi && Number(mevcut.bitisZamani || 0) > simdi + 250) {
        return;
      }

      return {
        oyuncuId: hedef.id,
        turNo: durum.mevcutTur,
        siraNo: Number(mevcut.siraNo || 0) + 1,
        baslangicZamani: simdi,
        bitisZamani: simdi + sureMs,
      };
    });
  } catch (err) {
    console.error("Sıra geçiş hatası:", err);
  } finally {
    siraGecisYapiliyor = false;
    siraSayacGuncelle();
  }
}

function siraSayacGuncelle() {
  if (durum.odaAsama !== "oyun") return;

  const gosterge = document.getElementById("sira-gostergesi");
  const etiket = document.getElementById("sira-etiket");
  const sayac = document.getElementById("sira-sayac");
  const cubuk = document.getElementById("sira-ilerleme-cubuk");
  const atlaBtn = document.getElementById("btn-sirayi-atla");
  if (!gosterge || !etiket || !sayac || !cubuk) return;

  const aktifler = aktifOyunculariGetir();
  const siraOyuncu = durum.oyuncular.find((o) => o.id === durum.sira.oyuncuId);

  if (!aktifler.length || !siraOyuncu || !durum.sira.bitisZamani) {
    gosterge.className = "sira-gostergesi";
    etiket.textContent = aktifler.length ? "Sıra hazırlanıyor" : "Tur bitiyor...";
    sayac.textContent = "-- sn";
    cubuk.className = "sira-ilerleme-cubuk";
    cubuk.style.width = "0%";
    if (atlaBtn) atlaBtn.disabled = true;
    return;
  }

  const simdi = sunucuSimdi();
  const kalanMs = Math.max(0, Number(durum.sira.bitisZamani) - simdi);
  const kalanSn = Math.ceil(kalanMs / 1000);
  const toplamMs = Math.max(1000, Number(durum.siraSuresi || VARSAYILAN_SIRA_SURESI) * 1000);
  const oran = Math.max(0, Math.min(100, (kalanMs / toplamMs) * 100));

  const bende = siraOyuncu.id === benimId;
  const kritik = kalanSn <= KRITIK_SURE_ESIGI;

  gosterge.className = "sira-gostergesi";
  if (bende) gosterge.classList.add("benim-siram");
  if (kritik) gosterge.classList.add("az-kaldi");

  etiket.textContent = bende ? "Sıra Sende" : `Sıra: ${siraOyuncu.ad}`;
  sayac.textContent = `${kalanSn} sn`;

  cubuk.className = "sira-ilerleme-cubuk";
  if (bende) cubuk.classList.add("benim-siram");
  if (kritik) cubuk.classList.add("az-kaldi");
  cubuk.style.width = `${oran}%`;

  // Üstteki aktif oyuncu kartındaki saniyeyi anlık güncelle
  document.querySelectorAll(".oyuncu-kart.sirada").forEach((kart) => {
    kart.classList.toggle("sirada-acil", kritik);
  });
  document.querySelectorAll("[data-sira-sayac]").forEach((rozet) => {
    rozet.classList.toggle("acil", kritik);
    rozet.textContent = `${bende ? "Sıra sende" : "Sıra"} · ${kalanSn} sn`;
  });

  if (atlaBtn) {
    atlaBtn.disabled = siraGecisYapiliyor || aktifler.length <= 1 || !(bende || kurucuMu());
  }

  // Süre bittiyse aktif oyuncu veya kurucu sırayı devretsin (transaction tek geçiş garantiler)
  if (kalanMs <= 0 && (bende || kurucuMu()) && !siraGecisYapiliyor) {
    const ayniDeneme =
      sonZamanAsimiSiraNo === durum.sira.siraNo && Date.now() - sonZamanAsimiDenemeZamani < 2000;
    if (!ayniDeneme) {
      sonZamanAsimiSiraNo = durum.sira.siraNo;
      sonZamanAsimiDenemeZamani = Date.now();
      sonrakiSirayaGec({
        beklenenSiraNo: durum.sira.siraNo,
        beklenenOyuncuId: durum.sira.oyuncuId,
        zamanAsimiMi: true,
      });
    }
  }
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

// ---------------- SAYFALI DEFTER & KALEM/SİLGİ ----------------
function ciftSayfaMi() {
  return window.innerWidth >= MASAUSTU_MIN_GENISLIK;
}

function toplamSayfaSayisi() {
  return Math.max(1, Math.ceil(durum.oyunKelimeleri.length / KELIME_SAYFA_BASI));
}

function gorunenSayfaIndeksleri() {
  const toplam = toplamSayfaSayisi();
  const cift = ciftSayfaMi();
  if (!cift) {
    return [Math.min(defterDurum.sayfaIndex, toplam - 1)];
  }
  const bas = Math.floor(defterDurum.sayfaIndex / 2) * 2;
  const liste = [bas];
  if (bas + 1 < toplam) liste.push(bas + 1);
  return liste;
}

function defteriSifirla() {
  defterDurum.sayfaIndex = 0;
  defterDurum.sayfaCizimleri = {};
  defterDurum.cizimGecmisi = [];
}

function canvasCizimUygula(ctx, genislik, yukseklik, cizgiler) {
  ctx.clearRect(0, 0, genislik, yukseklik);
  if (!cizgiler || !cizgiler.length) return;

  cizgiler.forEach((cizgi) => {
    const noktalar = cizgi.noktalar;
    if (!noktalar || !noktalar.length) return;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (cizgi.mod === "silgi") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.strokeStyle = "rgba(0,0,0,1)";
      ctx.fillStyle = "rgba(0,0,0,1)";
      ctx.lineWidth = 22;
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = cizgi.renk || "#1f2937";
      ctx.fillStyle = cizgi.renk || "#1f2937";
      ctx.lineWidth = 2.6;
    }

    if (noktalar.length === 1) {
      ctx.beginPath();
      ctx.arc(
        noktalar[0].nx * genislik,
        noktalar[0].ny * yukseklik,
        ctx.lineWidth / 2,
        0,
        Math.PI * 2
      );
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(noktalar[0].nx * genislik, noktalar[0].ny * yukseklik);
      for (let i = 1; i < noktalar.length; i++) {
        ctx.lineTo(noktalar[i].nx * genislik, noktalar[i].ny * yukseklik);
      }
      ctx.stroke();
    }

    ctx.restore();
  });
}

function canvasYenidenCiz(canvas, sayfaIndex) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const ctx = canvas.getContext("2d");
  canvasCizimUygula(ctx, rect.width, rect.height, defterDurum.sayfaCizimleri[sayfaIndex]);
}

function canvasBoyutlandir(canvas, sayfaIndex) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  canvasCizimUygula(ctx, rect.width, rect.height, defterDurum.sayfaCizimleri[sayfaIndex]);
}

function tumCanvaslariBoyutlandir() {
  document.querySelectorAll(".defter-canvas").forEach((canvas) => {
    const sayfaIndex = Number(canvas.dataset.sayfa);
    canvasBoyutlandir(canvas, sayfaIndex);
  });
}

function noktaHesapla(e, canvas) {
  const rect = canvas.getBoundingClientRect();
  const ofsetKullan = defterDurum.ofsetAcik && e.pointerType === "touch";
  let x = e.clientX - rect.left + (ofsetKullan ? DOKUNMATIK_OFSET_X : 0);
  let y = e.clientY - rect.top + (ofsetKullan ? DOKUNMATIK_OFSET_Y : 0);
  x = Math.max(0, Math.min(rect.width, x));
  y = Math.max(0, Math.min(rect.height, y));
  return {
    px: x,
    py: y,
    nx: rect.width ? x / rect.width : 0,
    ny: rect.height ? y / rect.height : 0,
  };
}

function imlecGuncelle(imlec, px, py) {
  imlec.className = `defter-imlec ${defterDurum.arac}`;
  imlec.style.left = `${px}px`;
  imlec.style.top = `${py}px`;
  imlec.style.borderColor = defterDurum.arac === "kalem" ? defterDurum.renk : "#374151";
  imlec.hidden = false;
}

function canvasOlaylariBagla(canvas, imlec, sayfaIndex) {
  let ciziliyor = false;
  let aktifCizgi = null;

  canvas.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.preventDefault();
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {}

    const nokta = noktaHesapla(e, canvas);
    if (!defterDurum.sayfaCizimleri[sayfaIndex]) {
      defterDurum.sayfaCizimleri[sayfaIndex] = [];
    }

    aktifCizgi = {
      mod: defterDurum.arac,
      renk: defterDurum.renk,
      noktalar: [{ nx: nokta.nx, ny: nokta.ny }],
    };
    defterDurum.sayfaCizimleri[sayfaIndex].push(aktifCizgi);
    defterDurum.cizimGecmisi.push({ sayfaIndex });
    ciziliyor = true;

    imlecGuncelle(imlec, nokta.px, nokta.py);
    canvasYenidenCiz(canvas, sayfaIndex);
  });

  canvas.addEventListener("pointermove", (e) => {
    const nokta = noktaHesapla(e, canvas);
    if (ciziliyor && aktifCizgi) {
      e.preventDefault();
      aktifCizgi.noktalar.push({ nx: nokta.nx, ny: nokta.ny });
      imlecGuncelle(imlec, nokta.px, nokta.py);
      canvasYenidenCiz(canvas, sayfaIndex);
    } else if (e.pointerType === "mouse") {
      imlecGuncelle(imlec, nokta.px, nokta.py);
    }
  });

  const cizimiBitir = (e) => {
    if (ciziliyor) {
      ciziliyor = false;
      aktifCizgi = null;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {}
    }
    imlec.hidden = true;
  };

  canvas.addEventListener("pointerup", cizimiBitir);
  canvas.addEventListener("pointercancel", cizimiBitir);
  canvas.addEventListener("pointerleave", () => {
    if (!ciziliyor) imlec.hidden = true;
  });
}

function sayfaElemaniOlustur(sayfaIndex, tarafSinifi) {
  const sayfa = document.createElement("div");
  sayfa.className = `defter-sayfa ${tarafSinifi}`;

  const baslangic = sayfaIndex * KELIME_SAYFA_BASI;
  const kelimeler = durum.oyunKelimeleri.slice(baslangic, baslangic + KELIME_SAYFA_BASI);

  const baslik = document.createElement("div");
  baslik.className = "defter-baslik";
  const baslikSol = document.createElement("span");
  baslikSol.textContent = `Sayfa ${sayfaIndex + 1}`;
  const baslikSag = document.createElement("span");
  baslikSag.textContent = `${baslangic + 1}–${baslangic + kelimeler.length}`;
  baslik.append(baslikSol, baslikSag);

  const cizimAlani = document.createElement("div");
  cizimAlani.className = "defter-cizim-alani";

  const izgara = document.createElement("div");
  izgara.className = "defter-kelime-izgara";

  kelimeler.forEach((kelime, i) => {
    const hucre = document.createElement("div");
    hucre.className = "defter-kelime";

    const no = document.createElement("span");
    no.className = "defter-kelime-no";
    no.textContent = `${baslangic + i + 1}.`;

    const metin = document.createElement("span");
    metin.textContent = kelime;

    hucre.append(no, metin);
    izgara.appendChild(hucre);
  });

  const canvas = document.createElement("canvas");
  canvas.className = `defter-canvas${defterDurum.arac === "silgi" ? " silgi-modu" : ""}`;
  canvas.dataset.sayfa = String(sayfaIndex);

  const imlec = document.createElement("div");
  imlec.className = `defter-imlec ${defterDurum.arac}`;
  imlec.hidden = true;

  canvasOlaylariBagla(canvas, imlec, sayfaIndex);

  cizimAlani.append(izgara, canvas, imlec);
  sayfa.append(baslik, cizimAlani);
  return sayfa;
}

function defterCiz() {
  const kabuk = document.getElementById("defter-kabugu");
  if (!kabuk) return;

  const toplam = toplamSayfaSayisi();
  const cift = ciftSayfaMi();
  sonCiftSayfaDurumu = cift;

  if (defterDurum.sayfaIndex >= toplam) defterDurum.sayfaIndex = toplam - 1;
  if (defterDurum.sayfaIndex < 0) defterDurum.sayfaIndex = 0;

  if (cift) {
    defterDurum.sayfaIndex = Math.floor(defterDurum.sayfaIndex / 2) * 2;
  }

  kabuk.innerHTML = "";
  const gorunenler = gorunenSayfaIndeksleri();

  if (cift) {
    kabuk.appendChild(sayfaElemaniOlustur(gorunenler[0], "sol-sayfa"));
    if (gorunenler.length > 1) {
      kabuk.appendChild(sayfaElemaniOlustur(gorunenler[1], "sag-sayfa"));
    } else {
      const bos = document.createElement("div");
      bos.className = "defter-sayfa sag-sayfa bos-sayfa";
      bos.textContent = "Defterin sonu";
      kabuk.appendChild(bos);
    }
  } else {
    kabuk.appendChild(sayfaElemaniOlustur(gorunenler[0], "sol-sayfa"));
  }

  const gosterge = document.getElementById("defter-sayfa-gostergesi");
  const btnOnceki = document.getElementById("btn-sayfa-onceki");
  const btnSonraki = document.getElementById("btn-sayfa-sonraki");

  if (cift && gorunenler.length > 1) {
    gosterge.textContent = `Sayfa ${gorunenler[0] + 1}–${gorunenler[1] + 1} / ${toplam}`;
  } else {
    gosterge.textContent = `Sayfa ${gorunenler[0] + 1} / ${toplam}`;
  }

  const adim = cift ? 2 : 1;
  btnOnceki.disabled = gorunenler[0] <= 0;
  btnSonraki.disabled = gorunenler[gorunenler.length - 1] >= toplam - 1 || gorunenler[0] + adim >= toplam;

  requestAnimationFrame(tumCanvaslariBoyutlandir);
}

function aracDurumuGuncelle() {
  document.getElementById("btn-arac-kalem").classList.toggle("aktif", defterDurum.arac === "kalem");
  document.getElementById("btn-arac-silgi").classList.toggle("aktif", defterDurum.arac === "silgi");
  document.querySelectorAll(".defter-canvas").forEach((c) => {
    c.classList.toggle("silgi-modu", defterDurum.arac === "silgi");
  });
}

function defterGeriAl() {
  const gorunenler = gorunenSayfaIndeksleri();
  for (let i = defterDurum.cizimGecmisi.length - 1; i >= 0; i--) {
    const idx = defterDurum.cizimGecmisi[i].sayfaIndex;
    if (gorunenler.includes(idx) && defterDurum.sayfaCizimleri[idx]?.length) {
      defterDurum.sayfaCizimleri[idx].pop();
      defterDurum.cizimGecmisi.splice(i, 1);
      const canvas = document.querySelector(`.defter-canvas[data-sayfa="${idx}"]`);
      if (canvas) canvasYenidenCiz(canvas, idx);
      return;
    }
  }
}

function defterGorunenleriTemizle() {
  const gorunenler = gorunenSayfaIndeksleri();
  gorunenler.forEach((idx) => {
    defterDurum.sayfaCizimleri[idx] = [];
    const canvas = document.querySelector(`.defter-canvas[data-sayfa="${idx}"]`);
    if (canvas) canvasYenidenCiz(canvas, idx);
  });
  defterDurum.cizimGecmisi = defterDurum.cizimGecmisi.filter(
    (g) => !gorunenler.includes(g.sayfaIndex)
  );
}

// ---------------- FIREBASE ODA & TUR İŞLEMLERİ ----------------
async function cikisKancasiKur(kod) {
  try {
    const oyuncuRef = ref(db, `odalar/${kod}/oyuncular/${benimId}`);
    await onDisconnect(oyuncuRef).remove();
  } catch (err) {
    console.warn("onDisconnect kurulamadı:", err);
  }
}

function dinleyiciyiDurdur() {
  siraSayacDurdur();
  if (turBitirmeZamanlayici) {
    clearTimeout(turBitirmeZamanlayici);
    turBitirmeZamanlayici = null;
  }
  if (typeof odaDinleyiciKapat === "function") {
    odaDinleyiciKapat();
    odaDinleyiciKapat = null;
  }
}

function odaDurumunuSifirla() {
  siraSayacDurdur();
  durum.odaKodu = "";
  durum.kurucuId = "";
  durum.odaAsama = "lobi";
  durum.oyunId = "";
  durum.mevcutTur = 0;
  durum.siraSuresi = VARSAYILAN_SIRA_SURESI;
  durum.oyuncular = [];
  durum.oyunKelimeleri = [];
  durum.kullanilanGizliKelimeler = [];
  durum.turBilenler = { sayac: 0, kayitlar: {} };
  durum.turGecmisi = {};
  durum.sira = { oyuncuId: "", turNo: 0, siraNo: 0, baslangicZamani: 0, bitisZamani: 0 };
  durum.ben = null;
  sonCizilenOyunId = null;
  sonZamanAsimiSiraNo = -1;
  sonOtoGecisSiraNo = -1;
  seciliTahminKelime = "";
  defteriSifirla();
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
        odaDurumunuSifirla();
        modalKapat(document.getElementById("modal-tahmin"));
        modalKapat(document.getElementById("modal-cikis-onay"));
        ekranGoster("ekran-ana");
        return;
      }

      const oda = snapshot.val();
      const ayarlar = oda.ayarlar || {};
      durum.odaKodu = oda.kod || kod;
      durum.odaAsama = oda.durum || "lobi";
      durum.oyunId = oda.oyunId || "";
      durum.mevcutTur = Number(oda.mevcutTur || 0);
      durum.toplamTur = Number(ayarlar.toplamTur || 3);
      durum.siraSuresi = Number(ayarlar.siraSuresi || VARSAYILAN_SIRA_SURESI);
      durum.kisiSiniri = Number(ayarlar.kisiSiniri || 6);
      durum.kelimeSayisi = Number(ayarlar.kelimeSayisi || 40);
      durum.havuz = ayarlar.havuz || "Türk Yemekleri";

      const gelenKelimeler = Array.isArray(oda.oyunKelimeleri)
        ? oda.oyunKelimeleri
        : Object.values(oda.oyunKelimeleri || {});
      durum.oyunKelimeleri = gelenKelimeler;

      const gelenKullanilanlar = Array.isArray(oda.kullanilanGizliKelimeler)
        ? oda.kullanilanGizliKelimeler
        : Object.values(oda.kullanilanGizliKelimeler || {});
      durum.kullanilanGizliKelimeler = gelenKullanilanlar;

      durum.turBilenler = {
        sayac: Number(oda.turBilenler?.sayac || 0),
        kayitlar: oda.turBilenler?.kayitlar || {},
      };
      durum.turGecmisi = oda.turGecmisi || {};

      durum.sira = {
        oyuncuId: oda.sira?.oyuncuId || "",
        turNo: Number(oda.sira?.turNo || 0),
        siraNo: Number(oda.sira?.siraNo || 0),
        baslangicZamani: Number(oda.sira?.baslangicZamani || 0),
        bitisZamani: Number(oda.sira?.bitisZamani || 0),
      };

      const hamOyuncular = oda.oyuncular ? Object.values(oda.oyuncular) : [];
      hamOyuncular.sort((a, b) => (a.katilmaZamani || 0) - (b.katilmaZamani || 0));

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
              turDurum: durum.ben.turDurum || "oynuyor",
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
        const turDurum = durum.turBilenler.kayitlar[o.id] ? "bildi" : (o.turDurum || "oynuyor");
        if (benMi && durum.ben) {
          durum.ben.kelime = o.kelime || "";
          durum.ben.turDurum = turDurum;
        }
        return {
          ...o,
          kelime: o.kelime || "",
          turDurum,
          benMi,
        };
      });

      durum.kurucuId = aktifKurucuBelirle(oda.kurucuId || "", durum.oyuncular);

      if (durum.odaAsama === "oyun") {
        ekranGoster("ekran-oyun");
        oyunCiz();
        siraSayacBaslat();

        const yeniElAnahtari = durum.oyunId || "eski";
        if (sonCizilenOyunId !== yeniElAnahtari) {
          sonCizilenOyunId = yeniElAnahtari;
          sonZamanAsimiSiraNo = -1;
          sonOtoGecisSiraNo = -1;
          seciliTahminKelime = "";
          modalKapat(document.getElementById("modal-tahmin"));
          defteriSifirla();
          defterCiz();
        }

        if (kurucuMu() && tumOyuncularBittiMi(durum.oyuncular, durum.turBilenler.kayitlar)) {
          if (!turBitirmeZamanlayici && !turBitiriliyor) {
            turBitirmeZamanlayici = setTimeout(() => {
              turBitirmeZamanlayici = null;
              turuBitir();
            }, 1400);
          }
        } else {
          if (turBitirmeZamanlayici) {
            clearTimeout(turBitirmeZamanlayici);
            turBitirmeZamanlayici = null;
          }

          // Kurucu: sıra kaydı yoksa veya sıradaki kişi çıktı/tahmin ettiyse otomatik ilerlet
          if (kurucuMu()) {
            const aktifler = aktifOyunculariGetir();
            const siradakiAktifMi = aktifler.some((o) => o.id === durum.sira.oyuncuId);

            if (!durum.sira.oyuncuId || durum.sira.turNo !== durum.mevcutTur) {
              const ayniDeneme = sonOtoGecisSiraNo === 0 && Date.now() - sonOtoGecisDenemeZamani < 1500;
              if (!ayniDeneme && aktifler.length) {
                sonOtoGecisSiraNo = 0;
                sonOtoGecisDenemeZamani = Date.now();
                siraBaslatKurucu();
              }
            } else if (!siradakiAktifMi && aktifler.length) {
              const ayniDeneme =
                sonOtoGecisSiraNo === durum.sira.siraNo && Date.now() - sonOtoGecisDenemeZamani < 1500;
              if (!ayniDeneme) {
                sonOtoGecisSiraNo = durum.sira.siraNo;
                sonOtoGecisDenemeZamani = Date.now();
                sonrakiSirayaGec({
                  beklenenSiraNo: durum.sira.siraNo,
                  beklenenOyuncuId: durum.sira.oyuncuId,
                  zamanAsimiMi: false,
                });
              }
            }
          }
        }
      } else if (durum.odaAsama === "tur_sonu") {
        siraSayacDurdur();
        if (turBitirmeZamanlayici) {
          clearTimeout(turBitirmeZamanlayici);
          turBitirmeZamanlayici = null;
        }
        modalKapat(document.getElementById("modal-tahmin"));
        modalKapat(document.getElementById("modal-cikis-onay"));
        turSonuCiz();
        ekranGoster("ekran-tur-sonu");
      } else if (durum.odaAsama === "oyun_sonu") {
        siraSayacDurdur();
        if (turBitirmeZamanlayici) {
          clearTimeout(turBitirmeZamanlayici);
          turBitirmeZamanlayici = null;
        }
        modalKapat(document.getElementById("modal-tahmin"));
        modalKapat(document.getElementById("modal-cikis-onay"));
        oyunSonuCiz();
        ekranGoster("ekran-oyun-sonu");
      } else {
        siraSayacDurdur();
        if (turBitirmeZamanlayici) {
          clearTimeout(turBitirmeZamanlayici);
          turBitirmeZamanlayici = null;
        }
        sonCizilenOyunId = null;
        modalKapat(document.getElementById("modal-tahmin"));
        lobiCiz();
        ekranGoster("ekran-lobi");
      }
    },
    (error) => {
      console.error("Firebase dinleme hatası:", error);
    }
  );
}

async function yeniTurBaslat(turNo, sifirdanMi) {
  if (!kurucuMu() || !durum.odaKodu) return;

  const snap = await get(ref(db, `odalar/${durum.odaKodu}`));
  if (!snap.exists()) return;

  const oda = snap.val();
  const oyuncular = oda.oyuncular ? Object.values(oda.oyuncular) : [];
  if (!oyuncular.length) return;
  oyuncular.sort((a, b) => (a.katilmaZamani || 0) - (b.katilmaZamani || 0));

  const havuz = oda.ayarlar?.havuz || "Türk Yemekleri";
  const kelimeSayisi = Number(oda.ayarlar?.kelimeSayisi || 40);
  const siraSuresi = Number(oda.ayarlar?.siraSuresi || VARSAYILAN_SIRA_SURESI);
  const oncekiKullanilanlar = sifirdanMi
    ? []
    : (Array.isArray(oda.kullanilanGizliKelimeler)
        ? oda.kullanilanGizliKelimeler
        : Object.values(oda.kullanilanGizliKelimeler || {}));

  const secilenKelimeler = turKelimeleriSec(havuz, kelimeSayisi);
  const tazeAdaylar = secilenKelimeler.filter((k) => !oncekiKullanilanlar.includes(k));
  const havuzSirasi = karistir(tazeAdaylar.length >= oyuncular.length ? tazeAdaylar : secilenKelimeler);

  const ilkOyuncu = oyuncular[(turNo - 1) % oyuncular.length];
  const simdi = sunucuSimdi();
  const yeniKullanilanlar = new Set(oncekiKullanilanlar);

  const guncelleme = {
    durum: "oyun",
    mevcutTur: turNo,
    oyunId: String(Date.now()),
    oyunKelimeleri: secilenKelimeler,
    turBilenler: { sayac: 0 },
    sira: {
      oyuncuId: ilkOyuncu.id,
      turNo,
      siraNo: 1,
      baslangicZamani: simdi,
      bitisZamani: simdi + siraSuresi * 1000,
    },
  };

  if (sifirdanMi) {
    guncelleme.turGecmisi = null;
  }

  oyuncular.forEach((o, idx) => {
    const atanan = havuzSirasi[idx % havuzSirasi.length];
    yeniKullanilanlar.add(atanan);
    guncelleme[`oyuncular/${o.id}/kelime`] = atanan;
    guncelleme[`oyuncular/${o.id}/turDurum`] = "oynuyor";
  });

  guncelleme.kullanilanGizliKelimeler = Array.from(yeniKullanilanlar);
  await update(ref(db, `odalar/${durum.odaKodu}`), guncelleme);
}

async function turuBitir() {
  if (!kurucuMu() || !durum.odaKodu || turBitiriliyor) return;
  turBitiriliyor = true;

  try {
    const snap = await get(ref(db, `odalar/${durum.odaKodu}`));
    if (!snap.exists()) return;
    const oda = snap.val();
    if (oda.durum !== "oyun") return;

    const turNo = Number(oda.mevcutTur || 1);
    const toplamTur = Number(oda.ayarlar?.toplamTur || 3);
    const kayitlar = oda.turBilenler?.kayitlar || {};
    const oyuncular = oda.oyuncular ? Object.values(oda.oyuncular) : [];

    const turKaydi = {};
    oyuncular.forEach((o) => {
      const bilen = kayitlar[o.id];
      const yanlisMi = !bilen && o.turDurum === "yanlis";
      turKaydi[o.id] = {
        ad: o.ad,
        avatar: o.avatar,
        kelime: o.kelime || "",
        puan: bilen ? Number(bilen.puan || 0) : (yanlisMi ? YANLIS_PUANI : 0),
        sira: bilen ? Number(bilen.sira || 0) : 0,
        durum: bilen ? "bildi" : (yanlisMi ? "yanlis" : "kaldi"),
      };
    });

    const sonrakiAsama = turNo >= toplamTur ? "oyun_sonu" : "tur_sonu";
    await update(ref(db, `odalar/${durum.odaKodu}`), {
      [`turGecmisi/${turNo}`]: turKaydi,
      durum: sonrakiAsama,
      sira: null,
    });
  } catch (err) {
    console.error("Tur bitirme hatası:", err);
  } finally {
    turBitiriliyor = false;
  }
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
    odaDurumunuSifirla();
    odadanCikiyorum = false;
    ekranGoster("ekran-ana");
  }
}

// ---------------- ÇİZİM FONKSİYONLARI ----------------
function lobiCiz() {
  document.getElementById("lobi-oda-kodu").textContent = durum.odaKodu;
  document.getElementById("lobi-ayar-ozeti").textContent =
    `${durum.havuz} · ${durum.kelimeSayisi} kelime · ${durum.toplamTur} tur · ${durum.siraSuresi} sn · Maks ${durum.kisiSiniri} kişi`;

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
    `Tur ${durum.mevcutTur}/${durum.toplamTur} · ${durum.havuz} · ${durum.oyunKelimeleri.length}`;

  const btnDon = document.getElementById("btn-lobiye-don");
  btnDon.textContent = kurucuMu() ? "← Lobi" : "← Çık";

 const alan = document.getElementById("oyun-oyuncular");
  alan.innerHTML = "";
  alan.classList.toggle("cok-oyuncu", durum.oyuncular.length >= 9);

  const kayitlar = durum.turBilenler?.kayitlar || {};

  durum.oyuncular.forEach((o) => {
    const bilen = kayitlar[o.id];
    const siradaMi =
      !bilen && o.turDurum !== "yanlis" && durum.sira.oyuncuId && durum.sira.oyuncuId === o.id;

    const kart = document.createElement("div");
    kart.className = "oyuncu-kart";
    if (o.benMi) kart.classList.add("ben");
    if (siradaMi) kart.classList.add("sirada");

    const avatarKutu = document.createElement("div");
    avatarKutu.className = "oyuncu-avatar-kutu";
    avatarKutu.appendChild(avatarIcerigiOlustur(karakterBul(o.avatar)));

    const lakapEl = document.createElement("div");
    lakapEl.className = "oyuncu-lakap";
    lakapEl.textContent = o.benMi ? `${o.ad} (Sen)` : o.ad;

    const kelimeEl = document.createElement("div");
    kelimeEl.className = "oyuncu-kelime";
    if (o.benMi) {
      kelimeEl.textContent = bilen ? o.kelime : "???";
    } else {
      kelimeEl.textContent = o.kelime || "-";
    }

    const puanSatiri = document.createElement("div");
    puanSatiri.className = "oyuncu-puan-satiri";

    const puanRozet = document.createElement("span");
    puanRozet.className = "oyuncu-puan-rozet";
    puanRozet.textContent = `${puanFormat(oyuncuToplamPuan(o.id))} puan`;
    puanSatiri.appendChild(puanRozet);

    if (bilen) {
      const durumRozet = document.createElement("span");
      durumRozet.className = "oyuncu-durum-rozet bildi";
      durumRozet.textContent = `${bilen.sira}. · +${puanFormat(bilen.puan)}`;
      puanSatiri.appendChild(durumRozet);
    } else if (o.turDurum === "yanlis") {
      const durumRozet = document.createElement("span");
      durumRozet.className = "oyuncu-durum-rozet elendi";
      durumRozet.textContent = `Yanlış · +${puanFormat(YANLIS_PUANI)}`;
      puanSatiri.appendChild(durumRozet);
    } else if (siradaMi) {
      const siraRozet = document.createElement("span");
      siraRozet.className = "oyuncu-durum-rozet sira-aktif";
      siraRozet.dataset.siraSayac = "1";
      siraRozet.textContent = `${o.benMi ? "Sıra sende" : "Sıra"} · -- sn`;
      puanSatiri.appendChild(siraRozet);
    }

    kart.append(avatarKutu, lakapEl, kelimeEl, puanSatiri);
    alan.appendChild(kart);
  });

  // Puan rozeti ("Tek tahmin" yazısı kaldırıldı)
  const benKayit = kayitlar[benimId];
  const benOyuncu = durum.oyuncular.find((o) => o.id === benimId);
  const toplamPuanim = oyuncuToplamPuan(benimId);

  const ozetEl = document.getElementById("oyun-ben-ozet");
  const btnBil = document.getElementById("btn-kelime-bil");
  const btnTuruBitir = document.getElementById("btn-turu-bitir");

  if (benKayit) {
    ozetEl.textContent = `Puan: ${puanFormat(toplamPuanim)} · ${benKayit.sira}. (+${puanFormat(benKayit.puan)}p)`;
    btnBil.disabled = true;
    btnBil.textContent = "Bildin!";
  } else if (benOyuncu?.turDurum === "yanlis") {
    ozetEl.textContent = `Puan: ${puanFormat(toplamPuanim)} · Yanlış (+${puanFormat(YANLIS_PUANI)}p)`;
    btnBil.disabled = true;
    btnBil.textContent = "Tahmin Yapıldı";
  } else {
    ozetEl.textContent = `Puan: ${puanFormat(toplamPuanim)}`;
    btnBil.disabled = false;
    btnBil.textContent = "Kelimeyi Bil";
  }

  btnTuruBitir.hidden = !kurucuMu();
  siraSayacGuncelle();
}

function siralamaListesiOlustur(konteyner, puanliOyuncular, detayUretici) {
  konteyner.innerHTML = "";
  const maxPuan = puanliOyuncular.length ? puanliOyuncular[0].toplamPuan : 0;

  let oncekiPuan = null;
  let aktifSira = 0;

  puanliOyuncular.forEach((o, index) => {
    if (o.toplamPuan !== oncekiPuan) {
      aktifSira = index + 1;
      oncekiPuan = o.toplamPuan;
    }

    const satir = document.createElement("div");
    satir.className = "sonuc-satir";
    if (o.id === benimId) satir.classList.add("ben");
    if (maxPuan > 0 && o.toplamPuan === maxPuan) satir.classList.add("birinci");

    const sol = document.createElement("div");
    sol.className = "sonuc-sol";

    const sira = document.createElement("span");
    sira.className = "sonuc-sira";
    sira.textContent = `${aktifSira}.`;

    const avatarKutu = document.createElement("div");
    avatarKutu.className = "oyuncu-avatar-kutu";
    avatarKutu.appendChild(avatarIcerigiOlustur(karakterBul(o.avatar)));

    const kimlik = document.createElement("div");
    kimlik.className = "sonuc-kimlik";

    const ad = document.createElement("div");
    ad.className = "sonuc-ad";
    ad.textContent = o.id === benimId ? `${o.ad} (Sen)` : o.ad;

    const altBilgi = document.createElement("div");
    altBilgi.className = "sonuc-alt-bilgi";
    altBilgi.textContent = detayUretici(o);

    kimlik.append(ad, altBilgi);
    sol.append(sira, avatarKutu, kimlik);

    const puan = document.createElement("div");
    puan.className = `sonuc-puan${o.toplamPuan === 0 ? " sifir" : ""}`;
    puan.textContent = `${puanFormat(o.toplamPuan)} puan`;

    satir.append(sol, puan);
    konteyner.appendChild(satir);
  });
}

function turSonuCiz() {
  const turNo = durum.mevcutTur;
  document.getElementById("tur-sonu-baslik").textContent = `Tur ${turNo} / ${durum.toplamTur} Bitti!`;
  document.getElementById("tur-sonu-alt").textContent =
    `${durum.havuz} · Bu turda herkesin gizli kelimesi açıldı.`;

  const turVeri = durum.turGecmisi?.[turNo] || {};
  const ozetListe = document.getElementById("tur-sonu-ozet-listesi");
  ozetListe.innerHTML = "";

  const turOyuncular = Object.entries(turVeri)
    .map(([id, veri]) => ({ id, ...veri }))
    .sort((a, b) => {
      if (b.puan !== a.puan) return b.puan - a.puan;
      return a.ad.localeCompare(b.ad, "tr");
    });

  turOyuncular.forEach((o) => {
    const satir = document.createElement("div");
    satir.className = "sonuc-satir";
    if (o.id === benimId) satir.classList.add("ben");

    const sol = document.createElement("div");
    sol.className = "sonuc-sol";

    const sira = document.createElement("span");
    sira.className = "sonuc-sira";
    sira.textContent = o.sira > 0 ? `${o.sira}.` : "—";

    const avatarKutu = document.createElement("div");
    avatarKutu.className = "oyuncu-avatar-kutu";
    avatarKutu.appendChild(avatarIcerigiOlustur(karakterBul(o.avatar)));

    const kimlik = document.createElement("div");
    kimlik.className = "sonuc-kimlik";

    const ad = document.createElement("div");
    ad.className = "sonuc-ad";
    ad.textContent = o.id === benimId ? `${o.ad} (Sen)` : o.ad;

    const alt = document.createElement("div");
    alt.className = "sonuc-alt-bilgi";
    const durumMetin = o.durum === "bildi" ? "Bildi" : (o.durum === "yanlis" ? "Yanlış tahmin" : "Bilemedi");
    alt.textContent = `Kelime: ${o.kelime} · ${durumMetin}`;

    kimlik.append(ad, alt);
    sol.append(sira, avatarKutu, kimlik);

    const puan = document.createElement("div");
    puan.className = `sonuc-puan${o.puan === 0 ? " sifir" : ""}`;
    puan.textContent = `+${puanFormat(o.puan)}`;

    satir.append(sol, puan);
    ozetListe.appendChild(satir);
  });

  const siralama = durum.oyuncular
    .map((o) => ({ ...o, toplamPuan: oyuncuToplamPuan(o.id) }))
    .sort((a, b) => b.toplamPuan - a.toplamPuan || a.ad.localeCompare(b.ad, "tr"));

  siralamaListesiOlustur(
    document.getElementById("tur-sonu-siralama"),
    siralama,
    (o) => `Bu tur: +${puanFormat(turVeri[o.id]?.puan ?? 0)} puan`
  );

  const btnSonraki = document.getElementById("btn-sonraki-tur");
  if (kurucuMu()) {
    btnSonraki.disabled = false;
    btnSonraki.textContent = `Sonraki Tura Geç (${turNo + 1}/${durum.toplamTur})`;
  } else {
    btnSonraki.disabled = true;
    btnSonraki.textContent = "Kurucu sonraki turu başlatıyor...";
  }
}

function oyunSonuCiz() {
  const siralama = durum.oyuncular
    .map((o) => ({ ...o, toplamPuan: oyuncuToplamPuan(o.id) }))
    .sort((a, b) => b.toplamPuan - a.toplamPuan || a.ad.localeCompare(b.ad, "tr"));

  const sampiyonEl = document.getElementById("oyun-sonu-sampiyon");
  if (!siralama.length || siralama[0].toplamPuan === 0) {
    sampiyonEl.textContent = "Puan Alan Olmadı";
  } else {
    const maxPuan = siralama[0].toplamPuan;
    const kazananlar = siralama.filter((o) => o.toplamPuan === maxPuan);
    const maxYazi = puanFormat(maxPuan);
    if (kazananlar.length === 1) {
      sampiyonEl.textContent = `Birinci: ${kazananlar[0].ad} (${maxYazi}p)`;
    } else {
      sampiyonEl.textContent = `Eşit Birinciler: ${kazananlar.map((k) => k.ad).join(", ")} (${maxYazi}p)`;
    }
  }

  siralamaListesiOlustur(
    document.getElementById("oyun-sonu-siralama"),
    siralama,
    (o) => {
      const parcalar = [];
      for (let t = 1; t <= durum.toplamTur; t++) {
        const p = durum.turGecmisi?.[t]?.[o.id]?.puan ?? 0;
        parcalar.push(`T${t}: ${puanFormat(p)}`);
      }
      return parcalar.join(" · ");
    }
  );

  const btnLobi = document.getElementById("btn-oyun-sonu-lobi");
  if (kurucuMu()) {
    btnLobi.disabled = false;
    btnLobi.textContent = "Yeni Oyun (Lobi)";
  } else {
    btnLobi.disabled = true;
    btnLobi.textContent = "Kurucu bekleniyor...";
  }
}

// ---------------- TAHMİN MODALI ----------------
function tahminListesiniCiz() {
  document.getElementById("tahmin-hak-bilgi").textContent =
    `Yanlış bilirsen bu tur ${puanFormat(YANLIS_PUANI)} puan alırsın.`;

  const arama = document.getElementById("tahmin-arama").value.trim().toLocaleLowerCase("tr");
  const liste = document.getElementById("tahmin-kelime-listesi");
  liste.innerHTML = "";

  const filtrelenmis = durum.oyunKelimeleri.filter((k) =>
    k.toLocaleLowerCase("tr").includes(arama)
  );

  filtrelenmis.forEach((kelime) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tahmin-kelime-btn";
    btn.textContent = kelime;
    if (seciliTahminKelime === kelime) btn.classList.add("secili");

    btn.addEventListener("click", () => {
      seciliTahminKelime = kelime;
      hataGoster("tahmin-hata", "");
      liste.querySelectorAll(".tahmin-kelime-btn").forEach((b) => b.classList.remove("secili"));
      btn.classList.add("secili");
      const gonderBtn = document.getElementById("btn-tahmin-gonder");
      gonderBtn.disabled = false;
      gonderBtn.textContent = `"${kelime}" Tahmin Et`;
    });

    liste.appendChild(btn);
  });

  const gonderBtn = document.getElementById("btn-tahmin-gonder");
  if (!seciliTahminKelime) {
    gonderBtn.disabled = true;
    gonderBtn.textContent = "Kelime Seç";
  } else {
    gonderBtn.disabled = false;
    gonderBtn.textContent = `"${seciliTahminKelime}" Tahmin Et`;
  }
}

function tahminModaliniAc() {
  if (!durum.ben || durum.odaAsama !== "oyun") return;
  if (durum.turBilenler?.kayitlar?.[benimId]) return;
  const benOyuncu = durum.oyuncular.find((o) => o.id === benimId);
  if (benOyuncu?.turDurum === "yanlis") return;

  seciliTahminKelime = "";
  hataGoster("tahmin-hata", "");
  document.getElementById("tahmin-arama").value = "";
  document.getElementById("tahmin-secim-alani").hidden = false;
  document.getElementById("tahmin-sonuc-alani").hidden = true;
  tahminListesiniCiz();
  modalAc("modal-tahmin");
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

// Defter Araç Çubuğu
document.getElementById("btn-arac-kalem").addEventListener("click", () => {
  defterDurum.arac = "kalem";
  aracDurumuGuncelle();
});

document.getElementById("btn-arac-silgi").addEventListener("click", () => {
  defterDurum.arac = "silgi";
  aracDurumuGuncelle();
});

document.querySelectorAll(".btn-renk").forEach((btn) => {
  btn.addEventListener("click", () => {
    defterDurum.renk = btn.dataset.renk;
    defterDurum.arac = "kalem";
    document.querySelectorAll(".btn-renk").forEach((b) => b.classList.remove("secili"));
    btn.classList.add("secili");
    aracDurumuGuncelle();
  });
});

document.getElementById("btn-ofset-toggle").addEventListener("click", (e) => {
  defterDurum.ofsetAcik = !defterDurum.ofsetAcik;
  e.target.classList.toggle("aktif", defterDurum.ofsetAcik);
  e.target.textContent = defterDurum.ofsetAcik ? "Ofset: Açık" : "Ofset: Kapalı";
});

document.getElementById("btn-defter-geri-al").addEventListener("click", defterGeriAl);
document.getElementById("btn-defter-temizle").addEventListener("click", defterGorunenleriTemizle);

document.getElementById("btn-sayfa-onceki").addEventListener("click", () => {
  const adim = ciftSayfaMi() ? 2 : 1;
  defterDurum.sayfaIndex = Math.max(0, defterDurum.sayfaIndex - adim);
  defterCiz();
});

document.getElementById("btn-sayfa-sonraki").addEventListener("click", () => {
  const adim = ciftSayfaMi() ? 2 : 1;
  const maxIndex = Math.max(0, toplamSayfaSayisi() - 1);
  defterDurum.sayfaIndex = Math.min(maxIndex, defterDurum.sayfaIndex + adim);
  defterCiz();
});

let resizeZamanlayici = null;
window.addEventListener("resize", () => {
  if (durum.odaAsama !== "oyun") return;
  clearTimeout(resizeZamanlayici);
  resizeZamanlayici = setTimeout(() => {
    if (ciftSayfaMi() !== sonCiftSayfaDurumu) {
      defterCiz();
    } else {
      tumCanvaslariBoyutlandir();
    }
  }, 120);
});

// Sırayı Atla Olayı
document.getElementById("btn-sirayi-atla").addEventListener("click", () => {
  if (durum.odaAsama !== "oyun" || !durum.sira.oyuncuId) return;
  if (!(siraBendeMi() || kurucuMu())) return;
  if (aktifOyunculariGetir().length <= 1) return;

  sonrakiSirayaGec({
    beklenenSiraNo: durum.sira.siraNo,
    beklenenOyuncuId: durum.sira.oyuncuId,
    zamanAsimiMi: false,
  });
});

// Tahmin Olayları
document.getElementById("btn-kelime-bil").addEventListener("click", tahminModaliniAc);
document.getElementById("tahmin-arama").addEventListener("input", tahminListesiniCiz);
document.getElementById("btn-tahmin-sonuc-kapat").addEventListener("click", () => {
  modalKapat(document.getElementById("modal-tahmin"));
});

document.getElementById("btn-tahmin-gonder").addEventListener("click", async () => {
  if (!seciliTahminKelime || !durum.odaKodu || !durum.ben?.kelime) return;
  const benOyuncu = durum.oyuncular.find((o) => o.id === benimId);
  if (durum.turBilenler?.kayitlar?.[benimId] || benOyuncu?.turDurum === "yanlis") return;

  const btn = document.getElementById("btn-tahmin-gonder");
  btn.disabled = true;
  const tahmin = seciliTahminKelime;
  const gercek = durum.ben.kelime;
  const siraBendeydi = siraBendeMi();
  const oAnkiSiraNo = durum.sira.siraNo;

  const baslikEl = document.getElementById("tahmin-sonuc-baslik");
  const detayEl = document.getElementById("tahmin-sonuc-detay");
  const kapatBtn = document.getElementById("btn-tahmin-sonuc-kapat");

  try {
    if (tahmin === gercek) {
      const turVeriRef = ref(db, `odalar/${durum.odaKodu}/turBilenler`);
      const sonuc = await runTransaction(turVeriRef, (mevcut) => {
        const veri = mevcut && typeof mevcut === "object" ? { ...mevcut } : {};
        const kayitlar = veri.kayitlar && typeof veri.kayitlar === "object" ? { ...veri.kayitlar } : {};
        if (kayitlar[benimId]) {
          return;
        }
        const yeniSira = Number(veri.sayac || 0) + 1;
        const puan = SIRA_PUANLARI[yeniSira - 1] ?? 1;
        kayitlar[benimId] = {
          sira: yeniSira,
          puan,
          zaman: Date.now(),
        };
        veri.sayac = yeniSira;
        veri.kayitlar = kayitlar;
        return veri;
      });

      const benimKayit = sonuc.snapshot.val()?.kayitlar?.[benimId];
      await update(ref(db, `odalar/${durum.odaKodu}/oyuncular/${benimId}`), {
        turDurum: "bildi",
      });

      if (siraBendeydi) {
        sonrakiSirayaGec({
          beklenenSiraNo: oAnkiSiraNo,
          beklenenOyuncuId: benimId,
          zamanAsimiMi: false,
          haricId: benimId,
        });
      }

      document.getElementById("tahmin-secim-alani").hidden = true;
      document.getElementById("tahmin-sonuc-alani").hidden = false;
      baslikEl.style.color = "#1e5b3a";
      baslikEl.textContent = "Doğru Bildin!";
      detayEl.textContent = benimKayit
        ? `Kelimen "${gercek}". Bu turda ${benimKayit.sira}. bildin ve +${puanFormat(benimKayit.puan)} puan kazandın!`
        : `Kelimen "${gercek}"!`;
      kapatBtn.textContent = "Harika";
    } else {
      await update(ref(db, `odalar/${durum.odaKodu}/oyuncular/${benimId}`), {
        turDurum: "yanlis",
      });

      if (siraBendeydi) {
        sonrakiSirayaGec({
          beklenenSiraNo: oAnkiSiraNo,
          beklenenOyuncuId: benimId,
          zamanAsimiMi: false,
          haricId: benimId,
        });
      }

      seciliTahminKelime = "";
      document.getElementById("tahmin-secim-alani").hidden = true;
      document.getElementById("tahmin-sonuc-alani").hidden = false;
      baslikEl.style.color = "#9f3320";
      baslikEl.textContent = "Yanlış Tahmin";
      detayEl.textContent =
        `"${tahmin}" değildi. Bu tur +${puanFormat(YANLIS_PUANI)} puan aldın; gerçek kelimen tur bitince açılacak!`;
      kapatBtn.textContent = "Tamam";
    }
  } catch (err) {
    console.error("Tahmin gönderme hatası:", err);
    hataGoster("tahmin-hata", "Tahmin gönderilemedi, tekrar dene.");
    btn.disabled = false;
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
    const toplamTur = Number(document.getElementById("kur-tur-sayisi").value);
    const siraSuresi = Number(document.getElementById("kur-sira-suresi").value);
    const havuz = document.getElementById("kur-havuz").value;

    const yeniOda = {
      kod,
      durum: "lobi",
      kurucuId: benimId,
      mevcutTur: 0,
      ayarlar: {
        kisiSiniri,
        kelimeSayisi,
        toplamTur,
        siraSuresi,
        havuz,
      },
      olusturmaZamani: Date.now(),
      oyuncular: {
        [benimId]: {
          id: benimId,
          ad,
          avatar: durum.seciliAvatarKur,
          kelime: "",
          turDurum: "oynuyor",
          katilmaZamani: Date.now(),
        },
      },
    };

    await set(ref(db, `odalar/${kod}`), yeniOda);
    durum.odaKodu = kod;
    durum.ben = {
      ad,
      avatar: durum.seciliAvatarKur,
      kelime: "",
      turDurum: "oynuyor",
    };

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

    if (!zatenIcinde && oda.durum !== "lobi") {
      hataGoster("katil-hata", "Bu odada oyun zaten başlamış.");
      return;
    }
    if (!zatenIcinde && oyuncuSayisi >= kisiSiniri) {
      hataGoster("katil-hata", "Bu oda dolu.");
      return;
    }

    const onceki = mevcutOyuncular[benimId] || {};
    await set(ref(db, `odalar/${kod}/oyuncular/${benimId}`), {
      id: benimId,
      ad,
      avatar: durum.seciliAvatarKatil,
      kelime: onceki.kelime || "",
      turDurum: onceki.turDurum || "oynuyor",
      katilmaZamani: onceki.katilmaZamani || Date.now(),
    });

    durum.odaKodu = kod;
    durum.ben = {
      ad,
      avatar: durum.seciliAvatarKatil,
      kelime: onceki.kelime || "",
      turDurum: onceki.turDurum || "oynuyor",
    };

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
    await yeniTurBaslat(1, true);
  } catch (err) {
    console.error("Oyun başlatma hatası:", err);
    btn.disabled = false;
  }
});

document.getElementById("btn-turu-bitir").addEventListener("click", () => {
  if (!kurucuMu() || !durum.odaKodu) return;

  if (tumOyuncularBittiMi(durum.oyuncular, durum.turBilenler.kayitlar)) {
    turuBitir();
    return;
  }

  onayAksiyon = "tur_bitir";
  document.getElementById("baslik-cikis-onay").textContent = "Tur Bitirilsin mi?";
  document.getElementById("cikis-onay-metin").textContent =
    "Henüz tahminini tamamlamamış oyuncular var. Turu şimdi bitirmek istiyor musun?";
  document.getElementById("btn-cikis-onayla").textContent = "Turu Bitir";
  modalAc("modal-cikis-onay");
});

document.getElementById("btn-sonraki-tur").addEventListener("click", async () => {
  if (!kurucuMu() || !durum.odaKodu) return;

  const btn = document.getElementById("btn-sonraki-tur");
  btn.disabled = true;
  try {
    await yeniTurBaslat(durum.mevcutTur + 1, false);
  } catch (err) {
    console.error("Sonraki tur hatası:", err);
    btn.disabled = false;
  }
});

document.getElementById("btn-oyun-sonu-lobi").addEventListener("click", async () => {
  if (!kurucuMu() || !durum.odaKodu) return;

  try {
    await update(ref(db, `odalar/${durum.odaKodu}`), {
      durum: "lobi",
      mevcutTur: 0,
      turBilenler: null,
      turGecmisi: null,
      kullanilanGizliKelimeler: null,
      sira: null,
    });
  } catch (err) {
    console.error("Lobiye dönüş hatası:", err);
  }
});

document.getElementById("btn-oyun-sonu-cik").addEventListener("click", () => {
  odadanCik();
});

document.getElementById("btn-lobiye-don").addEventListener("click", () => {
  if (!durum.odaKodu) return;

  onayAksiyon = "cikis";
  const baslik = document.getElementById("baslik-cikis-onay");
  const metin = document.getElementById("cikis-onay-metin");
  const onaylaBtn = document.getElementById("btn-cikis-onayla");

  if (kurucuMu()) {
    baslik.textContent = "Lobiye Dönülsün mü?";
    metin.textContent = "Bu işlem mevcut oyunu bitirip tüm oyuncuları lobiye döndürür. Emin misin?";
    onaylaBtn.textContent = "Lobiye Dön";
  } else {
    baslik.textContent = "Oyundan Çıkılsın mı?";
    metin.textContent = "Odadan ayrılmak istediğine emin misin?";
    onaylaBtn.textContent = "Çık";
  }

  modalAc("modal-cikis-onay");
});

document.getElementById("btn-cikis-onayla").addEventListener("click", async () => {
  modalKapat(document.getElementById("modal-cikis-onay"));
  if (!durum.odaKodu) return;

  if (onayAksiyon === "tur_bitir") {
    turuBitir();
    return;
  }

  if (kurucuMu()) {
    try {
      await update(ref(db, `odalar/${durum.odaKodu}`), {
        durum: "lobi",
        mevcutTur: 0,
        turBilenler: null,
        turGecmisi: null,
        kullanilanGizliKelimeler: null,
        sira: null,
      });
    } catch (err) {
      console.error("Lobiye dönüş hatası:", err);
    }
  } else {
    odadanCik();
  }
});