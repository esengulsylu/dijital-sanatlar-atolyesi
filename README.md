# Dijital Sanatlar Atölyesi

ODTÜ GVO Dijital Sanatlar seçmeli dersi ve kulübü için öğrenme platformu (LMS). Öğrenciler kayıt olur, haftalık içerikleri izler, oyun oynar, Canva ürünlerini teslim eder; öğretmen her şeyi panelden görür.

- Öğrenci sayfası: `/`
- Öğretmen paneli: `/ogretmen.html`

## Neler var?

**Öğrenci tarafı**
- Şube + ad soyad + 3-5 haneli PIN (okul numarası olabilir) ile kayıt; sonra şube → ad → PIN ile giriş (5 yanlış denemede 3 dk kilit)
- İlk girişte site turu
- Haftalar: öğretmenin yayınladığı içerik sayfaları (metin, görsel, video, dersler, kontrol soruları, oyun, görev/teslim, test)
- Motifin Dili projesi hazır yüklü: Hoş Geldin, Ön Test, Görev 1-3, Final + Son Test, Gecikmeli Test
- Görev teslimi: Canva bağlantısı, PNG/PDF yükleme, yazılı cevaplar; her şey otomatik kaydedilir; kopyala-yapıştır açık
- Seviyeler (Çırak → Kalfa → Usta → İmzalı Usta), rekabetsiz rozetler, konfeti
- Oyun Köşesi: Simetri Aynası, Motif Eşleştir, Ebru Teknesi, Afiş Dedektifi, Piksel Ressamı
- Dijital Sanat Galerisi (Refik Anadol, Vera Molnár, Rafadan Tayfa, Pepee, Kral Şakir) ve "Biliyor muydun?" kısa bilgileri
- Başarılar duvarı (tebrikler), ders hakkında bilgi, yıllık konular
- Usta Asistan: hazır cevaplar; cevap bulunamazsa soru öğretmene gider, cevap öğrencinin ana sayfasına gelir

**Öğretmen paneli**
- Genel bakış: şube şube öğrenciler, son görülme, test puanları, görev durumları; satıra tıklayınca bütün hareketler, cevaplar ve dosyalar
- Teslimler: cevaplar, Canva bağlantıları, yüklenen dosyalar; not yazma, onaylama, düzeltme isteme, rubrik puanı girme
- Testler: madde doğru yüzdeleri, ön/son ortalamaları, test sıfırlama
- Haftalar ve içerik: yeni hafta ekleme, düzenleme, yayınlama/gizleme, görsel yükleme
- Sorular, Başarılar duvarı düzenleyici
- Veriyi dışa aktar: testler (madde düzeyi M1–M17), teslimler, ilerleme/oyunlar, hareket sayıları (CSV)

## Kurulum (Cloudflare + GitHub) — Merak Stüdyosu ile aynı yol

1. **GitHub:** `dijital-sanatlar-atolyesi` adında yeni bir (özel) depo aç ve bu klasördeki dosyaları yükle.
2. **Veritabanı:** Cloudflare panelinde *Storage & Databases → D1 → Create database*, adı `dijital-sanatlar-atolyesi`. Oluşan **Database ID**'yi `wrangler.toml` içindeki `BURAYA-D1-DATABASE-ID` yerine yapıştır ve GitHub'a kaydet. Tablolar ve hazır içerik ilk açılışta kendiliğinden oluşur.
3. **Yayın:** *Workers & Pages → Create → Import a repository* ile bu depoyu seç. Build komutu boş, deploy komutu `npx wrangler deploy`.
4. **Öğretmen şifresi:** Worker → *Settings → Variables and Secrets* → `TEACHER_PASSWORD` adında bir **Secret** ekle.

Ücretsiz katmanda çalışır; yapay zekâ kullanılmaz.

## Haftalık içerik ekleme

Öğretmen paneli → *Haftalar ve içerik* → *Yeni hafta ekle*. Düğmelerle blok ekle (metin, video, görsel, görev, oyun, test…), "Öğrencilere yayınla" kutusunu işaretle, kaydet. Hazır gelen Görev 2, Görev 3, Final ve Gecikmeli Test gizli başlar; zamanı gelince *Yayınla*'ya bas.

## İçeriği düzenleme

Dersler, test soruları, asistan cevapları, kısa bilgiler, sanatçılar ve oyun listesi tek dosyada: `public/js/content.js`.

## Araştırma notu

MEB okullarında öğrencilere test uygulayıp veriyi yayında kullanmak için Araştırma Uygulama İzni (Genelge 2024/41) ve etik kurul onayı gerekir. İzinler gelmeden toplanan veriler pilot/öğretim amaçlıdır.

## Yerelde deneme

```bash
npm install
sed 's/BURAYA-D1-DATABASE-ID/00000000-0000-0000-0000-000000000000/' wrangler.toml > wrangler.test.toml
echo 'TEACHER_PASSWORD="test123"' > .dev.vars
npx wrangler dev --config wrangler.test.toml
```
