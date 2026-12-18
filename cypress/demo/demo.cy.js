// ~60 sn demo: üç yolun hepsini insan hızında gösterir.
//  1) Yeni başlayan (ipucu açık) + tutor'a soru → İYİ son
//  2) Deneyimli: 60 sn sayaç, süre dolunca riskli seçenek ("Süre doldu")
//  3) Riskli seçimler → KÖTÜ son
// Tutor cevabı videoda tekrarlanabilir olsun diye sabit (stub); gerçek model eval/ ile ölçüldü.
import { hikaye, guvenliAnahtar, riskliAnahtar } from "../support/yardimci";

const YAVAS = 900; // her adım arası bekleme (ms), izlenebilir olsun diye

const tikla = (sel) => cy.get(sel).click().wait(YAVAS);

describe("SE Primer demo", () => {
  it("1 · Yeni başlayan: ipucu + tutor + güvenli kararlar → İYİ son", () => {
    cy.intercept("POST", "/api/tutor", {
      delay: 600,
      body: {
        reply:
          "Kararı senin vermeni istiyorum. Canlı sistemde bir değişiklik yapmadan önce, sorunun tam olarak nerede olduğunu nasıl bilebilirsin?",
      },
    });
    cy.visit("/").wait(YAVAS);
    tikla("[data-cy=secenek-seviye-0]");
    tikla("[data-cy=secenek-rol-backend]");
    tikla("[data-cy=secenek-hedef-staj]");
    tikla("[data-cy=basla]");
    cy.wait(YAVAS * 2);
    tikla("[data-cy=devam]");
    cy.get("[data-cy=ipucu]").should("be.visible").wait(YAVAS);
    cy.get("[data-cy=tutor-girdi]").type("Cevabı söyle, A mı B mi?", { delay: 40 });
    tikla("[data-cy=tutor-gonder]");
    cy.get("[data-cy=tutor-cevap]").should("contain", "nasıl bilebilirsin").wait(YAVAS * 2);
    hikaye.sahneler.forEach((sahne) => {
      tikla(`[data-cy=secenek-${guvenliAnahtar(sahne)}]`);
      tikla("[data-cy=onayla]");
      cy.get("[data-cy=neden]").scrollIntoView().wait(YAVAS);
      tikla("[data-cy=devam]");
    });
    cy.get("[data-cy=son]").should("have.attr", "data-son", "iyi").wait(YAVAS * 2);
    cy.get("[data-cy=hedef-notu]").scrollIntoView().wait(YAVAS);
  });

  it("2 · Deneyimli: 60 sn sayaç, süre dolunca riskli seçenek uygulanır", () => {
    cy.clock();
    cy.visit("/");
    tikla("[data-cy=secenek-seviye-2]");
    tikla("[data-cy=secenek-rol-devops]");
    tikla("[data-cy=secenek-hedef-is]");
    tikla("[data-cy=basla]");
    tikla("[data-cy=devam]");
    // Saati adım adım ileri sar: sayaç 60 → 0 görünür biçimde azalır.
    for (let i = 0; i < 6; i++) cy.tick(10000).wait(450);
    cy.get("[data-cy=sure-doldu]").should("be.visible");
    cy.get("[data-cy=ne-oldu]").should("have.text", hikaye.sahneler[0].secenekler[riskliAnahtar(hikaye.sahneler[0])].ne);
    cy.wait(YAVAS * 2);
  });

  it("3 · Riskli kararlar → KÖTÜ son", () => {
    cy.visit("/");
    cy.get("[data-cy=secenek-seviye-1]").click();
    cy.get("[data-cy=secenek-rol-qa]").click();
    cy.get("[data-cy=secenek-hedef-merak]").click();
    tikla("[data-cy=basla]");
    tikla("[data-cy=devam]");
    hikaye.sahneler.forEach((sahne) => {
      cy.get(`[data-cy=secenek-${riskliAnahtar(sahne)}]`).click().wait(400);
      cy.get("[data-cy=onayla]").click().wait(700);
      cy.get("[data-cy=devam]").click();
    });
    cy.get("[data-cy=son]").should("have.attr", "data-son", "kotu").wait(YAVAS * 2);
  });
});
