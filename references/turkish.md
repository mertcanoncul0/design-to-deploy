# Türkçe siteler için

## Harf ve biçim

- `<html lang="tr">`. Büyük harfe CSS ile çevirirken `lang` doğru olmalı, yoksa `i` harfi `İ` olmaz.
- Kodda `toLocaleLowerCase("tr-TR")` ve `toLocaleUpperCase("tr-TR")` kullan. Aramada `İ/i` ve `I/ı` eşleşmesini dene.
- Seçilen fontta ç, ğ, ı, İ, ö, ş, ü ve gerekiyorsa â, î, û harflerini kontrol et.
- URL yalnızca ASCII: `ş→s`, `ı→i`, `ğ→g`. Örnek: `/ramazan-bayramina-kac-gun-kaldi`.
- Sayı `1.234,56`, tarih `9 Mart 2027 Salı`, saat `13.00`, yüzde `%25`, para `1.250 TL`.
- Saat dilimi `Europe/Istanbul`.

## Ekler

Ek, son sesin okunuşuna uyar ve özel adlardan kesmeyle ayrılır: 23 Nisan’a, 19 Mayıs’a, 29 Ekim’e, Ramazan Bayramı’na. Ekleri kodla tahmin etme, veri dosyasına elle yaz.

## Dil

- Kısa, doğal cümle kur. İngilizce kalıpları kelime kelime çevirme.
- "Sen" veya "siz" seç ve bütün sitede aynısını kullan. Başlık, açıklama ve düğmeler de buna dahil.
- Başlıklarda insanların arama biçimini kullan: "kaç gün kaldı", "ne zaman", "nasıl hesaplanır", "resmî tatil mi".
- Yaygın yazım farkını metinde doğal biçimde geçir. Örneğin "arife" ve "arefe". Ayrı sayfa açma.
- "Hemen keşfedin", "sizler için derledik" gibi boş cümleler yazma.

## Öğüt ve plan ara

Bilgi sayfalarında öğüt kalmasın. Metinleri, başlıkları ve açıklamaları tara, çıkan her satırı oku:

```sh
grep -rnE "(malı|meli)(yım|yim|sın|sin)|izin al|unutma|kontrol et|tercih et|erken git|dinlen" src
```

"Hangi gün izin almalıyım?" yerine "12 Mart Cuma tatil mi?" diye sor ve "Değil." diye cevap ver.

## Kaynaklar

Yasa için mevzuat.gov.tr ve Resmî Gazete, istatistik için TÜİK, dinî günler için Diyanet. Bazı kamu siteleri otomatik istekleri engeller. Açılmazsa bunu söyle ve kullanıcıya kontrol edeceği satırı tam olarak ver.
