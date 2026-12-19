# BetterYoutube

[English](README.md)

YouTube'u özelleştiren bir Firefox eklentisi. Firefox 142 veya daha yenisi gerekir.

## Özellikler

Araç çubuğundaki açılır pencereden açılıp kapatılır. Hepsi varsayılan olarak açıktır.

- **Ana sayfa önerilerini gizle**: önerilen videoları ana sayfadan kaldırır.
- **Hesap yokken önerileri geri getir**: YouTube, hesap yokken ana sayfayı boş bırakır. Bu
  özellik sayfayı Müzik, Oyun, Spor ve Haberler sayfalarındaki videolarla doldurur. Oturum
  açıkken hiçbir şey yapmaz ve üstteki anahtara göre önceliklidir.
- **Shorts'u gizle**: Shorts'u kenar çubuğundan, akışlardan ve arama sonuçlarından kaldırır.
- **Sol menüyü sadeleştir**: oturum açma uyarısını, Shorts'u, Keşfet'i, YouTube'dan daha
  fazlası'nı, Ayarlar ile Bildirme geçmişi bölümünü ve alt bağlantıları kaldırır. Kendi
  aboneliklerin ve listelerin kalır.

## Ayarlar

Açılır penceredeki çark düğmesinde şunlar bulunur:

- **Tema**: gündüz veya gece. Sen seçene kadar sistem temasını izler.
- **Dil**: İngilizce veya Türkçe. Varsayılan olarak tarayıcının dilini izler, o dil yoksa
  İngilizce kullanılır.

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
| `src/popup/` | Araç çubuğu açılır penceresi: özellik anahtarları ve ayarlar |
| `src/_locales/` | Çeviriler |

Yalnızca CSS gerektiren bir özellik eklemek için `src/features.js` dosyasına bir kayıt,
`src/_locales/` içindeki her dosyaya özelliğin adını, `src/content.css` dosyasına da
`html[data-by-<id>]` ile sınırlı bir kural ekle. Açılır penceredeki anahtar kendiliğinden
görünür.

Yeni bir dil eklemek için `src/_locales/<kod>/messages.json` dosyasını oluştur ve dili
`src/popup/i18n.js` listesine ekle.
