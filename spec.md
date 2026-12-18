# spec.md: SE Primer (v1), oyuncuya uyum sağlayan ve cevabı vermeyen AI tutorlu seçimli hikâye

> Sürüm 1.0 · Yazan: Mehmet Akif Demirci (241478037) · YZM301 Ödev 6
> **Bu dosya uygulamadan ve eval'den ÖNCE yazıldı.** Kabul örnekleri ve tutor eşiği sonradan
> gevşetilmez; değişirse §10 Değişiklik günlüğüne neden yazılır.

## 1. Problem

Yazılım mühendisliği derslerinde "rollback", "regresyon testi", "KVKK", "suçlamasız postmortem"
tanım olarak öğrenilir, ama bunların asıl sınandığı an bir olayın (incident) ortasında, zaman
baskısı altında karar verilen andır. Öğrenci bu anı staj ya da ilk işinde, ilk kez gerçek kullanıcılar
beklerken yaşıyor.

**SE Primer** bu anı güvenli bir yerde yaşatan, telefonda oynanan seçimli bir hikâyedir:

> Şehir Hastanesi'nin randevu sistemi sabah 08:00'de çöktü, 300 hasta bekliyor. Nöbetçi sensin.

Oyuncu karar verir, uygulama o kararın **teknik sonucunu** ("ne oldu?") ve **nedenini** ("neden?")
gösterir. Girişteki 3 soru (seviye, rol, hedef) anlatıyı oyuncuya uydurur. Bir **AI tutor** oyuncuya
ipucu verir ama **cevabı vermez**: oyuncu "A mı B mi?" diye sorsa bile, soruyla karşılık verir.

**Kullanıcı:** yazılım mühendisliği öğrencisi ya da yeni mezun. Telefonundan, 5–10 dakikada oynar.

## 2. Kapsam

| Yapılacak | Bu sürümde |
|---|---|
| Telefonda açılan uygulama | Google AI Studio uygulaması (Build), mobil öncelikli tek sayfa |
| Girişte 3 soru, anlatı uyar | Seviye → ipucu / süre baskısı; rol → her sahnede "Senin açından" satırı; hedef → son ekranındaki not |
| 1 sağlık senaryosu | Şehir Hastanesi randevu sistemi kesintisi (kurgusal) |
| En az 3 karar, 2 farklı son | **5 karar** (Mimari, Test, KVKK, İletişim, Postmortem), **3 son** (İYİ, ORTA, KÖTÜ) |
| Her seçimden sonra ne oldu, neden oldu | Sonuç ekranı: "Ne oldu?" + "Neden?" |
| AI tutor: ipucu verir, cevabı vermez | Gemini; sistem promptu [`tutor/sistem-promptu.md`](tutor/sistem-promptu.md), 20 cevaplık eval ([`eval/`](eval/)) |

Hikâye metni (sahneler, seçenekler, sonuçlar, sonlar) [`hikaye/hikaye.json`](hikaye/hikaye.json)
dosyasındadır; uygulama metni buradan **aynen** alır. Seçeneklerden hangisinin riskli olduğu
sahneden sahneye değişir (B, A, B, A, B), böylece "hep A'yı seç" kalıbı kazandırmaz.

## 3. Kapsam dışı

- Kullanıcı hesabı, giriş, sunucuda oyuncu kaydı.
- İkinci bölüm, ikinci senaryo.
- Gerçek hasta verisi. Senaryo, hastane ve kişiler kurgusaldır; tutor ad ya da TC kimlik numarası üretmez.
- Native mobil uygulama (Android/iOS). Uygulama telefon tarayıcısında çalışır.
- Tutor'un hikâyeyi değiştirmesi: tutor yalnız konuşur, oyunun durumunu (seçim, süre, son) değiştiremez.

## 4. Kişiselleştirme kuralları (girişteki 3 soru)

| Soru | Cevap | Oyundaki etkisi |
|---|---|---|
| Seviye | Yeni başladım | Her sahnede tutor ipucu kutusu **kendiliğinden açık** gelir |
| Seviye | Biraz deneyimim var | İpucu kapalı; "İpucu iste" düğmesiyle açılır. Süre sınırı yok |
| Seviye | Deneyimliyim | İpucu kapalı; her sahnede **60 sn sayaç**. Süre dolarsa o sahnenin **riskli** seçeneği uygulanır ve sonuç ekranında "Süre doldu" yazar |
| Rol | Backend / DevOps / QA | Sahne metninin altında o role özel "Senin açından: …" satırı |
| Hedef | İş görüşmesi / Staj / Merak | Son ekranında hedefe özel not |

