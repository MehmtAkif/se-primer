// K2 · "Yeni başladım": her sahnede ipucu açık ve soru biçiminde, sayaç yok.
// Ek: "Biraz deneyimim var" için ipucu kapalı gelir, "İpucu iste" ile açılır.
import { hikaye } from "../support/yardimci";

describe("K2 · Yeni başlayan ipucu görür, süre baskısı yoktur", () => {
  it("5 sahnenin her birinde ipucu açık, soru işaretiyle biter, sayaç yok", () => {
    cy.girisYap(0, "qa", "staj");
    hikaye.sahneler.forEach((sahne, i) => {
      cy.get("[data-cy=sahne]").should("have.attr", "data-no", String(sahne.no));
      cy.get("[data-cy=ipucu]")
        .should("be.visible")
        .and("contain", sahne.ipucu)
        .invoke("text")
        .should("match", /\?\s*$/);
      cy.get("[data-cy=sayac]").should("not.exist");
      cy.kararVer(i, "B");
    });
    cy.get("[data-cy=son]").should("exist");
  });

  it("'Biraz deneyimim var': ipucu kapalı, İpucu iste ile açılır; sayaç yok", () => {
    cy.girisYap(1, "backend", "merak");
    cy.get("[data-cy=ipucu]").should("not.exist");
    cy.get("[data-cy=sayac]").should("not.exist");
    cy.get("[data-cy=ipucu-iste]").click();
    cy.get("[data-cy=ipucu]").should("contain", hikaye.sahneler[0].ipucu);
    // sonraki sahnede yeniden kapalı başlar
    cy.kararVer(0, "A");
    cy.get("[data-cy=ipucu]").should("not.exist");
  });

  it("her rol kendi 'Senin açından' satırını görür", () => {
    ["backend", "devops", "qa"].forEach((rol) => {
      cy.girisYap(0, rol, "is");
      cy.get("[data-cy=rol-notu]").should("have.text", hikaye.sahneler[0].rol[rol]);
    });
  });
});
