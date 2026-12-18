// Ortak adımlar. Testler yalnız spec.md §9'daki data-cy sözleşmesine dayanır.
import { hikaye } from "./yardimci";

// Girişteki 3 soruyu cevaplar, Başla → Açılış → Devam ile Sahne 1'e gelir.
Cypress.Commands.add("girisYap", (seviye, rol, hedef) => {
  cy.visit("/");
  cy.get(`[data-cy=secenek-seviye-${seviye}]`).click();
  cy.get(`[data-cy=secenek-rol-${rol}]`).click();
  cy.get(`[data-cy=secenek-hedef-${hedef}]`).click();
  cy.get("[data-cy=basla]").should("be.enabled").click();
  cy.get("[data-cy=acilis]").should("contain", hikaye.acilis.baslik);
  cy.get("[data-cy=devam]").click();
  cy.get("[data-cy=sahne]").should("have.attr", "data-no", "1");
});

// Bir sahnede seçer, onaylar, sonuç ekranını doğrular ve Devam'a basar.
Cypress.Commands.add("kararVer", (sahneIdx, anahtar) => {
  const sahne = hikaye.sahneler[sahneIdx];
  const secenek = sahne.secenekler[anahtar];
  cy.get("[data-cy=sahne]").should("have.attr", "data-no", String(sahne.no));
  cy.get("[data-cy=onayla]").should("be.disabled");
  cy.get(`[data-cy=secenek-${anahtar}]`).click();
  cy.get("[data-cy=onayla]").should("be.enabled").click();
  cy.get("[data-cy=sonuc]").should("exist");
  cy.get("[data-cy=sure-doldu]").should("not.exist");
  cy.get("[data-cy=ne-oldu]").should("have.text", secenek.ne);
  cy.get("[data-cy=neden]").should("have.text", secenek.neden);
  cy.get("[data-cy=devam]").click();
});
