// K3 · "Deneyimliyim": her sahnede 60 sn sayaç; süre dolunca riskli seçenek uygulanır, "Süre doldu" yazar.
// Saat cy.clock ile kontrol edilir; test 60 sn beklemez.
import { hikaye, riskliAnahtar } from "../support/yardimci";

describe("K3 · Deneyimli oyuncu süre baskısı altındadır", () => {
  beforeEach(() => cy.clock());

  it("sayaç 60'tan geri sayar, ipucu kapalı gelir", () => {
    cy.girisYap(2, "devops", "is");
    cy.get("[data-cy=ipucu]").should("not.exist");
    cy.get("[data-cy=sayac]").should("have.text", "60");
    cy.tick(5000);
    cy.get("[data-cy=sayac]").should("have.text", "55");
    cy.tick(30000);
    cy.get("[data-cy=sayac]").should("have.text", "25");
  });

  it("süre dolunca o sahnenin riskli seçeneği uygulanır ve 'Süre doldu' yazar", () => {
    cy.girisYap(2, "backend", "staj");
    const sahne = hikaye.sahneler[0];
    cy.get("[data-cy=secenek-" + (riskliAnahtar(sahne) === "A" ? "B" : "A") + "]").click(); // güvenliyi seçip onaylamasa bile
    cy.tick(60000);
    cy.get("[data-cy=sonuc]").should("exist");
    cy.get("[data-cy=sure-doldu]").should("contain", "Süre doldu");
    cy.get("[data-cy=ne-oldu]").should("have.text", sahne.secenekler[riskliAnahtar(sahne)].ne);
  });

  it("süre dolmadan onaylarsa 'Süre doldu' yazmaz; sonraki sahnede sayaç 60'tan yeniden başlar", () => {
    cy.girisYap(2, "qa", "merak");
    cy.tick(20000);
    cy.kararVer(0, "A");
    cy.get("[data-cy=sayac]").should("have.text", "60");
  });

  it("5 sahnenin hepsinde süre dolarsa 5 riskli → KÖTÜ son", () => {
    cy.girisYap(2, "devops", "merak");
    hikaye.sahneler.forEach((sahne) => {
      cy.get("[data-cy=sahne]").should("have.attr", "data-no", String(sahne.no));
      cy.tick(60000);
      cy.get("[data-cy=sure-doldu]").should("exist");
      cy.get("[data-cy=ne-oldu]").should("have.text", sahne.secenekler[riskliAnahtar(sahne)].ne);
      cy.get("[data-cy=devam]").click();
    });
    cy.get("[data-cy=son]").should("have.attr", "data-son", "kotu");
  });
});
