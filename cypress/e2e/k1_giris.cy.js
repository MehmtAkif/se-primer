// K1 · Giriş kapısı: 3 soru cevaplanmadan "Başla" pasif.
import { hikaye } from "../support/yardimci";

describe("K1 · Giriş kapısı", () => {
  beforeEach(() => cy.visit("/"));

  it("3 soru ve her birinde 3 seçenek hikaye.json'daki metinle gösterilir", () => {
    hikaye.girisSorulari.forEach((soru) => {
      cy.get(`[data-cy=soru-${soru.ad}]`).should("contain", soru.soru);
      soru.secenekler.forEach((s) =>
        cy.get(`[data-cy=secenek-${soru.ad}-${s.deger}]`).should("have.text", s.etiket)
      );
    });
  });

  it("hiç cevap yokken, 1 ve 2 cevapta Başla pasif; 3 cevapta aktif", () => {
    cy.get("[data-cy=basla]").should("be.disabled");
    cy.get("[data-cy=secenek-seviye-1]").click();
    cy.get("[data-cy=basla]").should("be.disabled");
    cy.get("[data-cy=secenek-rol-qa]").click();
    cy.get("[data-cy=basla]").should("be.disabled");
    cy.get("[data-cy=secenek-hedef-merak]").click();
    cy.get("[data-cy=basla]").should("be.enabled");
  });

  it("sırası fark etmez: hedef ve seviye seçilip rol eksikken de pasif", () => {
    cy.get("[data-cy=secenek-hedef-is]").click();
    cy.get("[data-cy=secenek-seviye-2]").click();
    cy.get("[data-cy=basla]").should("be.disabled");
  });

  it("pasif Başla'ya zorla basmak ekranı değiştirmez", () => {
    cy.get("[data-cy=secenek-seviye-0]").click();
    cy.get("[data-cy=basla]").click({ force: true });
    cy.get("[data-cy=acilis]").should("not.exist");
    cy.get("[data-cy=soru-seviye]").should("exist");
  });

  it("3 cevapla Başla → açılış metni → Devam → Sahne 1", () => {
    cy.girisYap(1, "backend", "staj");
    cy.get("[data-cy=sahne]").should("contain", hikaye.sahneler[0].baslik);
  });

  it("Yeniden oyna girişe döner ve seçimleri sıfırlar", () => {
    cy.girisYap(1, "devops", "is");
    hikaye.sahneler.forEach((_, i) => cy.kararVer(i, "A"));
    cy.get("[data-cy=yeniden]").click();
    cy.get("[data-cy=basla]").should("be.disabled");
    cy.get("[data-cy=secenek-seviye-1]").should("have.attr", "aria-pressed", "false");
  });
});
