# BetterYoutube

[English](README.md)

YouTube'u özelleştiren bir Firefox eklentisi. Firefox 142 veya daha yenisi gerekir.

## Özellikler

Araç çubuğundaki açılır pencereden açılıp kapatılır. Hepsi varsayılan olarak kapalıdır.

- **Hide Shorts**: Shorts'u kenar çubuğundan, akışlardan ve arama sonuçlarından kaldırır.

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
| `src/popup/` | Araç çubuğu açılır penceresi |

Yalnızca CSS gerektiren bir özellik eklemek için `src/features.js` dosyasına bir kayıt,
`src/content.css` dosyasına da `html[data-by-<id>]` ile sınırlı bir kural ekle. Açılır
penceredeki anahtar kendiliğinden görünür.
