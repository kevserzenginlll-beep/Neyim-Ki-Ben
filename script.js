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

// Puan ayarları (15 kişilik tam basamak)
const SIRA_PUANLARI = [23, 21, 19, 17, 15, 13, 11, 9, 7, 6, 5, 4, 3, 2, 1];
const YANLIS_PUANI = 0.5;
const VARSAYILAN_SIRA_SURESI = 120;
const KRITIK_SURE_ESIGI = 15;

// Karakter görsellerini (assets/avatars/karakter_1.webp ... karakter_20.webp)
// eklediğinde sadece bu değeri true yapman yeterli.
const KARAKTER_GORSEL_KULLAN = false;

// 20 farklı renkte yer tutucu karakter.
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

// 10'lu mürekkep & pastel kalem paleti
const KALEM_RENKLERI = [
  { ad: "Mürekkep", deger: "#39281d" },
  { ad: "Kiremit", deger: "#b54534" },
  { ad: "Adaçayı", deger: "#3e6b4f" },
  { ad: "Gece Mavisi", deger: "#2f5682" },
  { ad: "Hardal", deger: "#b57e22" },
  { ad: "Erik Moru", deger: "#6f4b82" },
  { ad: "Gül Kurusu", deger: "#b85c75" },
  { ad: "Turkuaz", deger: "#2b7c7e" },
  { ad: "Balkabağı", deger: "#c9692d" },
  { ad: "Arduvaz", deger: "#52606d" },
];

const KALEM_KALINLIKLARI = [
  { ad: "İnce", deger: 1.8 },
  { ad: "Orta", deger: 2.8 },
  { ad: "Kalın", deger: 5.2 },
];

// 4 defter şekli / cilt tarzı
const DEFTER_TARZLARI = [
  {
    id: "spiral",
    ad: "Kraft Spiral",
    ozet: "Sıcak kraft kapak ve köşe bantlı spiral defter",
  },
  {
    id: "lastikli",
    ad: "Lastikli Ajanda",
    ozet: "Deri tonlu kapak, lastik bant ve kurdele ayraç",
  },
  {
    id: "dikisli",
    ad: "Dikişli Bez Günlük",
    ozet: "Keten kenarlı ve ortası iplik dikişli günlük",
  },
  {
    id: "pano",
    ad: "Kıskaçlı Pano",
    ozet: "Ahşap tabla üzerinde pirinç kıskaçlı not panosu",
  },
];

const KELIME_SAYFA_BASI = 20;
const MASAUSTU_MIN_GENISLIK = 860;
const DEPO_OYUNCU_KEY = "ben_kimim_oyuncu_id";
const DEPO_SON_ODA_KEY = "ben_kimim_son_oda";
const DEPO_DEFTER_PREFIX = "ben_kimim_defter_";
const DEPO_TEMA_KEY = "ben_kimim_tema";
const DEPO_DEFTER_TARZ_KEY = "ben_kimim_defter_tarz";

// Sunucu saat farkı (telefon ve bilgisayarda aynı saniye görünsün)
let sunucuSaatFarki = 0;
onValue(ref(db, ".info/serverTimeOffset"), (snap) => {
  sunucuSaatFarki = Number(snap.val() || 0);
});

function sunucuSimdi() {
  return Date.now() + sunucuSaatFarki;
}

function depoOku(anahtar) {
  try {
    return localStorage.getItem(anahtar);
  } catch {
    return sessionStorage.getItem(anahtar);
  }
}

function depoYaz(anahtar, deger) {
  try {
    localStorage.setItem(anahtar, deger);
  } catch {
    try {
      sessionStorage.setItem(anahtar, deger);
    } catch { }
  }
}

function depoSil(anahtar) {
  try {
    localStorage.removeItem(anahtar);
  } catch { }
  try {
    sessionStorage.removeItem(anahtar);
  } catch { }
}

function oyuncuIdAl() {
  let id = depoOku(DEPO_OYUNCU_KEY);
  if (!id) {
    id = "o_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
    depoYaz(DEPO_OYUNCU_KEY, id);
  }
  return id;
}

function benimIdDegistir(yeniId) {
  if (!yeniId) return;
  benimId = yeniId;
  depoYaz(DEPO_OYUNCU_KEY, yeniId);
}

function sonOdaKaydet(kod) {
  if (kod) depoYaz(DEPO_SON_ODA_KEY, kod);
}

function sonOdaSil() {
  depoSil(DEPO_SON_ODA_KEY);
}

let benimId = oyuncuIdAl();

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

// Defter & kalem-silgi durumu (varsayılan kapalı: rahat kaydırma, kutu işaretleme ve not yazma)
const defterDurum = {
  arac: "kapali", // "kapali" | "kalem" | "silgi"
  renk: KALEM_RENKLERI[0].deger,
  kalinlik: KALEM_KALINLIKLARI[1].deger,
  tarz: "spiral",
  sayfaIndex: 0,
  sayfaCizimleri: {},
  elenenKelimeler: {}, // { [kelimeGlobalIndex]: true }
  notMetni: "",
  islemGecmisi: [], // { tur: "cizim", sayfaIndex } | { tur: "isaret", sayfaIndex, kelimeIndex, onceki }
};

let odaDinleyiciKapat = null;
let baglantiDinleyiciKapat = null;
let odadanCikiyorum = false;
let yenidenEkleniyor = false;
let sonCizilenOyunId = null;
let sonBilenOyunId = null;
let oncekiBilenSet = new Set();
let yeniBilenBaslangic = {};
let sonCiftSayfaDurumu = window.innerWidth >= MASAUSTU_MIN_GENISLIK;
let turBitirmeZamanlayici = null;
let turBitiriliyor = false;
let notKayitZamanlayici = null;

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
function normAdYap(ad) {
  return String(ad || "").trim().toLocaleLowerCase("tr");
}

function karakterBul(id) {
  return KARAKTERLER.find((k) => k.id === id) || KARAKTERLER[0];
}

