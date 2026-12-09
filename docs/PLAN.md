# Medivoy – Proje Planı ve Kararlar

_Son güncelleme: 9 Aralık 2026_

## 1. İş modeli
- **Aracıyız.** Yurtdışındaki hastaları buluyoruz ve anlaşmalı kliniğimiz **Soraca Medical**'a yönlendiriyoruz.
- **Gelir:** Klinikten, hastanın yaptırdığı işleme göre değişen **komisyon**.
- **Ek gelir:** Paket içindeki otel (her pakete dahil) ve isteğe bağlı uçak.
- **Takvim:** Tarihi ve klinikteki işleri klinik, kendi müsaitliğine göre ayarlar.

## 2. Hedef
- **Kitle:** Karar vermiş ya da karar aşamasındaki hastalar. Bu kişiler Google'da "fiyat" ve "Türkiye" kelimeleriyle arama yapar.
- **Diller ve pazarlar:** İngilizce (İngiltere), Almanca (Almanya, Avusturya, İsviçre), Arapça (Körfez ülkeleri), Türkçe (Avrupa'daki gurbetçiler).
- **Ana sayfa İngilizce:** Site adresi her zaman `/en/` sayfasını açar. Diğer dillere menüden geçilir.
- **Tek dönüşüm hedefi:** Ziyaretçinin **WhatsApp'tan yazması** (+90 538 094 27 97). Satış WhatsApp'ta, çeviri yardımıyla yapılır.

## 3. Sitede olanlar (1. sürüm – hazır)
| Sayfa | EN | DE | AR | TR |
|---|---|---|---|---|
| Ana sayfa | ✓ | ✓ | ✓ | ✓ |
| Saç ekimi | ✓ | ✓ | ✓ | ✓ |
| Burun estetiği | ✓ | ✓ | ✓ | ✓ |
| Meme estetiği | ✓ | ✓ | ✓ | ✓ |
| Liposuction & BBL | ✓ | ✓ | ✓ | ✓ |
| Göz kapağı estetiği | ✓ | ✓ | ✓ | ✓ |
| Karın germe | ✓ | ✓ | ✓ | ✓ |
| Yüz germe | ✓ | ✓ | ✓ | ✓ |
| Hollywood smile (diş) | ✓ | ✓ | ✓ | ✓ |
| Fiyat listesi | ✓ | ✓ | ✓ | ✓ |
| Rehber: "Türkiye'de saç ekimi ne kadar?" | ✓ | ✓ | ✓ | ✓ |
| Gizlilik politikası | ✓ | ✓ | ✓ | ✓ |

Her işlem sayfasında şunlar var: başlangıç fiyatı, pakete dahil olanlar, işlem süresi ve iyileşme bilgileri, teknikler, kimler için uygun olduğu, gün gün seyahat planı, sık sorulan sorular ve her yerde WhatsApp butonu.

**WhatsApp mesajı hazır gelir.** Örnek: _"Hello Medivoy, I'd like a free quote for Hair transplant."_ Böylece hastanın hangi işlemle ilgilendiğini ve hangi dili konuştuğunu ilk mesajdan anlarsın.

**SEO için hazır olanlar:** Her dil için ayrı adres (`/en/`, `/de/`, `/ar/`), Almanca sayfalarda Almanca adresler (`/de/haartransplantation/`), hreflang etiketleri, sitemap.xml, Google için yapılandırılmış veri (SSS, fiyat, sayfa yolu), sosyal medya paylaşım görseli ve hızlı açılan statik sayfalar.

## 4. Sıfır bütçeyle hasta bulma planı (öncelik sırası)
1. **Domain al:** `medivoy.com` (yıllık yaklaşık 10 $). Ardından Google Search Console'a ekle ve sitemap'i gönder.
2. **Google Business Profile** aç ve hasta yorumlarını topla.
3. **Instagram ve TikTok:** Soraca'nın önce-sonra içerikleri (izinli olanlar) paylaşılır, profil linki siteye verilir.
4. **Rehber yazıları:** Her ay her dilde 2-4 yazı. Örnek konular: "DHI mi FUE mi?", "Saç ekimi sonrası 1. hafta", "Türkiye'de burun estetiği fiyatları", "Liposuction ile BBL arasındaki fark".
5. **Forumlar:** Reddit (r/HairTransplants), Almanca forumlar ve Arapça Facebook grupları. Reklam gibi değil, yardımcı olarak var olmak.
6. **Trustpilot** sayfası ve ilk hastalardan yorum.
7. Bütçe olduğunda: en çok WhatsApp tıklaması getiren sayfaya küçük bir Google Ads denemesi.

## 5. Ölçüm
- `config/site.json` dosyasına **GA4** ve **Meta Pixel** kimliklerini yazdığın anda takip başlar.
- Siteye girenlere çerez onayı sorulur.
- Her WhatsApp tıklaması "lead" olarak sayılır. Hangi işlem sayfasından ve hangi dilden geldiği kaydedilir.

## 6. Yapılacaklar (senin tarafın)
- [ ] `medivoy.com` domainini al (Namecheap, GoDaddy ya da Cloudflare)
- [ ] `config/prices.json` dosyasındaki **örnek fiyatları** gerçek fiyatlarla değiştir
- [ ] Soraca'dan doktor adı, fotoğraf ve önce-sonra görselleri için **izin** al
- [ ] WhatsApp Business uygulamasına geç: karşılama mesajı, etiketler (Yeni / Teklif gitti / Kapora / Geldi) ve hazır cevaplar
- [ ] Google Search Console ve GA4 hesaplarını aç, kimlikleri bana ver

## 7. Sonraki sürümler
- Doktor profili ve önce-sonra galerisi (içerik gelince)
- Daha fazla rehber yazısı (SEO)
- Basit hasta takip paneli: talepler, durum ve komisyon takibi (Supabase)
- Referans programı: eski hasta ya da yurtdışı acente kodu
- Türkçe ve Felemenkçe gibi yeni diller

## 8. Not
Sağlık turizmi aracılığı için Sağlık Bakanlığı yetki belgesi ve KVKK/GDPR gibi konular yasal tarafa ait. Karar senin. Site herhangi bir sağlık verisi toplamıyor; hasta fotoğrafları yalnızca WhatsApp'tan gönderiliyor.
