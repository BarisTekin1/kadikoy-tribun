# Kadıköy Tribün

Çevrimiçi 3D taraftar tribünü. Ek paket gerekmez, Python 3.9+ yeterli.

    python3 server.py                             # http://localhost:1907
    HOST=0.0.0.0 PORT=8080 python3 server.py      # aynı ağdaki herkes girebilir

İnternete açarken önüne HTTPS veren bir ters vekil koy (WebSocket yolu: `/ws`). Oda tek süreçte ve bellekte tutulur, en çok 80 kişi alır.

## Kendi dosyaların

| Ne | Nereye | Biçim |
|---|---|---|
| Arma | `public/varlik/arma.png` | png, webp, svg, jpg |
| 120. yıl logosu | `public/varlik/yil120.png` | png, webp, svg, jpg |
| Marşlar | `public/varlik/marslar/` | mp3, m4a, ogg, wav (dosya adı marş adı olur) |
| Stat ekranı görüntüleri | `public/varlik/goruntuler/` | mp4, webm, jpg, png, webp |

Dosyayı koyup sayfayı yenile. Arma formada, atkıda, tribün bayraklarında ve skorboardda; 120. yıl logosu tribün bayraklarında, pankartlarda ve dev bayrakta kullanılır. Saydam zeminli, en az 512 piksel PNG en iyi sonucu verir. Yalnızca 120. yıl logosu varsa arma yerine de o kullanılır. İkisi de yoksa siteye özgü taraftar rozeti ve çevresinde 120 yıldızlı amblem çizilir. Kulüp arması tescilli, marş kayıtları ve maç görüntüleri telifli olabilir; siteyi herkese açmadan önce hak sahiplerinden izin al.

## İçerik

46 forma, 12 beste, 14 koreografi, 6 dev bayrak, 10 el bayrağı, 10 pankart, 11 stat şovu, 4 zaman ve 3 hava seçeneği var. Sezon formaları desen ve renk yorumudur; kulüp arması, üretici ve sponsor logosu içermez. Besteler özgündür, gerçek marşlar için ses dosyası koy.

Yeni forma eklemek için `forma.js` içindeki `K` listesinin sonuna satır ekle, `FORMA_GRUP`ta bir gruba yaz ve `server.py` içindeki `BAKIS["forma"]` sayısını bir artır. Diğer karakter seçeneklerinde de `BAKIS` değeri, `kisi.js` içindeki `SINIR` değerinin bir eksiği olmalı.

## Anketler

Sorular `anketler.json` dosyasında durur. Soru eklemek için aynı biçimde bir satır yaz (`id` benzersiz olmalı, 2-8 seçenek) ve sunucuyu yeniden başlat. Bir seçeneğin yazısını değiştirirsen o seçeneğe verilmiş oylar sayılmaz.

Oylar `oylar.json` dosyasına yazılır ve sunucu kapansa da kalır. Sıfırlamak için sunucu kapalıyken bu dosyayı sil. Her tarayıcı bir oy verir ve oyunu değiştirebilir; başka tarayıcıdan ya da gizli pencereden yeniden oy verilebilir, bu yüzden sonuçlar yalnızca eğlence içindir.

## Maç günü ve görevler

Bir maç günü 7 dakika 42 saniye sürer: ısınma, kadro anonsu, seremoni, ilk yarı, devre arası, ikinci yarı, maç sonu. Süreler `mac.js` içindeki `FAZ` listesindedir.

Günde üç görev ve toplam 15 rozet var; `gorev.js` içindeki `HAVUZ` ve `ROZET` listelerinden değiştirilir. İlerleme yalnızca tarayıcıda saklanır.

## Kapılar ve stat çevresi

Dört tribünün ortasında birer kapı var: Fenerium, Migros, Maraton, Okul. Turnikeden geçip merdivenle alt koridora çıkılır, aynı yoldan dışarı yürünür. Maraton kapısının önündeki meydanda bir yanda üç pub, öbür yanda beş köfteci durur. Dükkân adları uydurmadır; `cevre.js` başındaki `PUB` ve `KOF` listelerinden değişir.

## Kalıcı yayın (Render)

`yayin/` klasörü GitHub'a yüklenecek kopyadır. Kodu değiştirince değişen dosyaları oraya da kopyala ve GitHub'a yeniden yükle; Render siteyi kendiliğinden günceller.

1. github.com'da **Private** bir depo aç, "uploading an existing file" bağlantısına bas, `yayin` klasörünün **içindekileri** sürükle, "Commit changes" de.
2. render.com'a GitHub hesabınla gir. New > Web Service, sonra bu depoyu seç.
3. Language: Python 3. Region: Frankfurt. Build Command: `pip install -r requirements.txt`. Start Command: `python3 server.py`. Instance Type: Free.
4. "Deploy Web Service" de. Bitince sayfanın üstünde `https://....onrender.com` adresi çıkar.

Ücretsiz planda 15 dakika kimse yoksa site uyur, ilk giren yaklaşık bir dakika bekler. Uyuyunca ya da güncellenince anket oyları ve sohbet sıfırlanır.

## 5'e 5 maç

Meydandaki halı sahaya gir ya da Git > 5'e 5 maç. En çok 8 kişi oynar, boş yerler ve kaleciler bottur. WASD yürü, Shift koş, Boşluk veya fare basılı tut bırak şut (top sende değilse müdahale), E pas (top bottaysa pas iste), Esc çık. Maç 3 dakika, sonra yenisi başlar.

## Dosyalar

`server.py` sunucu · `halisaha.py` 5'e 5 maç motoru · `mekan.js` tünel, soyunma odası, halı saha · `hali.js` 5'e 5 görüntü ve kontroller · `stat.js` stat, seyirci, koreografi · `kisi.js` karakter ve parçacıklar · `mac.js` maç günü ve maç · `cevre.js` kapılar, pub'lar, köfteciler · `gorev.js` görevler ve rozetler · `ses.js` besteler · `atmosfer.js` pankart, bayrak, meşale, ışık, hava, saha kenarı · `forma.js` formalar · `gorsel.js` bayrak, pankart, koreografi çizimleri · `doku.js` yüz, atkı, saha çizimleri · `ana.js` oyun, arayüz, ağ
