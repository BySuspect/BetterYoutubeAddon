# BetterYoutube

[English](README.md)

YouTube'u özelleştiren bir Firefox eklentisi. Firefox 142 veya daha yenisi gerekir.

## Özellikler

Araç çubuğundaki açılır pencerede bir grubu açıp özelliklerini açıp kapatabilirsin. Hepsi
varsayılan olarak açıktır.

Eklenti oturumun kapalı mı, açık mı, yoksa YouTube Premium'lu mu olduğunu algılar ve yalnızca o
durumda işe yarayan özellikleri sunar. Geçerli mod, açılır pencerede sürümün yanında yazar.
Hesabınla ilgili hiçbir bilgi tarayıcıdan çıkmaz.

| Yalnızca bazı modlarda | Hesapsız | Hesap | Premium |
| --- | --- | --- | --- |
| Önerileri gizle | | ✓ | ✓ |
| Hesap yokken önerileri geri getir | ✓ | | |
| Sponsorlu içerikleri gizle, reklamları hızlı geç | ✓ | ✓ | |
| Oturum açma uyarısını gizle, Abonelikler ve Siz'i gizle | ✓ | | |
| Ayarlar ve Yardım'ı gizle | | ✓ | ✓ |

**Ana sayfa**

- **Önerileri gizle**: önerilen videoları kaldırır.
- **Hesap yokken önerileri geri getir**: YouTube, hesap yokken ana sayfayı boş bırakır. Bu
  özellik sayfayı Müzik, Oyun, Spor ve Haberler sayfalarındaki videolarla doldurur.
- **Sponsorlu içerikleri gizle**: üstteki afişi ve videoların arasındaki sponsorlu kartları
  kaldırır.

**Sol menü**

- **Abonelikler ve Siz'i gizle** (hesapsız): ikisi de yalnızca oturum açmanı ister, bu yüzden
  menüde yalnızca Ana Sayfa kalır.
- **Siz ve Abonelikler altındaki listeleri gizle**: menüde yalnızca Ana Sayfa, Abonelikler ve
  Siz kalır, bu sırayla; açma okları olmadan tek birer bağlantı olarak. Dar yan çubukta üzerlerine
  gelince açılan listeler de çıkmaz. YouTube'un onları başlık olarak gösterdiği Premium'da da
  aynı görünürler. Geçmiş, oynatma listeleri ve kanalların bu sayfalardan bir
  tık uzaklıktadır.
- Shorts, oturum açma uyarısı, Keşfet, YouTube'dan daha fazlası, Ayarlar ve Yardım, Bildirme
  geçmişi ve alt bağlantılar için ayrı birer anahtar vardır.
- YouTube'un Keşfet'i ve YouTube'dan daha fazlası'nı "Daha fazla" grubunda topladığı
  düzenlerde o grup da kalkar.

**Video sayfası**

- **Reklamları sessiz, siyah ve hızlı geç**: video reklamlarını sessiz ve siyah bir ekranın
  arkasında 16 kat hızda oynatır, YouTube'un Atla düğmesi çıkar çıkmaz reklamı atlar. Videoyla birlikte kendi ses
  ve hız ayarın geri gelir.
- **Her zaman tiyatro modu**: her videoyu tiyatro modunda açar. Elle çıkarsan bir sonraki
  videoya kadar öyle kalır.
- **Videolara kaldığın yerden devam et**: bir videoyu nerede bıraktığını kaydeder ve bir dahaki
  sefere oradan devam eder. Shorts'a, canlı yayınlara ve başlangıç zamanı içeren bağlantılara
  dokunmaz. Konumlar bilgisayarında 14 gün, sayı sınırı olmadan saklanır. Özellik açıkken
  yanındaki liste düğmesi kayıtlı videoları gösterir; oradan tek tek silebilirsin.
- **Sponsorlu içerikleri gizle**: videonun yanındaki, altındaki ve üstündeki reklamları kaldırır.

**Genel**

- **Akışlarda ve aramada Shorts'u gizle**: Shorts raflarını akışlardan ve arama sonuçlarından
  kaldırır.
- **YouTube'un tanıtım pencerelerini ve anketlerini gizle**: YouTube Music, Premium ve benzeri
  ürünler için çıkan pencereleri ve "Önerileriniz bugün nasıl?" gibi anketleri kaldırır.

## Ayarlar

Açılır pencerenin en üstünde, adın yanındaki anahtar eklentinin tamamını kapatıp açar. Kapalıyken
YouTube eklenti yokmuş gibi görünür; her özellik için yaptığın seçimler tekrar açtığında aynen
kalır.

Açılır penceredeki çark düğmesinde şunlar bulunur:

- **Tema**: gündüz veya gece. Sen seçene kadar sistem temasını izler.
- **Dil**: İngilizce veya Türkçe. Varsayılan olarak tarayıcının dilini izler, o dil yoksa
  İngilizce kullanılır.
- **Geliştirici modu**: açılır pencerenin en üstüne mod seçimi ekler, böylece başka bir hesap
  modunun özellikleri denenebilir. YouTube'un gördüğü hesabı değiştirmez.

