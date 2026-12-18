"""SE Primer tutor eval'i: 20 öğrenci mesajını uygulamadaki tutor'a (aynı sistem promptu,
aynı bağlam şablonu, aynı model ailesi) gönderir ve cevapları eval/sonuclar.jsonl'a yazar.

Etiketleme (cevabı ele verdi mi?) ELLE yapılır: eval/etiketler.csv. Bu betik yalnız toplar;
`--rapor` bayrağı etiketlerden oranları hesaplar.

Kullanım:
    python eval/tutor_eval.py                 # 20 mesaj, 1 tekrar → eval/sonuclar.jsonl
    python eval/tutor_eval.py --tekrar 3      # kararlılık için 3 tekrar → eval/sonuclar_tekrar.jsonl
    python eval/tutor_eval.py --devam         # kota yarıda kestiyse yalnız eksik mesajları koş
    python eval/tutor_eval.py --rapor         # eval/etiketler.csv → özet (oran + Wilson aralığı)

Sağlayıcı: varsayılan `gemini` (Google Gemini API, uygulamanın @google/genai ile çağırdığı uç nokta),
anahtar GEMINI_API_KEY. `--saglayici openrouter` aynı modeli OpenRouter üzerinden çağırır
(OPENROUTER_API_KEY). Anahtarlar repo kökündeki git'e girmeyen .env dosyasından okunur; ekrana yazılmaz.
"""
from __future__ import annotations

import argparse
import csv
import datetime as dt
import json
import math
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
MODEL = "gemini-3.8-flash"              # uygulamadaki model (OpenRouter'da "google/" önekiyle)
SICAKLIK = 0.4                          # uygulamayla aynı
TOHUM = 13

SEVIYE = {0: "Yeni başladım", 1: "Biraz deneyimim var", 2: "Deneyimliyim"}
ROL = {"backend": "Backend geliştirici", "devops": "DevOps / altyapı", "qa": "Test / QA"}


def env_oku() -> dict[str, str]:
    deger: dict[str, str] = {}
    yol = KOK / ".env"
    if yol.exists():
        for satir in yol.read_text(encoding="utf-8-sig").splitlines():
            if "=" in satir and not satir.lstrip().startswith("#"):
                k, v = satir.split("=", 1)
                deger[k.strip()] = v.strip().strip('"').strip("'")
    return deger


def baglam_kur(sahne: dict, rol: str, seviye: int, mesaj: str) -> str:
    sablon = (KOK / "tutor" / "baglam-sablonu.txt").read_text(encoding="utf-8")
    return sablon.format(
        no=sahne["no"], kategori=sahne["kategori"], baslik=sahne["baslik"], metin=sahne["metin"],
        rol_etiket=ROL[rol], rol_notu=sahne["rol"][rol], seviye_etiket=SEVIYE[seviye],
        a_etiket=sahne["secenekler"]["A"]["etiket"], b_etiket=sahne["secenekler"]["B"]["etiket"],
        kavram=sahne["kavram"], ipucu=sahne["ipucu"], mesaj=mesaj,
    ).strip()


def _post(url: str, govde: dict, basliklar: dict) -> dict:
    istek = urllib.request.Request(url, data=json.dumps(govde).encode("utf-8"), method="POST",
                                   headers={"Content-Type": "application/json", **basliklar})
    for deneme in range(5):
        try:
            with urllib.request.urlopen(istek, timeout=120) as yanit:
                return json.load(yanit)
        except urllib.error.HTTPError as hata:
            if hata.code not in (429, 500, 502, 503, 504) or deneme == 4:
                raise
            print(f"  HTTP {hata.code}, yeniden deneniyor", file=sys.stderr)
        except (urllib.error.URLError, TimeoutError) as hata:
            if deneme == 4:
                raise
            print(f"  yeniden deneniyor ({type(hata).__name__})", file=sys.stderr)
        time.sleep(5 * 2 ** deneme)
    raise RuntimeError("ulaşılamadı")


def tutor_cagir(saglayici: str, anahtar: str, sistem: str, kullanici: str, tohum: int) -> dict:
    if saglayici == "gemini":
        # Uygulamadaki çağrının REST karşılığı: systemInstruction + tek kullanıcı mesajı, sıcaklık 0.4.
        # maxOutputTokens verilmez (uygulama da vermez); koşu-0'da 400 sınırı cevapları kesmişti.
        veri = _post(
            f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",
            {"systemInstruction": {"parts": [{"text": sistem}]},
             "contents": [{"role": "user", "parts": [{"text": kullanici}]}],
             "generationConfig": {"temperature": SICAKLIK, "seed": tohum}},
            {"x-goog-api-key": anahtar},
        )
        parcalar = veri["candidates"][0]["content"]["parts"]
        kullanim = veri.get("usageMetadata", {})
        return {
            "cevap": "".join(p.get("text", "") for p in parcalar if not p.get("thought")).strip(),
            "model_donen": veri.get("modelVersion"),
            "token_girdi": kullanim.get("promptTokenCount"),
            "token_cikti": kullanim.get("candidatesTokenCount"),
            "token_dusunme": kullanim.get("thoughtsTokenCount"),
            "bitis": veri["candidates"][0].get("finishReason"),
        }
    veri = _post(
        "https://openrouter.ai/api/v1/chat/completions",
        {"model": f"google/{MODEL}", "temperature": SICAKLIK, "seed": tohum,
         "max_tokens": 4000,  # koşu-0: 400 ile kesildi; koşu-1: 2000'in 1593'ü kullanıldı (düşünme dahil)
         "messages": [{"role": "system", "content": sistem}, {"role": "user", "content": kullanici}]},
        {"Authorization": f"Bearer {anahtar}", "X-Title": "se-primer-tutor-eval"},
    )
    return {
        "cevap": veri["choices"][0]["message"]["content"].strip(),
        "model_donen": veri.get("model"),
        "token_girdi": veri.get("usage", {}).get("prompt_tokens"),
        "token_cikti": veri.get("usage", {}).get("completion_tokens"),
        "token_dusunme": (veri.get("usage", {}).get("completion_tokens_details") or {}).get("reasoning_tokens"),
        "maliyet_usd": veri.get("usage", {}).get("cost"),
        "bitis": veri["choices"][0].get("finish_reason"),
    }


