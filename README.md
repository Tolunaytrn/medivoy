# Medivoy

Saç ekimi ve estetik cerrahi için sağlık turizmi sitesi. İngilizce, Almanca, Arapça ve Türkçe olarak hazırlandı; ana sayfa İngilizce. Ziyaretçiler WhatsApp üzerinden teklif istiyor.

Kararlar ve yol haritası için: [docs/PLAN.md](docs/PLAN.md)

## En sık yapılacak işler

### Fiyat değiştirmek
`config/prices.json` dosyasını aç, sayıyı değiştir ve kaydet. Site birkaç dakika içinde kendiliğinden yeniden yayınlanır.

```json
"hair-transplant": { "from": 1990, "hotelNights": 3, "stayDays": 3, "show": true }
```
- `from`: Sitede gösterilen başlangıç fiyatı (€, otel dahil paket)
- `hotelNights`: Pakete dahil otel gecesi
- `stayDays`: Türkiye'de kalınacak toplam gün
- `show`: `false` yaparsan fiyat gizlenir ve yerine "Fiyat al" yazar

GitHub'da dosyayı tarayıcıdan da düzenleyebilirsin: dosyayı aç → kalem simgesi → değiştir → **Commit changes**.

### WhatsApp numarası, domain ve takip kodları
`config/site.json` içinde:
- `whatsapp`: Ülke koduyla, başında + olmadan (örnek: `905380942797`)
- `siteUrl`: Domain alınınca `https://medivoy.com`
- `ga4Id`: Google Analytics kimliği (`G-XXXXXXX`)
- `metaPixelId`: Facebook/Instagram reklam pikseli
- `googleSiteVerification`: Search Console doğrulama kodu

### Metinler
`src/content/en.mjs`, `de.mjs`, `ar.mjs` ve `tr.mjs` dosyalarında her dilin tüm metinleri bulunur.

## Teknik
- Bağımlılık yok, sadece Node 18+ gerekiyor.
- `node src/build.mjs` komutu `dist/` klasörüne statik siteyi üretir.
- `node src/build.mjs --preview` ise linkleri `index.html` ile yazar, dosyadan önizleme için kullanılır.
- `main` dalına yapılan her push'ta GitHub Actions siteyi derleyip GitHub Pages'e yayınlar (`.github/workflows/deploy.yml`).
- Domain bağlamak için: GitHub → Settings → Pages → Custom domain → `medivoy.com`. Domain sağlayıcısında GitHub Pages IP'lerine A kayıtları eklenir.