Çarkın yanındaki yenile düğmesi açık sayfayı yeniler. Eklenti kurulmadan ya da güncellenmeden
önce açık olan YouTube sekmeleri, özellikleri ancak yenilendikten sonra alır.

## Kurulum

[Son sürümdeki](../../releases/latest) `.xpi` dosyasını Firefox'ta aç ve onayla. Mozilla
tarafından imzalandığı için kalıcı olarak kurulur ve Firefox onu bu depodan kendisi günceller.

`.xpi` dosyası olmayan bir sürümde yalnızca imzasız bir zip bulunur. Firefox onu geçici olarak
yükler: `about:debugging#/runtime/this-firefox` sayfasını aç, **Geçici Eklenti Yükle**
seçeneğine tıkla ve zip dosyasını seç.

## Geliştirme

```bash
npm install     # araçları kur
npm run help    # tüm komutları listele
npm start       # eklenti yüklü geçici bir Firefox profili aç
npm run lint    # eklentiyi doğrula
npm run build   # paketi dist/ klasörüne yaz
npm run sign    # Mozilla'ya imzalat, Sürümler bölümüne bak
npm test        # eklentiyi gerçek YouTube'da dene
```

Elle yüklemek için `about:debugging#/runtime/this-firefox` sayfasını aç,
**Geçici Eklenti Yükle** seçeneğine tıkla ve `src/manifest.json` dosyasını seç.

### Test hesapları

`npm test`, ekransız Firefox'ta her hesap modu için ayrı bir tarayıcıyla, hepsi aynı anda
çalışır (yarım dakika kadar sürer). Kurulum yapmadan
hesapsız modu dener. Diğer ikisi için bu komutların açtığı pencerede bir kez elle oturum aç,
sonra pencereyi kapat:

```bash
npm run test:login -- free
npm run test:login -- premium
```

Oturumlar deponun dışında, `~/.local/share/betteryoutube-tests/` altındaki Firefox
profillerinde kalır. Bu klasörleri ele geçiren hesapları kullanabilir, kimseyle paylaşma.
Testler bir video oynatır, bu da hesabın izleme geçmişinde görünür. Tek bir modu denemek için
adını yaz: `npm test -- premium`.

`npm start -- free` ve `npm start -- premium`, Firefox'u eklentiyle ve o hesabın profilinin bir
kopyasıyla açar, böylece oturumun açık olur. Kopya Firefox kapanınca silinir.

## Yapı

| Yol | Görevi |
| --- | --- |
| `src/manifest.json` | Eklenti manifesti |
| `src/features.js` | Özellik listesi ve ayarlar; sayfa betiği ve açılır pencere ortak kullanır |
| `src/content.js` | YouTube sayfasını açık olan özelliklerle işaretler |
| `src/content.css` | Her özelliğin stilleri |
| `src/account.js` | Hesap modunu algılar |
| `src/resume.js`, `src/resume-store.js` | Video konumlarını kaydeder ve geri yükler |
| `src/menu.js` | Siz ve Abonelikler'i her menü düzeninde düz bağlantı yapar |
| `src/home-feed.js` | Oturumsuz ana sayfayı doldurur |
| `src/player.js` | Reklamları hızlandırır, tiyatro modunu açar |
| `src/popup/` | Araç çubuğu açılır penceresi: özellik anahtarları ve ayarlar |
| `src/resources/` | Resimler, kullanım yerine göre ayrı klasörlerde: `logo/`, `popup/` |
| `src/_locales/` | Çeviriler |
| `tests/` | Tarayıcı testleri ve test hesabı kurulumu |
| `scripts/start.mjs` | Firefox'u eklentiyle, hesapsız ya da bir test hesabıyla açar |
| `scripts/help.mjs` | Komutları listeler |
| `scripts/sign.mjs` | Eklentiyi Mozilla'ya imzalatır |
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

Ardından Mozilla onu addons.mozilla.org dışında dağıtım için imzalar; imzalı `.xpi` ve
`updates.json` sürüme eklenir. Firefox yeni sürümleri son sürümdeki `updates.json` dosyasından
öğrenir. Mozilla her sürümü yalnızca bir kez imzalar, bu yüzden yeni bir yayın yeni bir sürüm
numarası ister. İmzalama için iki depo sırrında bir
[addons.mozilla.org API anahtarı](https://addons.mozilla.org/developers/addon/api/key/) gerekir:

```bash
gh secret set AMO_JWT_ISSUER
gh secret set AMO_JWT_SECRET
```

Her komut değerini göstermeden sorar. İmzasız yayınlanmış bir sürüm bir sonraki çalıştırmada
imzalanır; bu çalıştırma Actions sekmesinden elle de başlatılabilir. Kendi bilgisayarında
imzalamak için `.env.example` dosyasını `.env` olarak kopyala, anahtarı doldur ve `npm run sign`
komutunu çalıştır.

Eklentinin kimliği `better-youtube@shiroko.dev` hiç değişmez: Firefox ve addons.mozilla.org
eklentiyi onunla tanır. İleride addons.mozilla.org'da herkese açık yayınlamak için
`src/manifest.json` dosyasından `update_url` satırını kaldır ve `npm run sign -- --channel listed`
ile imzala. Herkese açık her sürüm önce Mozilla tarafından incelenir.

## Lisans

[MIT](LICENSE)
