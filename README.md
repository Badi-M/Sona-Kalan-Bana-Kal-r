# Son Kalan

Oyunları yazın, çarkı çevirin. Her turda bir oyun elenir, son kalan oynanır.

## GitHub Pages'te yayınlama (bedava)

1. GitHub'da yeni ve herkese açık (public) bir repo aç.
2. **Add file > Upload files** ile bu klasörün içindekileri yükle: `index.html`, `muzik`, `modeller`, `README.md`, `kaynak`.
3. **Settings > Pages** bölümünde **Deploy from a branch**, dal olarak `main`, klasör olarak `/ (root)` seçip kaydet.
4. Bir iki dakika sonra site `https://KULLANICIADIN.github.io/REPOADI/` adresinde açılır.

## Kurallar

- Menüden oynayacak kişiler ve kişi başı oyun hakkı (1-5) seçilir.
- Çarkta sadece oyun adları görünür, yazanın adı oyun elenince açıklanır.
- İlk çeviren rastgele seçilir (Ayarlar'dan değişir). Sonra çarkı, oyunu en son elenen kişi çevirir.
- Aynı oyunu iki kişi yazarsa çarkta iki dilimi olur.

## Müzik

Menüde şarkı çalmaz. Çark dönünce kısık başlar, gerilimle yükselir, çark tam şarkının patladığı anda durur ve bir sonraki çevirişe kadar çalar. Şarkılar sırayla döner, hepsi çalınmadan aynısı gelmez. Müzik ve efekt sesi sağ üstteki **Ses** düğmesinden ayarlanır.

Yeni şarkı için mp3'ü `muzik` klasörüne at ve `muzik/liste.js` dosyasına bir satır ekle. `droplar` ritmin patladığı saniyelerdir, `bitis` şarkının bittiği saniyedir.

## Karakterler

Kaan, Mehmet, Cihan, Bora, Berkay, Barış, Emre, Ozan, Kemal ve Orhun'un 3D karakterleri oyunun içinde hazır gelir (`kaynak/src/kisiler.js`). Aşağıdaki adımlar sadece birini kendi modelinle değiştirmek ya da yeni bir kişiye model vermek için.

## 3D model ekleme

1. `.glb` dosyasını `modeller` klasörüne at (örnek: `kaan.glb`).
2. `modeller/modeller.json` içinde adını yaz: `"Kaan": "kaan.glb"`. Boş bırakılanlar hazır karakterle oynar, `"varsayılan"` ise sonradan eklenen, modeli olmayan kişilerde kullanılır.
3. `"oyunlar"` altına yazılan model, o oyunun elenme sahnesinde platforma çıkar.

Modelin yüzü +Z yönüne bakmalı. Boyut ve konum otomatik ayarlanır. İskeleti Mixamo adlarını kullanıyorsa kolları kendiliğinden hareket eder. İçinde `idle` ve `spin` (ya da `throw`, `swing`) adlı animasyon varsa onlar oynar. Draco sıkıştırması desteklenmez. Sitenin hızlı açılması için dosya başına 5 MB altı iyi olur.

## Kodu değiştirme

`kaynak/src` içindekileri düzenle, sonra `kaynak` klasöründe `npm install` ve `npm run build` çalıştır. `index.html` yeniden oluşur. Elenme sahneleri `sahneler1.js`, `sahneler2.js`, `sahneler3.js` dosyalarındadır.

## Telif

© 2026 [yagizdas](https://github.com/yagizdas) ve [Badi-M](https://github.com/Badi-M). Bütün hakları saklıdır. Üçüncü taraf parçalar kendi lisanslarında kalır.

three.js (MIT), Shrikhand ve Barlow (SIL OFL) kullanıldı. Sesler ve modeller kodla üretilir. Oyun adları sahiplerinin markasıdır.
