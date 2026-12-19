# BetterYoutube

[English](README.md)

YouTube'u özelleştiren bir Firefox eklentisi. Firefox 142 veya daha yenisi gerekir.

## Özellikler

Araç çubuğundaki açılır pencereden açılıp kapatılır. Hepsi varsayılan olarak açıktır.

**Ana sayfa**

- **Önerileri gizle**: önerilen videoları kaldırır.
- **Hesap yokken önerileri geri getir**: YouTube, hesap yokken ana sayfayı boş bırakır. Bu
  özellik sayfayı Müzik, Oyun, Spor ve Haberler sayfalarındaki videolarla doldurur. Oturum
  açıkken hiçbir şey yapmaz ve üstteki anahtara göre önceliklidir.
- **Sponsorlu içerikleri gizle**: üstteki afişi ve videoların arasındaki sponsorlu kartları
  kaldırır.

**Sol menü**

- Shorts, oturum açma uyarısı, Keşfet, YouTube'dan daha fazlası, Ayarlar ve Yardım, Bildirme
  geçmişi ve alt bağlantılar için ayrı birer anahtar vardır. Kendi aboneliklerin ve listelerin
  her zaman kalır.
- YouTube'un Keşfet'i ve YouTube'dan daha fazlası'nı "Daha fazla" grubunda topladığı
  düzenlerde o grup da kalkar.

**Video sayfası**

- **Reklamları sessiz, siyah ve hızlı geç**: video reklamlarını sessiz ve siyah bir ekranın
  arkasında 16 kat hızda oynatır, YouTube'un Atla düğmesi çıkar çıkmaz reklamı atlar. Videoyla birlikte kendi ses
  ve hız ayarın geri gelir.
- **Her zaman tiyatro modu**: her videoyu tiyatro modunda açar. Elle çıkarsan bir sonraki
  videoya kadar öyle kalır.
- **Sponsorlu içerikleri gizle**: videonun yanındaki, altındaki ve üstündeki reklamları kaldırır.

**Genel**

- **Akışlarda ve aramada Shorts'u gizle**: Shorts raflarını akışlardan ve arama sonuçlarından
  kaldırır.
- **YouTube'un tanıtım pencerelerini gizle**: YouTube Music, Premium ve benzeri ürünler için
  çıkan pencereleri kaldırır.

## Ayarlar

Açılır penceredeki çark düğmesinde şunlar bulunur:

- **Tema**: gündüz veya gece. Sen seçene kadar sistem temasını izler.
- **Dil**: İngilizce veya Türkçe. Varsayılan olarak tarayıcının dilini izler, o dil yoksa
  İngilizce kullanılır.

## Kurulum

[Son sürümdeki](../../releases/latest) zip dosyasını indir. İmzalı olmadığı için Firefox onu
yalnızca geçici olarak yükler: `about:debugging#/runtime/this-firefox` sayfasını aç, **Geçici
Eklenti Yükle** seçeneğine tıkla ve zip dosyasını seç. Firefox yeniden başlayınca kalkar.

## Geliştirme

```bash
npm install     # araçları kur
npm start       # eklenti yüklü geçici bir Firefox profili aç
npm run lint    # eklentiyi doğrula
npm run build   # paketi dist/ klasörüne yaz
```

Elle yüklemek için `about:debugging#/runtime/this-firefox` sayfasını aç,
**Geçici Eklenti Yükle** seçeneğine tıkla ve `src/manifest.json` dosyasını seç.

## Yapı

| Yol | Görevi |
| --- | --- |
| `src/manifest.json` | Eklenti manifesti |
| `src/features.js` | Özellik listesi ve ayarlar; sayfa betiği ve açılır pencere ortak kullanır |
| `src/content.js` | YouTube sayfasını açık olan özelliklerle işaretler |
| `src/content.css` | Her özelliğin stilleri |
| `src/home-feed.js` | Oturumsuz ana sayfayı doldurur |
| `src/player.js` | Reklamları hızlandırır, tiyatro modunu açar |
| `src/popup/` | Araç çubuğu açılır penceresi: özellik anahtarları ve ayarlar |
| `src/resources/` | Resimler, kullanım yerine göre ayrı klasörlerde: `logo/`, `popup/` |
| `src/_locales/` | Çeviriler |
| `scripts/changelog.mjs` | Commit başlıklarından changelog oluşturur |
| `.github/workflows/` | Changelog ve sürüm otomasyonu |

Yalnızca CSS gerektiren bir özellik eklemek için `src/features.js` dosyasındaki bir gruba kayıt,
`src/_locales/` içindeki her dosyaya özelliğin adını, `src/content.css` dosyasına da
`html[data-by-<id>]` ile sınırlı bir kural ekle. Açılır penceredeki anahtar kendiliğinden
görünür.

Yeni bir dil eklemek için `src/_locales/<kod>/messages.json` dosyasını oluştur ve dili
`src/popup/i18n.js` listesine ekle.

## Sürümler

`main` dalına her gönderimde `CHANGELOG.md` güncellenir. `src/manifest.json` dosyasındaki sürüm
henüz yayınlanmamışsa derlenip zip olarak da yayınlanır.

## Lisans

[MIT](LICENSE)