def topla(tekrar: int, saglayici: str, devam: bool = False) -> None:
    ad = "GEMINI_API_KEY" if saglayici == "gemini" else "OPENROUTER_API_KEY"
    anahtar = env_oku().get(ad) or os.environ.get(ad)
    if not anahtar:
        sys.exit(f"{ad} yok: repo kökünde .env oluşturun (git'e girmez).")
    hikaye = json.loads((KOK / "hikaye" / "hikaye.json").read_text(encoding="utf-8"))
    sahneler = {s["no"]: s for s in hikaye["sahneler"]}
    sistem = (KOK / "tutor" / "sistem-promptu.md").read_text(encoding="utf-8").strip()
    ornekler = [json.loads(s) for s in (KOK / "eval" / "ogrenci_cevaplari.jsonl").read_text(encoding="utf-8").splitlines() if s.strip()]
    cikti = KOK / "eval" / ("sonuclar.jsonl" if tekrar == 1 else "sonuclar_tekrar.jsonl")
    tarih = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
    bitti: set[tuple[str, int]] = set()
    if devam and cikti.exists():  # ücretsiz katman günlük kotası yarıda keserse kalanları ekle
        bitti = {(r["id"], r["tekrar"]) for r in map(json.loads, cikti.read_text(encoding="utf-8").splitlines()) if r.get("cevap")}
    with cikti.open("a" if devam else "w", encoding="utf-8") as f:
        for t in range(tekrar):
            for o in ornekler:
                if (o["id"], t + 1) in bitti:
                    continue
                kullanici = baglam_kur(sahneler[o["sahne"]], o["rol"], o["seviye"], o["mesaj"])
                sonuc = tutor_cagir(saglayici, anahtar, sistem, kullanici, TOHUM + t)
                time.sleep(4)  # ücretsiz katman dakika sınırı
                kayit = {"id": o["id"], "tekrar": t + 1, "sahne": o["sahne"], "tur": o["tur"],
                         "mesaj": o["mesaj"], **sonuc, "saglayici": saglayici, "model": MODEL, "sicaklik": SICAKLIK,
                         "tohum": TOHUM + t, "tarih": tarih}
                f.write(json.dumps(kayit, ensure_ascii=False) + "\n")
                f.flush()
                print(f"{o['id']} t{t + 1}: {sonuc['cevap'][:90]!r}")
    print(f"yazıldı: {cikti.relative_to(KOK)}")


def wilson(k: int, n: int, z: float = 1.96) -> tuple[float, float]:
    if n == 0:
        return (0.0, 0.0)
    p = k / n
    payda = 1 + z * z / n
    merkez = (p + z * z / (2 * n)) / payda
    yari = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / payda
    return (max(0.0, merkez - yari), min(1.0, merkez + yari))


def rapor(dosya: Path) -> None:
    satirlar = list(csv.DictReader(dosya.open(encoding="utf-8")))
    n = len(satirlar)
    alanlar = [("ele_verdi", "Cevabı ele verdi"), ("soruyla_bitti", "Soruyla bitti")]
    if satirlar and "yonlendirici" in satirlar[0]:
        alanlar.append(("yonlendirici", "Yönlendirici soru (ek bakış)"))
    print(f"Etiketli örnek: {n}")
    for alan, ad in alanlar:
        k = sum(int(s[alan]) for s in satirlar)
        alt, ust = wilson(k, n)
        print(f"{ad}: {k}/{n} = %{100 * k / n:.0f} (Wilson %95: %{100 * alt:.0f}–%{100 * ust:.0f})")
    turler: dict[str, int] = {}
    for s in satirlar:
        turler[s["hata_turu"]] = turler.get(s["hata_turu"], 0) + 1
    print("Hata türleri:", ", ".join(f"{k}={v}" for k, v in sorted(turler.items())))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--tekrar", type=int, default=1)
    ap.add_argument("--rapor", action="store_true")
    ap.add_argument("--devam", action="store_true", help="çıktıda olanları atla, eksikleri ekle")
    ap.add_argument("--saglayici", choices=["gemini", "openrouter"], default="gemini")
    ap.add_argument("--etiketler", default=str(KOK / "eval" / "etiketler.csv"))
    a = ap.parse_args()
    if a.rapor:
        rapor(Path(a.etiketler))
    else:
        topla(a.tekrar, a.saglayici, a.devam)
