// K4 · Her onaydan sonra "Ne oldu?" + "Neden?"; son, riskli sayısından: 0–1 İYİ, 2 ORTA, ≥3 KÖTÜ.
// 2^5 = 32 yolun HEPSİ oynanır. Rol ve hedef yoldan yola döner ki her kombinasyon görülsün.
import { hikaye, beklenenSon } from "../support/yardimci";

const ROLLER = ["backend", "devops", "qa"];
const HEDEFLER = ["is", "staj", "merak"];

const yollar = [...Array(32).keys()].map((maske) =>
  hikaye.sahneler.map((_, i) => ((maske >> i) & 1 ? "B" : "A"))
);

describe("K4 · 32 yolun hepsi doğru sona gider", () => {
  yollar.forEach((yol, n) => {
    const riskli = yol.filter((a, i) => hikaye.sahneler[i].secenekler[a].riskli).length;
    const son = beklenenSon(riskli);
    const rol = ROLLER[n % 3];
    const hedef = HEDEFLER[Math.floor(n / 3) % 3];

    it(`yol ${String(n + 1).padStart(2, "0")}: ${yol.join("")} → ${riskli} riskli → ${son.toUpperCase()}`, () => {
      cy.girisYap(1, rol, hedef);
      yol.forEach((anahtar, i) => {
        cy.get("[data-cy=rol-notu]").should("have.text", hikaye.sahneler[i].rol[rol]);
        cy.kararVer(i, anahtar);
      });
      cy.get("[data-cy=son]")
        .should("have.attr", "data-son", son)
        .and("contain", hikaye.sonlar[son].baslik);
      cy.get("[data-cy=hedef-notu]").should("contain", hikaye.hedefNotu[hedef]);
    });
  });

  it("uygulamanın içindeki hikaye.json, testlerin kaynağıyla birebir aynı", () => {
    cy.readFile("app/src/data/hikaye.json").should("deep.equal", hikaye);
  });

  it("kapsam kontrolü: 32 yolda 3 sonun hepsi en az bir kez görülür", () => {
    const sonlar = new Set(
      yollar.map((yol) =>
        beklenenSon(yol.filter((a, i) => hikaye.sahneler[i].secenekler[a].riskli).length)
      )
    );
    expect([...sonlar].sort()).to.deep.equal(["iyi", "kotu", "orta"]);
  });
});