function defterTarzBul(id) {
  return DEFTER_TARZLARI.find((t) => t.id === id) || DEFTER_TARZLARI[0];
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

function bostaKelimeSec(oda) {
  const kelimeler = Array.isArray(oda.oyunKelimeleri)
    ? oda.oyunKelimeleri
    : Object.values(oda.oyunKelimeleri || {});
  if (!kelimeler.length) return "";

  const mevcutOyuncular = Object.values(oda.oyuncular || {});
  const suAnKullanilan = new Set(mevcutOyuncular.map((o) => o.kelime).filter(Boolean));
  const gecmisKullanilan = new Set(
    Array.isArray(oda.kullanilanGizliKelimeler)
      ? oda.kullanilanGizliKelimeler
      : Object.values(oda.kullanilanGizliKelimeler || {})
  );

  const hicKullanilmamis = kelimeler.filter(
    (k) => !suAnKullanilan.has(k) && !gecmisKullanilan.has(k)
  );
  if (hicKullanilmamis.length) return karistir(hicKullanilmamis)[0];

  const suAnBosta = kelimeler.filter((k) => !suAnKullanilan.has(k));
  if (suAnBosta.length) return karistir(suAnBosta)[0];

  return karistir(kelimeler)[0];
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

function kutuSvgOlustur() {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 28 28");
  svg.setAttribute("class", "defter-kutu-svg");
  svg.setAttribute("aria-hidden", "true");

  const cerceve = document.createElementNS(ns, "path");
  cerceve.setAttribute("class", "kutu-cerceve");
  cerceve.setAttribute(
    "d",
    "M5.5 3.8 C11 2.9 18 3.2 22.8 4.1 C24.8 4.5 25.1 6.4 24.8 11.2 C24.5 16.5 24.8 20.6 24.2 23.1 C23.7 25 21.8 25.2 16.4 24.9 C11.1 24.6 6.2 25 4.2 24.1 C2.6 23.3 2.8 20.6 3.1 15.2 C3.4 9.7 2.8 5.6 4.1 4.4 Z"
  );

  const carpi1 = document.createElementNS(ns, "path");
  carpi1.setAttribute("class", "kutu-carpi carpi-1");
  carpi1.setAttribute("d", "M7.6 7.9 C11.4 12.1 16.2 16.4 20.4 20.6");

  const carpi2 = document.createElementNS(ns, "path");
  carpi2.setAttribute("class", "kutu-carpi carpi-2");
  carpi2.setAttribute("d", "M20.3 7.5 C16.3 11.8 11.6 16.7 7.4 20.5");

  svg.append(cerceve, carpi1, carpi2);
  return svg;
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
  const yuzenTema = document.getElementById("btn-tema-yuzen");
  if (yuzenTema) yuzenTema.hidden = ekranId === "ekran-oyun";
}

function temaIkonSvg(aksamMi) {
  if (aksamMi) {
    return '<svg class="arac-ikon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg><span>Gündüz</span>';
  }
  return '<svg class="arac-ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/></svg><span>Akşam</span>';
}

function temaUygula(tema) {
  const secilen = tema === "aksam" ? "aksam" : "gunduz";
  document.documentElement.dataset.tema = secilen;
  depoYaz(DEPO_TEMA_KEY, secilen);

  const aksamMi = secilen === "aksam";
  document.querySelectorAll("[data-tema-buton]").forEach((btn) => {
    btn.innerHTML = temaIkonSvg(aksamMi);
    btn.setAttribute("aria-pressed", String(aksamMi));
    btn.setAttribute("title", aksamMi ? "Gündüz temasına geç" : "Akşam temasına geç");
  });

  renkButonGuncelle();
  if (durum.odaAsama === "oyun") {
    tumCanvaslariBoyutlandir();
  }
}

function temaHazirla() {
  const toggleEt = () => {
    const mevcut = document.documentElement.dataset.tema === "aksam" ? "aksam" : "gunduz";
    temaUygula(mevcut === "aksam" ? "gunduz" : "aksam");
  };

  if (!document.getElementById("btn-tema-yuzen")) {
    const yuzen = document.createElement("button");
    yuzen.type = "button";
    yuzen.id = "btn-tema-yuzen";
    yuzen.className = "btn-tema-yuzen";
    yuzen.dataset.temaButon = "1";
    yuzen.addEventListener("click", toggleEt);
    document.body.appendChild(yuzen);
  }

  const ustSatir = document.querySelector("#ekran-oyun .ust-arac-satiri");
  if (ustSatir && !document.getElementById("btn-tema-oyun")) {
    const oyunBtn = document.createElement("button");
    oyunBtn.type = "button";
    oyunBtn.id = "btn-tema-oyun";
    oyunBtn.className = "btn-arac btn-tema-oyun";
    oyunBtn.dataset.temaButon = "1";
    oyunBtn.addEventListener("click", toggleEt);
    ustSatir.appendChild(oyunBtn);
  }

  const kayitli = depoOku(DEPO_TEMA_KEY);
  temaUygula(kayitli === "aksam" ? "aksam" : "gunduz");
}

function modalAc(modalId) {
  renkPaletiKapat();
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

// ---------------- AÇILIR 10'LU RENK PALETİ & KALINLIK ----------------
function aktifKalemRengi(renk) {
  const ham = renk || "#39281d";
  const aksamMi = document.documentElement.dataset.tema === "aksam";
  if (!aksamMi) return ham;

  const k = ham.toLowerCase();
  if (k === "#39281d" || k === "#2b1d13") return "#f0e4d0";
  if (k === "#2f5682") return "#8fb8e6";
  if (k === "#52606d") return "#bcc9d4";
  if (k === "#6f4b82") return "#cba9df";
  if (k === "#3e6b4f") return "#8ec9a3";
  return ham;
}

function renkPaletiKapat() {
  const popover = document.getElementById("renk-palet-popover");
  const tetik = document.getElementById("btn-renk-ac");
  if (popover) popover.hidden = true;
  if (tetik) tetik.setAttribute("aria-expanded", "false");
}

function renkPaletiPopoverKonumla(tetikBtn, popover) {
  const rect = tetikBtn.getBoundingClientRect();
  const pGenislik = popover.offsetWidth || 244;
  const pYukseklik = popover.offsetHeight || 168;
  const pay = 10;

  let sol = rect.left + rect.width / 2 - pGenislik / 2;
  sol = Math.max(pay, Math.min(window.innerWidth - pGenislik - pay, sol));

  let ust = rect.bottom + 8;
  if (ust + pYukseklik > window.innerHeight - pay && rect.top - pYukseklik - 8 > pay) {
    ust = rect.top - pYukseklik - 8;
  }

  popover.style.left = `${Math.round(sol)}px`;
  popover.style.top = `${Math.round(ust)}px`;
}

function renkButonGuncelle() {
  const daire = document.getElementById("btn-renk-ac-daire");
  if (daire) {
    daire.style.background = aktifKalemRengi(defterDurum.renk);
  }
  document.querySelectorAll(".palet-renk-btn").forEach((btn) => {
    const renk = btn.dataset.renk;
    const secili = renk.toLowerCase() === defterDurum.renk.toLowerCase();
    btn.classList.toggle("secili", secili);
    btn.setAttribute("aria-pressed", String(secili));
    btn.style.setProperty("--swatch-renk", aktifKalemRengi(renk));
  });
  document.querySelectorAll(".palet-kalinlik-btn").forEach((btn) => {
    const secili = Number(btn.dataset.kalinlik) === Number(defterDurum.kalinlik);
    btn.classList.toggle("secili", secili);
    btn.setAttribute("aria-pressed", String(secili));
  });
}

function renkPaletiHazirla() {
  if (document.getElementById("btn-renk-ac")) return;

  const eskiButonlar = Array.from(document.querySelectorAll(".btn-renk"));
  const referans = eskiButonlar[0] || document.getElementById("btn-arac-silgi");
  if (!referans || !referans.parentElement) return;

  const kapsayici = document.createElement("div");
  kapsayici.className = "renk-palet-kapsayici";

  const tetik = document.createElement("button");
  tetik.type = "button";
  tetik.id = "btn-renk-ac";
  tetik.className = "btn-arac btn-renk-ac";
  tetik.setAttribute("aria-haspopup", "true");
  tetik.setAttribute("aria-expanded", "false");
  tetik.setAttribute("title", "Kalem rengi ve kalınlığı");
  tetik.innerHTML =
    '<span id="btn-renk-ac-daire" class="btn-renk-ac-daire"></span><svg class="renk-ok-ikon" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5L6 8l3.5-3.5"/></svg>';

  const popover = document.createElement("div");
  popover.id = "renk-palet-popover";
  popover.className = "renk-palet-popover";
  popover.hidden = true;

  const baslik = document.createElement("div");
  baslik.className = "palet-baslik";
  baslik.textContent = "Kalem Rengi";

  const renkIzgara = document.createElement("div");
  renkIzgara.className = "palet-renk-izgara";

  KALEM_RENKLERI.forEach((r) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "palet-renk-btn";
    btn.dataset.renk = r.deger;
    btn.setAttribute("title", r.ad);
    btn.setAttribute("aria-label", r.ad);
    btn.style.setProperty("--swatch-renk", r.deger);
    btn.addEventListener("click", () => {
      defterDurum.renk = r.deger;
      defterDurum.arac = "kalem";
      renkButonGuncelle();
      aracDurumuGuncelle();
      renkPaletiKapat();
    });
    renkIzgara.appendChild(btn);
  });

  const kalinlikBaslik = document.createElement("div");
  kalinlikBaslik.className = "palet-baslik palet-baslik-alt";
  kalinlikBaslik.textContent = "Uç Kalınlığı";

  const kalinlikSatir = document.createElement("div");
  kalinlikSatir.className = "palet-kalinlik-satir";

  KALEM_KALINLIKLARI.forEach((k) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "palet-kalinlik-btn";
    btn.dataset.kalinlik = String(k.deger);
    btn.innerHTML = `<span class="kalinlik-nokta" style="width:${Math.round(k.deger * 2.2 + 2)}px;height:${Math.round(k.deger * 2.2 + 2)}px"></span><span>${k.ad}</span>`;
    btn.addEventListener("click", () => {
      defterDurum.kalinlik = k.deger;
      if (defterDurum.arac !== "kalem") {
        defterDurum.arac = "kalem";
        aracDurumuGuncelle();
      }
      renkButonGuncelle();
    });
    kalinlikSatir.appendChild(btn);
  });

  popover.append(baslik, renkIzgara, kalinlikBaslik, kalinlikSatir);
  kapsayici.appendChild(tetik);
  document.body.appendChild(popover);

  if (eskiButonlar.length > 0) {
    referans.parentElement.insertBefore(kapsayici, referans);
    eskiButonlar.forEach((b) => b.remove());
  } else {
    referans.parentElement.insertBefore(kapsayici, referans.nextSibling);
  }

  tetik.addEventListener("click", (e) => {
    e.stopPropagation();
    const acilacak = popover.hidden;
    if (acilacak) {
      renkButonGuncelle();
      popover.hidden = false;
      tetik.setAttribute("aria-expanded", "true");
      renkPaletiPopoverKonumla(tetik, popover);
    } else {
      renkPaletiKapat();
    }
  });

  popover.addEventListener("click", (e) => {
    e.stopPropagation();
  });

  document.addEventListener("click", () => {
    if (!popover.hidden) renkPaletiKapat();
  });

  window.addEventListener("scroll", () => {
    if (!popover.hidden) renkPaletiKapat();
  }, { passive: true });

  renkButonGuncelle();
}

// ---------------- DEFTER TARZINI DEĞİŞTİR (4 STİL) ----------------
function defterTarzUygula(tarzId) {
  const secilen = defterTarzBul(tarzId);
  defterDurum.tarz = secilen.id;
  depoYaz(DEPO_DEFTER_TARZ_KEY, secilen.id);

  const kabuk = document.getElementById("defter-kabugu");
  if (kabuk) {
    kabuk.dataset.defterTarz = secilen.id;
  }

  document.querySelectorAll("[data-defter-tarz-ozet]").forEach((el) => {
    el.textContent = secilen.ad;
  });

  document.querySelectorAll(".defter-tarz-kart").forEach((kart) => {
    const aktif = kart.dataset.tarz === secilen.id;
    kart.classList.toggle("secili", aktif);
    kart.setAttribute("aria-pressed", String(aktif));
  });

  if (durum.odaAsama === "oyun") {
    requestAnimationFrame(tumCanvaslariBoyutlandir);
  }
}

function defterTarzModalAc() {
  renkPaletiKapat();
  defterTarzUygula(defterDurum.tarz);
  modalAc("modal-defter-tarz");
}

function defterTarzArayuzunuHazirla() {
  if (!document.getElementById("modal-defter-tarz")) {
    const modal = document.createElement("div");
    modal.id = "modal-defter-tarz";
    modal.className = "modal-arka";
    modal.hidden = true;

    const kart = document.createElement("div");
    kart.className = "modal-kart";

    const ust = document.createElement("div");
    ust.className = "modal-ust";
    ust.innerHTML = '<h2>Defter Tarzını Değiştir</h2><button type="button" class="btn-kapat" aria-label="Kapat">×</button>';
    ust.querySelector(".btn-kapat").addEventListener("click", () => modalKapat(modal));

    const aciklama = document.createElement("p");
    aciklama.className = "defter-tarz-aciklama";
    aciklama.textContent = "Seçimin bu cihazda saklanır; tüm odalarda kendi defterinle oynarsın.";

    const izgara = document.createElement("div");
    izgara.className = "defter-tarz-izgara";

    DEFTER_TARZLARI.forEach((tarz) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "defter-tarz-kart";
      btn.dataset.tarz = tarz.id;
      btn.innerHTML =
        `<div class="tarz-onizleme tarz-onizleme-${tarz.id}" aria-hidden="true">` +
        `<span class="onizleme-sayfa"></span><span class="onizleme-detay"></span>` +
        `</div>` +
        `<div class="tarz-bilgi"><strong>${tarz.ad}</strong><span>${tarz.ozet}</span></div>`;
      btn.addEventListener("click", () => {
        defterTarzUygula(tarz.id);
      });
      izgara.appendChild(btn);
    });

    const tamamBtn = document.createElement("button");
    tamamBtn.type = "button";
    tamamBtn.className = "btn btn-ana defter-tarz-tamam";
    tamamBtn.textContent = "Tamam";
    tamamBtn.addEventListener("click", () => modalKapat(modal));

    kart.append(ust, aciklama, izgara, tamamBtn);
    modal.appendChild(kart);

    modal.addEventListener("click", (e) => {
      if (e.target === modal) modalKapat(modal);
    });

    document.body.appendChild(modal);
  }

  // Oyun ekranı üst çubuğuna kompakt "Tarz" butonu
  const ustSatir = document.querySelector("#ekran-oyun .ust-arac-satiri");
  if (ustSatir && !document.getElementById("btn-defter-tarz-oyun")) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "btn-defter-tarz-oyun";
    btn.className = "btn-arac btn-defter-tarz-oyun";
    btn.setAttribute("title", "Defter tarzını değiştir");
    btn.innerHTML =
      '<svg class="arac-ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg><span>Defter</span>';
    btn.addEventListener("click", defterTarzModalAc);
    ustSatir.appendChild(btn);
  }

  // Oda Kur ve Odaya Katıl formlarına kompakt "Defter Tarzını Değiştir" satırı
  ["form-oda-kur", "form-oda-katil"].forEach((formId) => {
    const form = document.getElementById(formId);
    if (!form || form.querySelector(".defter-ayar-satiri")) return;

    const satir = document.createElement("div");
    satir.className = "defter-ayar-satiri";
    satir.innerHTML =
      '<div class="defter-ayar-metin">' +
      '<strong>Defter Tarzı</strong>' +
      '<span data-defter-tarz-ozet="1">Kraft Spiral</span>' +
      '</div>' +
      '<button type="button" class="btn-defter-ayar-ac">Değiştir</button>';
    satir.querySelector(".btn-defter-ayar-ac").addEventListener("click", defterTarzModalAc);

    const submitBtn = form.querySelector('button[type="submit"]');
    const hataEl = form.querySelector(".hata, .form-hata");
    const hedef = hataEl || submitBtn;
    if (hedef && hedef.parentElement === form) {
      form.insertBefore(satir, hedef);
    } else if (submitBtn && submitBtn.parentElement) {
      submitBtn.parentElement.insertBefore(satir, submitBtn);
    } else {
      form.appendChild(satir);
    }
  });

  const kayitliTarz = depoOku(DEPO_DEFTER_TARZ_KEY);
  defterTarzUygula(kayitliTarz || "spiral");
}

