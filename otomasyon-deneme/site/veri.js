// DenemeTube: videoların listesi ve sayaçlar.
// Sayaçlar tarayıcının kendi hafızasında (localStorage) tutulur; internete hiçbir şey gitmez.
const VIDEOLAR = [
  { id: 1, baslik: "Deneme Videosu 1: Renkli Test Ekranı", kanal: "Deneme Kanalı", dosya: "videolar/video1.webm", kapak: "videolar/kapak1.jpg" },
  { id: 2, baslik: "Deneme Videosu 2: Yeşil Tonlar", kanal: "Deneme Kanalı", dosya: "videolar/video2.webm", kapak: "videolar/kapak2.jpg" },
  { id: 3, baslik: "Deneme Videosu 3: Mavi Tonlar", kanal: "Deneme Kanalı", dosya: "videolar/video3.webm", kapak: "videolar/kapak3.jpg" },
];

function oku(anahtar) { return Number(localStorage.getItem(anahtar) || 0); }
function yaz(anahtar, deger) { localStorage.setItem(anahtar, String(deger)); }