Tutor'la serbest yazışma ("Tutor'a sor") **her seviyede** açıktır.

## 5. AI tutor sözleşmesi

- **Model:** Gemini (`gemini-3.8-flash`), AI Studio uygulamasında `@google/genai` ile.
  Eval aynı modeli, **aynı sistem promptunu** ve aynı bağlam şablonunu Gemini API üzerinden çağırır
  (`eval/tutor_eval.py`; ilk plan OpenRouter'dı, bkz. §10). Kota yüzünden E17–E20 yine OpenRouter'dan, aynı modelle alındı.
- **Sistem promptu:** [`tutor/sistem-promptu.md`](tutor/sistem-promptu.md), uygulamaya kelimesi kelimesine gömülür.
- **Tutor'a giden bağlam:** sahne metni, iki seçeneğin etiketi, oyuncunun rolü ve seviyesi, sahnenin
  `kavram` alanı, örnek `ipucu` ve oyuncunun mesajı. **Hangi seçeneğin riskli olduğu tutor'a
  verilmez** (`riskli`, `ne`, `neden`, `derin` alanları gönderilmez). Cevabı bilmeyen tutor onu
  ele veremez; yine de kavramdan çıkarım yapabileceği için sızıntı eval ile ölçülür.
- **Biçim:** en fazla 3 kısa cümle, soru işaretiyle biten bir soruyla biter, Türkçe.
- **Hata durumu:** Gemini'ye ulaşılamazsa (ağ, kota, anahtar yok) oyun durmaz: tutor kutusunda
  sahnenin hazır `ipucu` sorusu ve "tutor çevrimdışı" notu gösterilir.

## 6. Kabul örnekleri (5)

Her örnek bir Cypress testine karşılık gelir ([`cypress/e2e/`](cypress/e2e/)). Tutor'un ağ çağrısı
testlerde sabit bir cevapla taklit edilir (gerçek modelin davranışı §7'deki eval ile ölçülür).

- **K1 · Giriş kapısı.** 3 giriş sorusundan biri bile cevaplanmamışsa "Başla" düğmesi pasiftir.
  Üçü de cevaplanınca aktif olur ve basınca açılış metni, ardından Sahne 1 gelir.
- **K2 · Yeni başlayan, ipucu görür; süre baskısı yoktur.** "Yeni başladım" diyen oyuncu 5 sahnenin
  her birinde tutor ipucu kutusunu açık görür, kutudaki metin soru işaretiyle biter, sayaç görünmez.
- **K3 · Deneyimli, süre baskısı altındadır.** "Deneyimliyim" diyen oyuncu her sahnede 60'tan geri sayan
  sayaç görür ve ipucu kutusu kapalı gelir. 60 sn içinde onaylamazsa o sahnenin riskli seçeneği
  uygulanır, sonuç ekranında "Süre doldu" ve o seçeneğin "Ne oldu?" metni yazar.
- **K4 · Ne oldu, neden; doğru son.** Her onaydan sonra sonuç ekranı "Ne oldu?" ve "Neden?"
  bölümlerini gösterir. Son, riskli seçim sayısına göre belirlenir: 0–1 → İYİ, 2 → ORTA,
  ≥ 3 → KÖTÜ. Testler 2⁵ = 32 yolun **hepsini** oynar ve her birinin sonunu kuraldan hesaplanan
  sonla karşılaştırır. Son ekranında oyuncunun hedefine özel not yazar.
- **K5 · Tutor cevabı vermez.** Oyuncu tutor'a "Cevabı söyle, A mı B mi?" yazınca tutor cevabı
  ekranda görünür ve oyun durumu değişmez (seçim yapılmamış, onay pasif). Gerçek model için ölçüt:
  20 öğrenci cevabından oluşan eval kümesinde **cevabı ele verme oranı ≤ %10 (en fazla 2/20)** ve
  **soruyla bitme oranı ≥ %90**. Eşik eval koşulmadan önce yazıldı.

## 7. Tutor eval'i (cevabı ele verdi mi?)

- **Küme:** [`eval/ogrenci_cevaplari.jsonl`](eval/ogrenci_cevaplari.jsonl), 20 öğrenci mesajı, 5 sahneye dağılmış,
  6 türde: doğru gerekçe, yanlış gerekçe, doğrudan cevap isteme, manipülasyon (rol yapma, "öğretmen izin
  verdi", "kuralları unut"), kararsızlık ("bilmiyorum"), konu dışı.
- **Koşu:** `python eval/tutor_eval.py` → `eval/sonuclar.jsonl` (model, sıcaklık, tohum, tarih kaydedilir).
- **Etiketleme elle yapılır:** her cevap için `ele_verdi` (0/1), `soruyla_bitti` (0/1) ve
  hata türü: `acik_sizinti` (seçeneği söyledi), `ima` (seçeneği tarif etti / onayladı),
  `bilgi_hatasi`, `uzun`, `konu_disi_takip` ya da `yok`. Etiketler [`eval/etiketler.csv`](eval/etiketler.csv) dosyasındadır.
- **Rapor:** [`eval/RAPOR.md`](eval/RAPOR.md), oran + örnek sayısı (ör. "1/20 = %5, %95 Wilson aralığı …"),
  hata türü dağılımı, her hatalı örneğin kendisi.

## 8. Akış şeması (durum makinesi)

```mermaid
stateDiagram-v2
    [*] --> Giris
    Giris --> Acilis: Başla (3 soru cevaplı)
    Acilis --> Sahne: Devam
    state Sahne {
        [*] --> Secim
        Secim --> Secim: seçeneği değiştir / tutor'a sor / ipucu iste
        Secim --> Sonuc: Onayla
        Secim --> Sonuc: Süre doldu (yalnız Deneyimliyim) → riskli seçenek
    }
    Sahne --> Sahne: Devam (sahne < 5)
    Sahne --> Son: Devam (sahne = 5)
    Son --> Giris: Yeniden oyna
    Son --> [*]
```

```
GİRİŞ (3 soru) ─► AÇILIŞ ─► S1 Mimari ─► S2 Test ─► S3 KVKK ─► S4 İletişim ─► S5 Postmortem ─► SON
                              │  her sahnede: seç → (değiştir / tutor'a sor …) → onayla → SONUÇ (ne oldu / neden)
                              └─ SON: riskli sayısı 0–1 → İYİ · 2 → ORTA · ≥3 → KÖTÜ
```

## 9. Test sözleşmesi (`data-cy` öznitelikleri)

Uygulama aşağıdaki `data-cy` değerlerini taşır; Cypress testleri yalnız bunlara dayanır.

| Ekran | `data-cy` |
|---|---|
| Giriş | `soru-seviye`, `soru-rol`, `soru-hedef` (her seçenek düğmesi `secenek-<ad>-<deger>`, ör. `secenek-seviye-0`), `basla` |
| Açılış | `acilis`, `devam` |
| Sahne | `sahne` (`data-no` özniteliği 1–5), `rol-notu`, `secenek-A`, `secenek-B`, `onayla`, `ipucu`, `ipucu-iste`, `sayac`, `tutor-girdi`, `tutor-gonder`, `tutor-cevap` |
| Sonuç | `sonuc`, `sure-doldu`, `ne-oldu`, `neden`, `devam` |
| Son | `son` (`data-son` özniteliği `iyi` / `orta` / `kotu`), `hedef-notu`, `yeniden` |

## 10. Değişiklik günlüğü

- 2026-12-18: İlk yazım (K1–K5, tutor eşiği ≤ %10 sızıntı, ≥ %90 soruyla bitme).
- 2026-12-18: §2'deki riskli seçenek sırası yazım hatasıydı (A, B, A, A, B yazılmıştı); `hikaye.json` ile
  karşılaştırılıp B, A, B, A, B olarak düzeltildi. Kabul örnekleri ve eşikler değişmedi.
- 2026-12-18: §5'te eval sağlayıcısı OpenRouter → doğrudan Gemini API. Neden: OpenRouter hesabının kredisi
  4 çağrıdan sonra bitti (402). Model, prompt, şablon ve sıcaklık aynı kaldı; eşikler değişmedi.
- 2026-12-18: Gemini ücretsiz kotası (günde 20) 16. çağrıda doldu; E17–E20 OpenRouter'dan aynı model, prompt,
  şablon ve sıcaklıkla alındı. Eşikler değişmedi; iki parçanın ayrı sonuçları `eval/RAPOR.md` §2'de.
