// Testlerin ortak verisi ve kuralları. Tek doğruluk kaynağı: hikaye/hikaye.json.
import hikaye from "../../hikaye/hikaye.json";

export { hikaye };

// Riskli / güvenli seçeneğin anahtarı (A/B).
export const riskliAnahtar = (sahne) => (sahne.secenekler.A.riskli ? "A" : "B");
export const guvenliAnahtar = (sahne) => (sahne.secenekler.A.riskli ? "B" : "A");

// spec.md §4 / K4: riskli sayısı → son.
export const beklenenSon = (riskliSayisi) =>
  riskliSayisi >= 3 ? "kotu" : riskliSayisi === 2 ? "orta" : "iyi";