// ---------------- TAHMİN BUTONU (SADECE SIRADAKİ) ----------------
function tahminButonunuGuncelle() {
  const btnBil = document.getElementById("btn-kelime-bil");
  if (!btnBil) return;

  const benKayit = durum.turBilenler?.kayitlar?.[benimId];
  const benOyuncu = durum.oyuncular.find((o) => o.id === benimId);

  if (benKayit) {
    btnBil.disabled = true;
    btnBil.textContent = "Bildin!";
  } else if (benOyuncu?.turDurum === "yanlis") {
    btnBil.disabled = true;
    btnBil.textContent = "Tahmin Yapıldı";
  } else if (!siraBendeMi()) {
    btnBil.disabled = true;
    btnBil.textContent = "Sıranı Bekle";
  } else {
    btnBil.disabled = false;
    btnBil.textContent = "Kelimeyi Bil";
  }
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
    tahminButonunuGuncelle();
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

  tahminButonunuGuncelle();

  const tahminModal = document.getElementById("modal-tahmin");
  const secimAlani = document.getElementById("tahmin-secim-alani");
  if (!bende && tahminModal && !tahminModal.hidden && secimAlani && !secimAlani.hidden) {
    modalKapat(tahminModal);
  }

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

// ---------------- SAYFALI DEFTER, NOT SAYFASI & KALEM/SİLGİ ----------------
function ciftSayfaMi() {
  return window.innerWidth >= MASAUSTU_MIN_GENISLIK;
}

function kelimeSayfaSayisi() {
  return Math.max(1, Math.ceil(durum.oyunKelimeleri.length / KELIME_SAYFA_BASI));
}

// Kelime sayfalarından sonra her zaman +1 klavyeyle yazılabilir Not Sayfası eklenir
function toplamSayfaSayisi() {
  return kelimeSayfaSayisi() + 1;
}

function notSayfasiMi(sayfaIndex) {
  return sayfaIndex === kelimeSayfaSayisi();
}

function sayfaEtiketi(sayfaIndex) {
  return notSayfasiMi(sayfaIndex) ? `${sayfaIndex + 1} (Not)` : String(sayfaIndex + 1);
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

function defterYerelAnahtar(kod = durum.odaKodu, oyunId = durum.oyunId) {
  if (!kod || !oyunId) return "";
  return `${DEPO_DEFTER_PREFIX}${kod}_${oyunId}`;
}

function defterYerelKaydet() {
  const anahtar = defterYerelAnahtar();
  if (!anahtar) return;
  try {
    localStorage.setItem(
      anahtar,
      JSON.stringify({
        elenenKelimeler: defterDurum.elenenKelimeler,
        sayfaCizimleri: defterDurum.sayfaCizimleri,
        notMetni: defterDurum.notMetni || "",
      })
    );
  } catch { }
}

function defterYerelYukle(kod, oyunId) {
  const anahtar = defterYerelAnahtar(kod, oyunId);
  if (!anahtar) return;
  try {
    const ham = localStorage.getItem(anahtar);
    if (!ham) return;
    const veri = JSON.parse(ham);
    if (veri && typeof veri === "object") {
      defterDurum.elenenKelimeler = veri.elenenKelimeler || {};
      defterDurum.sayfaCizimleri = veri.sayfaCizimleri || {};
      defterDurum.notMetni = typeof veri.notMetni === "string" ? veri.notMetni : "";
    }
  } catch { }
}

function defterYerelTemizle(kod, oyunId) {
  const anahtar = defterYerelAnahtar(kod, oyunId);
  if (anahtar) depoSil(anahtar);
}

function defteriSifirla() {
  if (notKayitZamanlayici) {
    clearTimeout(notKayitZamanlayici);
    notKayitZamanlayici = null;
  }
  defterDurum.sayfaIndex = 0;
  defterDurum.sayfaCizimleri = {};
  defterDurum.elenenKelimeler = {};
  defterDurum.notMetni = "";
  defterDurum.islemGecmisi = [];
  defterDurum.arac = "kapali";
  aracDurumuGuncelle();
}

function kelimeIsaretToggle(kelimeIndex, sayfaIndex, hucreEl) {
  if (defterDurum.arac !== "kapali") return;
  const onceki = Boolean(defterDurum.elenenKelimeler[kelimeIndex]);
  const yeniDurum = !onceki;

  if (yeniDurum) {
    defterDurum.elenenKelimeler[kelimeIndex] = true;
  } else {
    delete defterDurum.elenenKelimeler[kelimeIndex];
  }

  defterDurum.islemGecmisi.push({
    tur: "isaret",
    sayfaIndex,
    kelimeIndex,
    onceki,
  });

  if (hucreEl) {
    hucreEl.classList.toggle("elendi", yeniDurum);
    hucreEl.setAttribute("aria-checked", String(yeniDurum));
  }
  defterYerelKaydet();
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
      const gosterRenk = aktifKalemRengi(cizgi.renk);
      ctx.strokeStyle = gosterRenk;
      ctx.fillStyle = gosterRenk;
      ctx.lineWidth = Number(cizgi.kalinlik || 2.6);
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
  const g = canvas.clientWidth || rect.width;
  const y = canvas.clientHeight || rect.height;
  if (!g || !y) return;
  const ctx = canvas.getContext("2d");
  canvasCizimUygula(ctx, g, y, defterDurum.sayfaCizimleri[sayfaIndex]);
}

function canvasBoyutlandir(canvas, sayfaIndex) {
  const rect = canvas.getBoundingClientRect();
  const g = canvas.clientWidth || rect.width;
  const y = canvas.clientHeight || rect.height;
  if (!g || !y) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(g * dpr);
  canvas.height = Math.round(y * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  canvasCizimUygula(ctx, g, y, defterDurum.sayfaCizimleri[sayfaIndex]);
}

function tumCanvaslariBoyutlandir() {
  document.querySelectorAll(".defter-canvas").forEach((canvas) => {
    const sayfaIndex = Number(canvas.dataset.sayfa);
    canvasBoyutlandir(canvas, sayfaIndex);
  });
}

function noktaHesapla(e, canvas) {
  const rect = canvas.getBoundingClientRect();
  let x = e.clientX - rect.left;
  let y = e.clientY - rect.top;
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
  if (defterDurum.arac === "kapali") {
    imlec.hidden = true;
    return;
  }
  imlec.className = `defter-imlec ${defterDurum.arac}`;
  imlec.style.left = `${px}px`;
  imlec.style.top = `${py}px`;
  if (defterDurum.arac === "kalem") {
    const cap = Math.max(8, Math.round(Number(defterDurum.kalinlik || 2.8) * 2.2));
    imlec.style.width = `${cap}px`;
    imlec.style.height = `${cap}px`;
    imlec.style.borderColor = aktifKalemRengi(defterDurum.renk);
  } else {
    imlec.style.width = "";
    imlec.style.height = "";
    imlec.style.borderColor = "";
  }
}

function silgiIleKutuSil(clientX, clientY, canvas, sayfaIndex) {
  const alan = canvas.parentElement;
  if (!alan) return;

  const pay = 10;
  let degisti = false;

  alan.querySelectorAll(".defter-kelime.elendi").forEach((hucre) => {
    const kutu = hucre.querySelector(".defter-kutu");
    if (!kutu) return;

    const rect = kutu.getBoundingClientRect();
    const icinde =
      clientX >= rect.left - pay &&
      clientX <= rect.right + pay &&
      clientY >= rect.top - pay &&
      clientY <= rect.bottom + pay;

    if (!icinde) return;

    const kelimeIndex = Number(hucre.dataset.kelimeIndex);
    delete defterDurum.elenenKelimeler[kelimeIndex];
    hucre.classList.remove("elendi");
    hucre.setAttribute("aria-checked", "false");
    defterDurum.islemGecmisi.push({
      tur: "isaret",
      sayfaIndex,
      kelimeIndex,
      onceki: true,
    });
    degisti = true;
  });

  if (degisti) {
    defterYerelKaydet();
  }
}

function canvasOlaylariBagla(canvas, imlec, sayfaIndex) {
  let ciziliyor = false;
  let aktifCizgi = null;

  canvas.addEventListener("pointerdown", (e) => {
    if (defterDurum.arac === "kapali") return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.preventDefault();
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch { }

    const nokta = noktaHesapla(e, canvas);
    if (!defterDurum.sayfaCizimleri[sayfaIndex]) {
      defterDurum.sayfaCizimleri[sayfaIndex] = [];
    }

    aktifCizgi = {
      mod: defterDurum.arac,
      renk: defterDurum.renk,
      kalinlik: defterDurum.kalinlik,
      noktalar: [{ nx: nokta.nx, ny: nokta.ny }],
    };
    defterDurum.sayfaCizimleri[sayfaIndex].push(aktifCizgi);
    defterDurum.islemGecmisi.push({ tur: "cizim", sayfaIndex });
    ciziliyor = true;

    imlecGuncelle(imlec, nokta.px, nokta.py);
    canvasYenidenCiz(canvas, sayfaIndex);

    if (aktifCizgi.mod === "silgi") {
      silgiIleKutuSil(e.clientX, e.clientY, canvas, sayfaIndex);
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    if (defterDurum.arac === "kapali") {
      imlec.hidden = true;
      return;
    }
    const nokta = noktaHesapla(e, canvas);
    if (ciziliyor && aktifCizgi) {
      e.preventDefault();
      aktifCizgi.noktalar.push({ nx: nokta.nx, ny: nokta.ny });
      imlecGuncelle(imlec, nokta.px, nokta.py);
      canvasYenidenCiz(canvas, sayfaIndex);

      if (aktifCizgi.mod === "silgi") {
        silgiIleKutuSil(e.clientX, e.clientY, canvas, sayfaIndex);
      }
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
      } catch { }
      defterYerelKaydet();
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
    const kelimeIndex = baslangic + i;
    const isaretli = Boolean(defterDurum.elenenKelimeler[kelimeIndex]);

    const hucre = document.createElement("div");
    hucre.className = `defter-kelime${isaretli ? " elendi" : ""}`;
    hucre.setAttribute("role", "checkbox");
    hucre.setAttribute("aria-checked", String(isaretli));
    hucre.tabIndex = 0;
    hucre.dataset.kelimeIndex = String(kelimeIndex);

    const kutu = document.createElement("span");
    kutu.className = "defter-kutu";
    kutu.appendChild(kutuSvgOlustur());

    const no = document.createElement("span");
    no.className = "defter-kelime-no";
    no.textContent = `${kelimeIndex + 1}.`;

    const metin = document.createElement("span");
    metin.className = "defter-kelime-metin";
    metin.textContent = kelime;

    hucre.append(kutu, no, metin);

    hucre.addEventListener("click", () => {
      kelimeIsaretToggle(kelimeIndex, sayfaIndex, hucre);
    });
    hucre.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        kelimeIsaretToggle(kelimeIndex, sayfaIndex, hucre);
      }
    });

    izgara.appendChild(hucre);
  });

  const canvas = document.createElement("canvas");
  canvas.className = "defter-canvas";
  canvas.dataset.sayfa = String(sayfaIndex);

  const imlec = document.createElement("div");
  imlec.className = `defter-imlec ${defterDurum.arac === "silgi" ? "silgi" : "kalem"}`;
  imlec.hidden = true;

  canvasOlaylariBagla(canvas, imlec, sayfaIndex);

  cizimAlani.append(izgara, canvas, imlec);
  sayfa.append(baslik, cizimAlani);
  return sayfa;
}

function notSayfasiOlustur(sayfaIndex, tarafSinifi) {
  const sayfa = document.createElement("div");
  sayfa.className = `defter-sayfa defter-sayfa-not ${tarafSinifi}`;
  sayfa.dataset.notSayfasi = "1";

  const baslik = document.createElement("div");
  baslik.className = "defter-baslik";

  const baslikSol = document.createElement("span");
  baslikSol.textContent = `Sayfa ${sayfaIndex + 1} · Notlar`;

  const notTemizleBtn = document.createElement("button");
  notTemizleBtn.type = "button";
  notTemizleBtn.className = "btn-not-temizle";
  notTemizleBtn.textContent = "Yazıyı sil";
  notTemizleBtn.hidden = !(defterDurum.notMetni && defterDurum.notMetni.trim());

  baslik.append(baslikSol, notTemizleBtn);

  const cizimAlani = document.createElement("div");
  cizimAlani.className = "defter-cizim-alani defter-not-kapsayici";

  const textarea = document.createElement("textarea");
  textarea.className = "defter-not-alani";
  textarea.placeholder =
    "İpuçlarını veya elemelerini klavyeden yaz... (Kalemi açıp üzerine çizim de yapabilirsin)";
  textarea.value = defterDurum.notMetni || "";
  textarea.setAttribute("aria-label", "Not sayfası metin alanı");
  textarea.spellcheck = false;

  textarea.addEventListener("input", () => {
    defterDurum.notMetni = textarea.value;
    notTemizleBtn.hidden = !textarea.value.trim();
    clearTimeout(notKayitZamanlayici);
    notKayitZamanlayici = setTimeout(() => {
      defterYerelKaydet();
    }, 180);
  });

  notTemizleBtn.addEventListener("click", () => {
    defterDurum.notMetni = "";
    textarea.value = "";
    notTemizleBtn.hidden = true;
    defterYerelKaydet();
    if (defterDurum.arac === "kapali") textarea.focus();
  });

  const canvas = document.createElement("canvas");
  canvas.className = "defter-canvas";
  canvas.dataset.sayfa = String(sayfaIndex);

  const imlec = document.createElement("div");
  imlec.className = `defter-imlec ${defterDurum.arac === "silgi" ? "silgi" : "kalem"}`;
  imlec.hidden = true;

  canvasOlaylariBagla(canvas, imlec, sayfaIndex);

  cizimAlani.append(textarea, canvas, imlec);
  sayfa.append(baslik, cizimAlani);
  return sayfa;
}

function defterCiz(yon = "") {
  const kabuk = document.getElementById("defter-kabugu");
  if (!kabuk) return;

  kabuk.dataset.defterTarz = defterDurum.tarz || "spiral";

  const toplam = toplamSayfaSayisi();
  const cift = ciftSayfaMi();
  sonCiftSayfaDurumu = cift;

  if (defterDurum.sayfaIndex >= toplam) defterDurum.sayfaIndex = toplam - 1;
  if (defterDurum.sayfaIndex < 0) defterDurum.sayfaIndex = 0;

  if (cift) {
    defterDurum.sayfaIndex = Math.floor(defterDurum.sayfaIndex / 2) * 2;
  }

  const sayfaOlustur = (idx, taraf) =>
    notSayfasiMi(idx) ? notSayfasiOlustur(idx, taraf) : sayfaElemaniOlustur(idx, taraf);

  kabuk.innerHTML = "";
  const gorunenler = gorunenSayfaIndeksleri();

  if (cift) {
    kabuk.appendChild(sayfaOlustur(gorunenler[0], "sol-sayfa"));
    if (gorunenler.length > 1) {
      kabuk.appendChild(sayfaOlustur(gorunenler[1], "sag-sayfa"));
    } else {
      const bos = document.createElement("div");
      bos.className = "defter-sayfa sag-sayfa bos-sayfa";
      bos.textContent = "Defterin sonu";
      kabuk.appendChild(bos);
    }
  } else {
    kabuk.appendChild(sayfaOlustur(gorunenler[0], "sol-sayfa"));
  }

  if (yon === "ileri" || yon === "geri") {
    const sinif = yon === "ileri" ? "sayfa-gecis-ileri" : "sayfa-gecis-geri";
    kabuk.querySelectorAll(".defter-sayfa").forEach((s) => s.classList.add(sinif));
  }

  const gosterge = document.getElementById("defter-sayfa-gostergesi");
  const btnOnceki = document.getElementById("btn-sayfa-onceki");
  const btnSonraki = document.getElementById("btn-sayfa-sonraki");

  if (cift && gorunenler.length > 1) {
    gosterge.textContent = `Sayfa ${sayfaEtiketi(gorunenler[0])}–${sayfaEtiketi(gorunenler[1])} / ${toplam}`;
  } else {
    gosterge.textContent = `Sayfa ${sayfaEtiketi(gorunenler[0])} / ${toplam}`;
  }

  const adim = cift ? 2 : 1;
  btnOnceki.disabled = gorunenler[0] <= 0;
  btnSonraki.disabled =
    gorunenler[gorunenler.length - 1] >= toplam - 1 || gorunenler[0] + adim >= toplam;

  aracDurumuGuncelle();
  requestAnimationFrame(tumCanvaslariBoyutlandir);
}

function aracDurumuGuncelle() {
  const kalemAcik = defterDurum.arac === "kalem";
  const silgiAcik = defterDurum.arac === "silgi";
  const cizimModu = kalemAcik || silgiAcik;

  const btnKalem = document.getElementById("btn-arac-kalem");
  const btnSilgi = document.getElementById("btn-arac-silgi");
  if (btnKalem) {
    btnKalem.classList.toggle("aktif", kalemAcik);
    btnKalem.setAttribute("aria-pressed", String(kalemAcik));
  }
  if (btnSilgi) {
    btnSilgi.classList.toggle("aktif", silgiAcik);
    btnSilgi.setAttribute("aria-pressed", String(silgiAcik));
  }

  const kabuk = document.getElementById("defter-kabugu");
  if (kabuk) kabuk.classList.toggle("cizim-modu", cizimModu);

  document.querySelectorAll(".defter-canvas").forEach((c) => {
    c.classList.toggle("cizim-aktif", cizimModu);
    c.classList.toggle("silgi-modu", silgiAcik);
  });

  if (!cizimModu) {
    document.querySelectorAll(".defter-imlec").forEach((im) => {
      im.hidden = true;
    });
  }
}

function defterGeriAl() {
  const gorunenler = gorunenSayfaIndeksleri();
  for (let i = defterDurum.islemGecmisi.length - 1; i >= 0; i--) {
    const islem = defterDurum.islemGecmisi[i];
    if (!gorunenler.includes(islem.sayfaIndex)) continue;

    if (islem.tur === "cizim") {
      const dizi = defterDurum.sayfaCizimleri[islem.sayfaIndex];
      if (dizi?.length) {
        dizi.pop();
        defterDurum.islemGecmisi.splice(i, 1);
        const canvas = document.querySelector(`.defter-canvas[data-sayfa="${islem.sayfaIndex}"]`);
        if (canvas) canvasYenidenCiz(canvas, islem.sayfaIndex);
        defterYerelKaydet();
        return;
      }
    } else if (islem.tur === "isaret") {
      defterDurum.islemGecmisi.splice(i, 1);
      if (islem.onceki) {
        defterDurum.elenenKelimeler[islem.kelimeIndex] = true;
      } else {
        delete defterDurum.elenenKelimeler[islem.kelimeIndex];
      }
      const hucre = document.querySelector(`.defter-kelime[data-kelime-index="${islem.kelimeIndex}"]`);
      if (hucre) {
        hucre.classList.toggle("elendi", Boolean(islem.onceki));
        hucre.setAttribute("aria-checked", String(Boolean(islem.onceki)));
      }
      defterYerelKaydet();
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

    // Not sayfasındaki klavye yazısı korunur (kendi "Yazıyı sil" butonu var)
    if (notSayfasiMi(idx)) return;

    const bas = idx * KELIME_SAYFA_BASI;
    for (let k = bas; k < bas + KELIME_SAYFA_BASI; k++) {
      delete defterDurum.elenenKelimeler[k];
      const hucre = document.querySelector(`.defter-kelime[data-kelime-index="${k}"]`);
      if (hucre) {
        hucre.classList.remove("elendi");
        hucre.setAttribute("aria-checked", "false");
      }
    }
  });
  defterDurum.islemGecmisi = defterDurum.islemGecmisi.filter(
    (g) => !gorunenler.includes(g.sayfaIndex)
  );
  defterYerelKaydet();
}

// ---------------- FIREBASE ODA, BAĞLANTI & TUR İŞLEMLERİ ----------------
function cikisKancasiKur(kod) {
  if (typeof baglantiDinleyiciKapat === "function") {
    baglantiDinleyiciKapat();
    baglantiDinleyiciKapat = null;
  }

  const bagliRef = ref(db, ".info/connected");
  const cevrimiciRef = ref(db, `odalar/${kod}/oyuncular/${benimId}/cevrimici`);

  baglantiDinleyiciKapat = onValue(bagliRef, (snap) => {
    if (snap.val() === true && durum.odaKodu === kod && !odadanCikiyorum) {
      onDisconnect(cevrimiciRef).set(false).catch(() => { });
      set(cevrimiciRef, true).catch(() => { });
    }
  });
}

function dinleyiciyiDurdur() {
  siraSayacDurdur();
  if (turBitirmeZamanlayici) {
    clearTimeout(turBitirmeZamanlayici);
    turBitirmeZamanlayici = null;
  }
  if (typeof baglantiDinleyiciKapat === "function") {
    baglantiDinleyiciKapat();
    baglantiDinleyiciKapat = null;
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
  sonBilenOyunId = null;
  oncekiBilenSet = new Set();
  yeniBilenBaslangic = {};
  sonZamanAsimiSiraNo = -1;
  sonOtoGecisSiraNo = -1;
  seciliTahminKelime = "";
  renkPaletiKapat();
  defteriSifirla();
}

function odaDinlemeyiBaslat(kod) {
  dinleyiciyiDurdur();
  odadanCikiyorum = false;
  sonOdaKaydet(kod);
  cikisKancasiKur(kod);

  const odaRef = ref(db, `odalar/${kod}`);

  odaDinleyiciKapat = onValue(
    odaRef,
    async (snapshot) => {
      if (!snapshot.exists()) {
        sonOdaSil();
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
              cevrimici: true,
              katilmaZamani: Date.now(),
            });
            cikisKancasiKur(kod);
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
          cevrimici: o.cevrimici !== false,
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
          defterYerelYukle(durum.odaKodu, yeniElAnahtari);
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

          if (kurucuMu()) {
            const aktifler = aktifOyunculariGetir();
            const siradakiAktifMi = aktifler.some((o) => o.id === durum.sira.oyuncuId);

            if (!durum.sira.oyuncuId || durum.sira.turNo !== durum.mevcutTur) {
              const ayniDeneme =
                sonOtoGecisSiraNo === 0 && Date.now() - sonOtoGecisDenemeZamani < 1500;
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
        renkPaletiKapat();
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
        renkPaletiKapat();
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
        renkPaletiKapat();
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

async function otomatikOdaKontrol() {
  const kayitliKod = depoOku(DEPO_SON_ODA_KEY);
  if (!kayitliKod) return;

  try {
    const snap = await get(ref(db, `odalar/${kayitliKod}`));
    if (durum.odaKodu) return;
    if (!snap.exists()) {
      sonOdaSil();
      return;
    }

    const oda = snap.val();
    const mevcutBen = oda.oyuncular?.[benimId];
    if (!mevcutBen) {
      sonOdaSil();
      return;
    }

    durum.odaKodu = kayitliKod;
    durum.ben = {
      ad: mevcutBen.ad,
      avatar: mevcutBen.avatar,
      kelime: mevcutBen.kelime || "",
      turDurum: mevcutBen.turDurum || "oynuyor",
    };
    odaDinlemeyiBaslat(kayitliKod);
  } catch (err) {
    console.warn("Otomatik odaya dönüş denemesi başarısız:", err);
  }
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
    guncelleme.ayrilanOyuncular = null;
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
  const eskiOyunId = durum.oyunId;
  const asama = durum.odaAsama;
  const benYedek = durum.ben ? { ...durum.ben } : null;
  const benimKart = durum.oyuncular.find((o) => o.id === benimId);

  if (!kod) {
    sonOdaSil();
    ekranGoster("ekran-ana");
    return;
  }

  odadanCikiyorum = true;
  const kalanOyuncuSayisi = durum.oyuncular.filter((o) => o.id !== benimId).length;
  sonOdaSil();
  dinleyiciyiDurdur();

  try {
    const cevrimiciRef = ref(db, `odalar/${kod}/oyuncular/${benimId}/cevrimici`);
    await onDisconnect(cevrimiciRef).cancel().catch(() => { });

    if (kalanOyuncuSayisi === 0) {
      await remove(ref(db, `odalar/${kod}`));
    } else {
      if (asama !== "lobi" && benYedek) {
        await set(ref(db, `odalar/${kod}/ayrilanOyuncular/${benimId}`), {
          id: benimId,
          ad: benYedek.ad,
          avatar: benYedek.avatar,
          kelime: benYedek.kelime || "",
          turDurum: benYedek.turDurum || "oynuyor",
          oyunId: eskiOyunId || "",
          katilmaZamani: benimKart?.katilmaZamani || Date.now(),
          ayrilmaZamani: Date.now(),
        });
      }
      await remove(ref(db, `odalar/${kod}/oyuncular/${benimId}`));
    }
    defterYerelTemizle(kod, eskiOyunId);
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
    if (!o.cevrimici) kart.classList.add("cevrimdisi");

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
  const aktifOyunAnahtari = durum.oyunId || "eski";
  const simdi = Date.now();

  if (sonBilenOyunId !== aktifOyunAnahtari) {
    sonBilenOyunId = aktifOyunAnahtari;
    oncekiBilenSet = new Set(Object.keys(kayitlar));
    yeniBilenBaslangic = {};
  } else {
    Object.keys(kayitlar).forEach((id) => {
      if (!oncekiBilenSet.has(id)) {
        oncekiBilenSet.add(id);
        yeniBilenBaslangic[id] = simdi;
      }
    });
  }

  durum.oyuncular.forEach((o) => {
    const bilen = kayitlar[o.id];
    const siradaMi =
      !bilen && o.turDurum !== "yanlis" && durum.sira.oyuncuId && durum.sira.oyuncuId === o.id;

    const kart = document.createElement("div");
    kart.className = "oyuncu-kart";
    if (o.benMi) kart.classList.add("ben");
    if (siradaMi) kart.classList.add("sirada");
    if (bilen) kart.classList.add("bildi");
    if (!o.cevrimici) kart.classList.add("cevrimdisi");

    const baslangic = yeniBilenBaslangic[o.id];
    if (bilen && baslangic && simdi - baslangic < 1900) {
      kart.classList.add("yeni-bildi");
      kart.style.setProperty("--bildi-gecikme", `-${simdi - baslangic}ms`);
    }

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

  const benKayit = kayitlar[benimId];
  const benOyuncu = durum.oyuncular.find((o) => o.id === benimId);
  const toplamPuanim = oyuncuToplamPuan(benimId);
  const ozetEl = document.getElementById("oyun-ben-ozet");
  const btnTuruBitir = document.getElementById("btn-turu-bitir");

  if (benKayit) {
    ozetEl.textContent = `Puan: ${puanFormat(toplamPuanim)} · ${benKayit.sira}. (+${puanFormat(benKayit.puan)}p)`;
  } else if (benOyuncu?.turDurum === "yanlis") {
    ozetEl.textContent = `Puan: ${puanFormat(toplamPuanim)} · Yanlış (+${puanFormat(YANLIS_PUANI)}p)`;
  } else {
    ozetEl.textContent = `Puan: ${puanFormat(toplamPuanim)}`;
  }

  btnTuruBitir.hidden = !kurucuMu();
  tahminButonunuGuncelle();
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
    const gosterilecekSira = o.gercekSira || aktifSira;
    sira.textContent = `${gosterilecekSira}.`;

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

function oyunSonuPodyumCiz(siralama) {
  const listeEl = document.getElementById("oyun-sonu-siralama");
  if (!listeEl) return { kalanlar: siralama };

  let podyumEl = document.getElementById("oyun-sonu-podyum");
  if (!podyumEl) {
    podyumEl = document.createElement("div");
    podyumEl.id = "oyun-sonu-podyum";
    podyumEl.className = "podyum-alani";
    listeEl.parentElement.insertBefore(podyumEl, listeEl);
  }

  const enYuksek = siralama.length ? siralama[0].toplamPuan : 0;
  if (!siralama.length || enYuksek === 0) {
    podyumEl.hidden = true;
    podyumEl.innerHTML = "";
    listeEl.hidden = false;
    return { kalanlar: siralama };
  }

  let oncekiPuan = null;
  let aktifSira = 0;
  const sirali = siralama.map((o, idx) => {
    if (o.toplamPuan !== oncekiPuan) {
      aktifSira = idx + 1;
      oncekiPuan = o.toplamPuan;
    }
    return { ...o, gercekSira: aktifSira };
  });

  const ilkUc = sirali.slice(0, 3);
  const kalanlar = sirali.slice(3);

  let gorselSira = [];
  if (ilkUc.length === 1) {
    gorselSira = [{ veri: ilkUc[0], basamak: "birinci" }];
  } else if (ilkUc.length === 2) {
    gorselSira = [
      { veri: ilkUc[1], basamak: "ikinci" },
      { veri: ilkUc[0], basamak: "birinci" },
    ];
  } else {
    gorselSira = [
      { veri: ilkUc[1], basamak: "ikinci" },
      { veri: ilkUc[0], basamak: "birinci" },
      { veri: ilkUc[2], basamak: "ucuncu" },
    ];
  }

  podyumEl.innerHTML = "";
  podyumEl.hidden = false;

  gorselSira.forEach(({ veri, basamak }) => {
    const turParcalar = [];
    for (let t = 1; t <= durum.toplamTur; t++) {
      const p = durum.turGecmisi?.[t]?.[veri.id]?.puan ?? 0;
      turParcalar.push(`T${t}: ${puanFormat(p)}`);
    }
    const turOzeti = turParcalar.join(" · ");

    const sutun = document.createElement("div");
    sutun.className = `podyum-sutun ${basamak}${veri.id === benimId ? " ben" : ""}`;
    sutun.title = turOzeti;

    const ust = document.createElement("div");
    ust.className = "podyum-oyuncu";

    if (veri.gercekSira === 1) {
      const tac = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      tac.setAttribute("viewBox", "0 0 24 24");
      tac.setAttribute("class", "podyum-tac");
      tac.setAttribute("aria-hidden", "true");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", "M3 18L4.5 7l4.5 4 3-6 3 6 4.5-4L21 18H3z");
      tac.appendChild(path);
      ust.appendChild(tac);
    }

    const avatarKutu = document.createElement("div");
    avatarKutu.className = "oyuncu-avatar-kutu";
    avatarKutu.appendChild(avatarIcerigiOlustur(karakterBul(veri.avatar)));

    const ad = document.createElement("div");
    ad.className = "podyum-ad";
    ad.textContent = veri.id === benimId ? `${veri.ad} (Sen)` : veri.ad;

    const puan = document.createElement("div");
    puan.className = "podyum-puan";
    puan.textContent = `${puanFormat(veri.toplamPuan)}p`;

    ust.append(avatarKutu, ad, puan);

    if (kalanlar.length === 0 || durum.toplamTur <= 4) {
      const turEl = document.createElement("div");
      turEl.className = "podyum-tur";
      turEl.textContent = turOzeti;
      ust.appendChild(turEl);
    }

    const blok = document.createElement("div");
    blok.className = "podyum-blok";
    blok.textContent = `${veri.gercekSira}.`;

    sutun.append(ust, blok);
    podyumEl.appendChild(sutun);
  });

  listeEl.hidden = kalanlar.length === 0;
  return { kalanlar };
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

  const { kalanlar } = oyunSonuPodyumCiz(siralama);
  siralamaListesiOlustur(
    document.getElementById("oyun-sonu-siralama"),
    kalanlar,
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

function tahminSonucEfektiGoster(dogruMu) {
  const sonucAlani = document.getElementById("tahmin-sonuc-alani");
  if (!sonucAlani) return;

  sonucAlani.classList.remove("sonuc-dogru", "sonuc-yanlis");
  sonucAlani.classList.add(dogruMu ? "sonuc-dogru" : "sonuc-yanlis");
  sonucAlani.querySelectorAll(".tahmin-damga-sarici, .konfeti-katmani").forEach((el) => el.remove());

  const damgaSarici = document.createElement("div");
  damgaSarici.className = "tahmin-damga-sarici";
  const damga = document.createElement("span");
  damga.className = `tahmin-damga ${dogruMu ? "dogru" : "yanlis"}`;
  damga.textContent = dogruMu ? "DOĞRU!" : "ISKA!";
  damgaSarici.appendChild(damga);
  sonucAlani.prepend(damgaSarici);

  if (dogruMu) {
    const katman = document.createElement("div");
    katman.className = "konfeti-katmani";
    const renkler = ["#4d7355", "#c59c52", "#d9845b", "#8cb894", "#efe2c6", "#b55e45"];
    for (let i = 0; i < 24; i++) {
      const parca = document.createElement("span");
      parca.className = `konfeti-parca${i % 4 === 0 ? " yildiz" : ""}`;
      const aci = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.35;
      const mesafe = 70 + Math.random() * 110;
      const dx = Math.round(Math.cos(aci) * mesafe);
      const dy = Math.round(Math.sin(aci) * mesafe - 28);
      const don = Math.round((Math.random() - 0.5) * 520);
      parca.style.setProperty("--dx", `${dx}px`);
      parca.style.setProperty("--dy", `${dy}px`);
      parca.style.setProperty("--don", `${don}deg`);
      parca.style.setProperty("--sure", `${0.9 + Math.random() * 0.55}s`);
      parca.style.setProperty("--gecikme", `${(Math.random() * 0.14).toFixed(2)}s`);
      parca.style.background = renkler[i % renkler.length];
      katman.appendChild(parca);
    }
    sonucAlani.appendChild(katman);
    setTimeout(() => katman.remove(), 1800);
  }
}

function tahminModaliniAc() {
  if (!durum.ben || durum.odaAsama !== "oyun") return;
  if (!siraBendeMi()) return;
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

window.addEventListener("beforeunload", (e) => {
  if (durum.odaAsama === "oyun" && durum.odaKodu && !odadanCikiyorum) {
    e.preventDefault();
    e.returnValue = "";
  }
});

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
    renkPaletiKapat();
    document.querySelectorAll(".modal-arka").forEach((m) => modalKapat(m));
  }
});

// Defter Araç Çubuğu (Aç/Kapa Mantığı)
document.getElementById("btn-arac-kalem").addEventListener("click", () => {
  defterDurum.arac = defterDurum.arac === "kalem" ? "kapali" : "kalem";
  aracDurumuGuncelle();
});

document.getElementById("btn-arac-silgi").addEventListener("click", () => {
  defterDurum.arac = defterDurum.arac === "silgi" ? "kapali" : "silgi";
  renkPaletiKapat();
  aracDurumuGuncelle();
});

document.getElementById("btn-defter-geri-al").addEventListener("click", defterGeriAl);
document.getElementById("btn-defter-temizle").addEventListener("click", defterGorunenleriTemizle);

document.getElementById("btn-sayfa-onceki").addEventListener("click", () => {
  const adim = ciftSayfaMi() ? 2 : 1;
  const yeni = Math.max(0, defterDurum.sayfaIndex - adim);
  if (yeni !== defterDurum.sayfaIndex) {
    defterDurum.sayfaIndex = yeni;
    defterCiz("geri");
  }
});

document.getElementById("btn-sayfa-sonraki").addEventListener("click", () => {
  const adim = ciftSayfaMi() ? 2 : 1;
  const maxIndex = Math.max(0, toplamSayfaSayisi() - 1);
  const yeni = Math.min(maxIndex, defterDurum.sayfaIndex + adim);
  if (yeni !== defterDurum.sayfaIndex) {
    defterDurum.sayfaIndex = yeni;
    defterCiz("ileri");
  }
});

let resizeZamanlayici = null;
window.addEventListener("resize", () => {
  renkPaletiKapat();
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
  if (!siraBendeMi()) {
    hataGoster("tahmin-hata", "Sıran geçtiği için şu an tahmin yapamazsın.");
    return;
  }

  const benOyuncu = durum.oyuncular.find((o) => o.id === benimId);
  if (durum.turBilenler?.kayitlar?.[benimId] || benOyuncu?.turDurum === "yanlis") return;

  const btn = document.getElementById("btn-tahmin-gonder");
  btn.disabled = true;
  const tahmin = seciliTahminKelime;
  const gercek = durum.ben.kelime;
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

      sonrakiSirayaGec({
        beklenenSiraNo: oAnkiSiraNo,
        beklenenOyuncuId: benimId,
        zamanAsimiMi: false,
        haricId: benimId,
      });

      document.getElementById("tahmin-secim-alani").hidden = true;
      document.getElementById("tahmin-sonuc-alani").hidden = false;
      baslikEl.style.color = "";
      baslikEl.textContent = "Doğru Bildin!";
      detayEl.textContent = benimKayit
        ? `Kelimen "${gercek}". Bu turda ${benimKayit.sira}. bildin ve +${puanFormat(benimKayit.puan)} puan kazandın!`
        : `Kelimen "${gercek}"!`;
      kapatBtn.textContent = "Harika";
      tahminSonucEfektiGoster(true);
    } else {
      await update(ref(db, `odalar/${durum.odaKodu}/oyuncular/${benimId}`), {
        turDurum: "yanlis",
      });

      sonrakiSirayaGec({
        beklenenSiraNo: oAnkiSiraNo,
        beklenenOyuncuId: benimId,
        zamanAsimiMi: false,
        haricId: benimId,
      });

      seciliTahminKelime = "";
      document.getElementById("tahmin-secim-alani").hidden = true;
      document.getElementById("tahmin-sonuc-alani").hidden = false;
      baslikEl.style.color = "";
      baslikEl.textContent = "Yanlış Tahmin";
      detayEl.textContent =
        `"${tahmin}" değildi. Bu tur +${puanFormat(YANLIS_PUANI)} puan aldın; gerçek kelimen tur bitince açılacak!`;
      kapatBtn.textContent = "Tamam";
      tahminSonucEfektiGoster(false);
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
          cevrimici: true,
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
  const normAd = normAdYap(ad);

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
    const ayrilanOyuncular = oda.ayrilanOyuncular || {};
    const oyuncuSayisi = Object.keys(mevcutOyuncular).length;
    const kisiSiniri = Number(oda.ayarlar?.kisiSiniri || 6);

    let hedefOyuncu = mevcutOyuncular[benimId] || null;

    if (!hedefOyuncu) {
      const isimEslesen = Object.values(mevcutOyuncular).find(
        (o) => normAdYap(o.ad) === normAd
      );
      if (isimEslesen) {
        if (isimEslesen.cevrimici === false) {
          benimIdDegistir(isimEslesen.id);
          hedefOyuncu = isimEslesen;
        } else {
          hataGoster("katil-hata", "Bu isimde aktif bir oyuncu zaten odada. Başka bir isim yaz.");
          return;
        }
      }
    }

    let ayrilanKayit = null;
    if (!hedefOyuncu) {
      ayrilanKayit =
        ayrilanOyuncular[benimId] ||
        Object.values(ayrilanOyuncular).find((o) => normAdYap(o.ad) === normAd) ||
        null;
    }

    let gecmisKayitId = "";
    let gecmisAvatar = "";
    if (!hedefOyuncu && !ayrilanKayit && oda.turGecmisi) {
      Object.values(oda.turGecmisi).forEach((turObj) => {
        if (!turObj) return;
        Object.entries(turObj).forEach(([eskiId, kayit]) => {
          if (
            kayit &&
            normAdYap(kayit.ad) === normAd &&
            !mevcutOyuncular[eskiId]
          ) {
            gecmisKayitId = eskiId;
            gecmisAvatar = kayit.avatar || "";
          }
        });
      });
    }

    if (!hedefOyuncu && oyuncuSayisi >= kisiSiniri) {
      hataGoster("katil-hata", "Bu oda dolu.");
      return;
    }

    let nihaiAvatar = durum.seciliAvatarKatil;
    let nihaiKelime = "";
    let nihaiTurDurum = "oynuyor";
    let nihaiKatilmaZamani = Date.now();
    let nihaiAd = ad;

    if (hedefOyuncu) {
      nihaiAd = hedefOyuncu.ad || ad;
      nihaiAvatar = hedefOyuncu.avatar || durum.seciliAvatarKatil;
      nihaiKelime = hedefOyuncu.kelime || "";
      nihaiTurDurum = hedefOyuncu.turDurum || "oynuyor";
      nihaiKatilmaZamani = hedefOyuncu.katilmaZamani || Date.now();
      if (!nihaiKelime && oda.durum === "oyun") {
        nihaiKelime = bostaKelimeSec(oda);
      }
    } else if (ayrilanKayit) {
      benimIdDegistir(ayrilanKayit.id);
      nihaiAd = ayrilanKayit.ad || ad;
      nihaiAvatar = ayrilanKayit.avatar || durum.seciliAvatarKatil;
      nihaiKatilmaZamani = ayrilanKayit.katilmaZamani || Date.now();

      if (oda.durum === "oyun") {
        const ayniTur = ayrilanKayit.oyunId && ayrilanKayit.oyunId === oda.oyunId;
        if (ayniTur && ayrilanKayit.kelime) {
          nihaiKelime = ayrilanKayit.kelime;
          nihaiTurDurum = ayrilanKayit.turDurum || "oynuyor";
        } else {
          nihaiKelime = bostaKelimeSec(oda);
          nihaiTurDurum = "oynuyor";
        }
      }
      await remove(ref(db, `odalar/${kod}/ayrilanOyuncular/${ayrilanKayit.id}`));
    } else {
      if (gecmisKayitId) {
        benimIdDegistir(gecmisKayitId);
        if (gecmisAvatar) nihaiAvatar = gecmisAvatar;
      }
      if (oda.durum === "oyun") {
        nihaiKelime = bostaKelimeSec(oda);
        nihaiTurDurum = "oynuyor";
      }
    }

    await set(ref(db, `odalar/${kod}/oyuncular/${benimId}`), {
      id: benimId,
      ad: nihaiAd,
      avatar: nihaiAvatar,
      kelime: nihaiKelime,
      turDurum: nihaiTurDurum,
      cevrimici: true,
      katilmaZamani: nihaiKatilmaZamani,
    });

    durum.odaKodu = kod;
    durum.ben = {
      ad: nihaiAd,
      avatar: nihaiAvatar,
      kelime: nihaiKelime,
      turDurum: nihaiTurDurum,
    };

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
      ayrilanOyuncular: null,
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
    metin.textContent = "Odadan ayrılsan bile aynı oda kodu ve aynı isimle puanların kaybolmadan geri dönebilirsin.";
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
        ayrilanOyuncular: null,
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

defterTarzArayuzunuHazirla();
renkPaletiHazirla();
temaHazirla();
otomatikOdaKontrol();