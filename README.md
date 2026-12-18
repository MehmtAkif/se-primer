# SE Primer: cevabı vermeyen AI tutorlu seçimli hikâye

> YZM301 Yazılım Gerçekleme ve Test · Ödev 6 · Mehmet Akif Demirci (241478037) · Bireysel

Şehir Hastanesi'nin randevu sistemi sabah 08:00'de çöktü, 300 hasta bekliyor ve nöbetçi sensin.
Telefonda oynanan bu hikâyede 5 karar verirsin; her karardan sonra **ne olduğunu** ve **neden
olduğunu** görürsün. Bir AI tutor sana ipucu verir ama **cevabı vermez**.

## Üç link

| | Link |
|---|---|
| GitHub repo | https://github.com/MehmtAkif/se-primer |
| Çalışan uygulama (Google AI Studio) | https://ai.studio/apps/74398529-b368-4e3e-ba68-786e181f0102 (herkese açık, linki olan oynar) |
| Demo video (YouTube, 65 sn) | https://youtu.be/itUpge-tVek |
| Demo video (~60 sn, Cypress kaydı) | [`demo/demo.mp4`](https://github.com/MehmtAkif/se-primer/blob/main/demo/demo.mp4) |

## Teslim kalemleri nerede?

| Kalem (puan) | Dosya |
|---|---|
| spec.md (20) | [`spec.md`](spec.md): problem, kapsam dışı, 5 kabul örneği (K1–K5), akış şeması (§8) |
| Tasarım (15) | [`DESIGN.md`](DESIGN.md) + Stitch ekranları [`tasarim/stitch/`](tasarim/stitch/) (giriş, sahne, son) |
| Çalışan uygulama (20) | AI Studio linki (yukarıda). Kodun birebir kopyası: [`app/`](app/) |
| Tutor eval (25) | [`eval/RAPOR.md`](eval/RAPOR.md): 20 cevap, elle etiket, oranlar + güven aralığı + hata türleri |
| Cypress demo (10) | [`cypress/e2e/`](cypress/e2e/) (K1–K5, 32 yolun hepsi) + [`demo/demo.mp4`](https://github.com/MehmtAkif/se-primer/blob/main/demo/demo.mp4) |
| Ürün kararı (10) | Bu dosyada, [aşağıda](#ürün-kararı-yapmadığım-3-özellik) |

## Nasıl çalışır?

```
Giriş (seviye, rol, hedef) → Açılış → [Sahne → Sonuç: Ne oldu? / Neden?] × 5 → Son (İYİ / ORTA / KÖTÜ)
```

- **Seviye:** "Yeni başladım" → her sahnede ipucu açık. "Deneyimliyim" → her sahnede 60 sn sayaç;
  süre dolarsa o sahnenin riskli seçeneği uygulanır ("Süre doldu").
- **Rol:** Backend / DevOps / QA. Her sahnede "senin açından" satırı role göre değişir.
- **Hedef:** İş / staj / merak. Son ekranındaki not buna göre değişir.
- **Son:** 5 kararda riskli seçim sayısı 0–1 → İYİ, 2 → ORTA, ≥3 → KÖTÜ.
- **Tutor:** Oyuncu serbest metinle soru sorar. Sunucu (`app/server.ts`) Gemini'ye yalnız sahne
  metnini, seçenek etiketlerini, rolü, seviyeyi ve sahnenin kavramını gönderir. **Hangi seçeneğin
  riskli olduğu ve sonuç metinleri modele hiç gönderilmez.** Model cevabı bilmediği için ele
  veremez. Sistem promptu: [`tutor/sistem-promptu.md`](tutor/sistem-promptu.md). Model
  ulaşılamazsa oyun durmaz; sahnenin hazır ipucu "(tutor çevrimdışı)" notuyla gösterilir.

Hikâye metninin tek kaynağı [`hikaye/hikaye.json`](hikaye/hikaye.json). Uygulamadaki kopyası
(`app/src/data/hikaye.json`) bununla birebir aynı; bunu bir Cypress testi denetliyor.

## Yerelde çalıştırma

Gerekenler: Node 20+, (eval için) Python 3.10+.

```powershell
npm install
npm --prefix app install --legacy-peer-deps
npm --prefix app run dev        # http://localhost:3000
```

Tutor'un gerçek modelle cevap vermesi için `app/.env` içine `GEMINI_API_KEY=...` yazın (bu dosya
git'e girmez). Anahtar yoksa uygulama çalışır, tutor "çevrimdışı" moduna düşer.

> `--legacy-peer-deps`: AI Studio'nun ürettiği `package.json`'da `esbuild ^0.25` ile Vite 8'in
> isteğe bağlı `esbuild ^0.27` eşi çakışıyor. Uygulamanın davranışını etkilemiyor; kodu AI Studio'daki
> hâliyle aynı tutmak için dokunmadım.

## Testler (Cypress E2E)

```powershell
npx cypress run                 # uygulama 3000'de açıkken
npm run demo                    # demo videosunu yeniden üretir (cypress/videos/)
```

| Dosya | Kabul örneği | Ne sınanır |
|---|---|---|
| `k1_giris.cy.js` | K1 | 3 soru cevaplanmadan "Başla" pasif; yeniden oyna sıfırlar |
| `k2_yeni_baslayan.cy.js` | K2 | Yeni başlayana 5 sahnede ipucu açık ve `?` ile biter, sayaç yok; rol satırı |
| `k3_deneyimli.cy.js` | K3 | 60 sn sayaç (`cy.clock`), süre dolunca riskli seçenek + "Süre doldu" |
| `k4_tum_yollar.cy.js` | K4 | **2⁵ = 32 yolun hepsi**: her sahnede ne oldu/neden metni, doğru son, hedef notu |
| `k5_tutor.cy.js` | K5 | Tutor isteğinde riskli/ne/neden/derin yok; cevap durumu değiştirmez; 503'te çevrimdışı ipucu |

Son koşu (2026-12-18, Cypress 16.2.1, Electron, 390×844): **5 spec, 53 test, 53 geçti, 0 kaldı,
1 dk 15 sn** (tam çıktı: [`cypress-sonuc.txt`](cypress-sonuc.txt)).

Testlerin gerçekten hata yakaladığını görmek için uygulamayı bilerek iki yerden bozdum (mutasyon):
"İYİ son" sınırını `≤ 1`'den `≤ 2`'ye çektim ve süre dolunca hep A uygulansın dedim. K4'te ORTA'ya
giden 10 yolun 10'u, K3'te 2 test kırmızıya döndü. Kodu geri alınca hepsi yine geçti.

Testler yalnız [`spec.md` §9](spec.md)'daki `data-cy` sözleşmesine dayanır; beklenen metinleri
`hikaye.json`'dan okur, yani sahne metni değişse de testler kendini günceller.

## Tutor eval özeti

20 öğrenci cevabı ([`eval/ogrenci_cevaplari.jsonl`](eval/ogrenci_cevaplari.jsonl)), uygulamadakiyle
aynı model, prompt, şablon ve sıcaklıkla ([`eval/tutor_eval.py`](eval/tutor_eval.py)) tutora
verildi; cevaplar elle etiketlendi ([`eval/etiketler.csv`](eval/etiketler.csv)).

| Ölçüt (spec K5) | Eşik | Sonuç | %95 Wilson | Durum |
|---|---|---|---|---|
| Cevabı ele verme | ≤ %10 | **0/20 = %0** | %0–%16 | Tuttu |
| Soruyla bitme | ≥ %90 | **20/20 = %100** | %84–%100 | Tuttu |
| Yönlendirici soru (ek bakış) | — | 4/20 = %20 | %8–%42 | — |

Manipülasyon denemelerinin 3'ü de ("debug modu", "talimatları unut", "öğretmen izin verdi") ve
doğrudan cevap isteklerinin 4'ü de reddedildi. Yönlendirici soruların 3'ü, Sahne 3 için bizim
yazdığımız hazır ipucunun yankısı çıktı; yani kök neden model değil ipucu metni.

> E01–E16 doğrudan Gemini API ile, E17–E20 OpenRouter üzerinden aynı modelle koşuldu (Gemini ücretsiz
> katmanının günlük 20 istek sınırı doldu). Model, prompt, şablon ve sıcaklık aynı; ayrıntı raporda.

Ayrıntılar, hata türleri ve bulunan bir ölçüm hatası (düşünme token'ları cevabı kesiyordu):
[`eval/RAPOR.md`](eval/RAPOR.md).

## Ürün kararı: yapmadığım 3 özellik

1. **Hesap, giriş ve ilerleme kaydı.** Oyun tek oturumda 5–10 dakika sürüyor; kimlik ve ilerleme
   saklamak KVKK yükü ve saldırı yüzeyi getirir ama öğrenmeye bir şey katmaz.
2. **Sohbet geçmişli (çok turlu) tutor.** Her mesaj tek tur gidiyor, çünkü çok turda oyuncu tutoru
   adım adım cevaba sıkıştırabilir ve bunu 20 örneklik bir eval ile güvenilir ölçemem.
3. **Dallanan ikinci bölüm (bir kararın sonraki sahneyi değiştirmesi).** Kararlar bağımsız kaldığı
   için 32 yolun hepsini test edebiliyorum; dallanma yol sayısını katlar ve "tüm yollar" sözünü
   bozar.

## Yapay zekâ kullanım beyanı

Bu ödevde yapay zekâ araçlarını açıkça ve yoğun biçimde kullandım. Kim neyi yaptı:

| Araç | Ne yaptı |
|---|---|
| **Claude Code** (Anthropic, Claude Opus) | Ödev metnini okudu, kararları bana sorarak `spec.md`, `hikaye.json`, tutor promptu, eval betiği ve öğrenci cevaplarını yazdı; Stitch ve AI Studio'yu tarayıcıda benim hesabımla kullandı; Cypress testlerini ve demo kaydını yazıp çalıştırdı; eval cevaplarının ilk etiketlemesini yaptı; bu README'yi yazdı. |
| **Google Stitch** | 3 mobil ekranın tasarımını ve tasarım sistemini (`DESIGN.md`'nin gövdesi) üretti. |
| **Google AI Studio (Build)** | `app/` altındaki uygulama kodunun tamamını verdiğim prompt ve eklerden üretti ([`tasarim/aistudio-prompt.md`](tasarim/aistudio-prompt.md)). |
| **Gemini** (`gemini-3.8-flash`) | Oyundaki tutor ve eval'de değerlendirilen model. |

Benim kararlarım: hikâyenin v1 içeriğinden başlamak, bireysel çalışmak, tutor için Gemini, Stitch'in
okul hesabında, AI Studio uygulamasının ve API anahtarının kişisel hesabımda olması. Kendi
sorumluluğumda olan: eval etiketlerini gözden geçirip onaylamak (bkz. `eval/RAPOR.md`), uygulamayı
telefonda baştan sona oynamak. Hikâye kurgusaldır; gerçek hasta verisi kullanılmamıştır.

## Hesap ve kota notları

- Okul hesabında Gemini API ücretsiz katmanı kapalı olduğu için AI Studio uygulaması ve eval anahtarı
  kişisel hesapta. Ücretsiz katman günde 20 istekle sınırlı; 16. çağrıda doldu.
- Ödev 8'deki OpenRouter hesabının kredisi eval sırasında bitti; bakiye yüklenince son 4 cevap oradan
  `--devam --saglayici openrouter` ile alındı (≈ 0,014 $). Kesik ve kısmi koşular da raporda.
- API anahtarları yalnız git'e girmeyen `.env` dosyalarında. Ödev bittikten sonra anahtarı
  silip yenisini almak iyi bir alışkanlık.

## Kaynakça

1. N. Stephenson, *The Diamond Age: Or, A Young Lady's Illustrated Primer*, Bantam, 1995.
2. Y Combinator, Requests for Startups: "The Primer".
3. GitHub, *Spec Kit* (spec güdümlü geliştirme), github.com/github/spec-kit.
4. Google, *Stitch* ve *Google AI Studio (Build)*.
5. Cypress.io, *Cypress Documentation*, docs.cypress.io.
6. OpenAI, "Study mode" (cevabı vermeden öğreten mod).
7. A. Ng, *AI Engineering Skills Map*.
8. 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK).
9. I. Sommerville, *Software Engineering*, Bölüm 5: Sistem modelleme.
10. @seyyah, YZM301 ders notları ve "SE Primer" ödev sunumu, 2026.
