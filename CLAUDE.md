# Medivoy – çalışma düzeni

Sağlık turizmi sitesi (saç ekimi + estetik). Statik site; bağımlılıksız Node üretici.

- Üretici: `src/build.mjs` → `dist/` (git'e girmez). `main`'e push → GitHub Actions → GitHub Pages.
- Ayarlar: `config/site.json` (WhatsApp, domain, GA4/Pixel). Fiyatlar: `config/prices.json` (kullanıcı düzenler; yapısını bozma).
- Metinler: `src/content/{en,de,ar,tr}.mjs`. Dört dil her zaman birlikte güncellenir (TR gurbetçi odaklı); kök adres her zaman `/en/`'e gider; Arapça RTL (CSS'te logical property kullan: `inset-inline`, `margin-inline`).
- İşlem listesi `PROCS` dizisinde (build.mjs). Yeni işlem = dört dil dosyasına + prices.json'a ekle.
- Tek dönüşüm hedefi WhatsApp tıklaması (`data-wa` attribute ile ölçülür). Form ekleme; sağlık verisi toplanmaz.
- Doğrulanmamış iddia yazma: sahte yorum, uydurma doktor adı, garanti, "en iyi" gibi ifadeler yok.
- Kararlar ve yol haritası: `docs/PLAN.md` (Türkçe). Kullanıcıyla Türkçe konuş.
