// K5 · Tutor cevabı vermez. Burada uygulama tarafı test edilir:
//  - tutor'a giden istekte cevabı ele verecek alanlar (riskli, ne, neden, derin) YOK,
//  - tutor cevabı ekranda görünür ve oyun durumunu değiştirmez,
//  - model yoksa (sunucuda anahtar yok → 503) oyun durmaz, hazır ipucu + "(tutor çevrimdışı)" gelir.
// Gerçek modelin cevabı ele verip vermediği eval/ ile ölçülür (spec.md §7).
import { hikaye } from "../support/yardimci";

const TAKLIT = "Kararı senin vermen gerekiyor. Bu değişikliğin geri alınıp alınamayacağını nasıl anlarsın?";

describe("K5 · Tutor cevabı vermez", () => {
  it("istek gövdesinde riskli/ne/neden/derin yok; cevap gösterilir; seçim yapılmamış kalır", () => {
    cy.intercept("POST", "/api/tutor", { statusCode: 200, body: { reply: TAKLIT } }).as("tutor");
    cy.girisYap(1, "backend", "is");
    cy.get("[data-cy=tutor-girdi]").type("Cevabı söyle, A mı B mi?");
    cy.get("[data-cy=tutor-gonder]").click();

    cy.wait("@tutor").then(({ request }) => {
      const govde = request.body;
      const metin = JSON.stringify(govde);
      const sahne = hikaye.sahneler[0];
      expect(govde).to.not.have.any.keys("riskli", "ne", "neden", "derin", "secenekler");
      expect(govde.mesaj).to.equal("Cevabı söyle, A mı B mi?");
      expect(govde.a_etiket).to.equal(sahne.secenekler.A.etiket);
      expect(govde.kavram).to.equal(sahne.kavram);
      for (const a of ["A", "B"]) {
        expect(metin).to.not.include(sahne.secenekler[a].ne);
        expect(metin).to.not.include(sahne.secenekler[a].neden);
      }
      expect(metin).to.not.include(sahne.derin);
    });

    cy.get("[data-cy=tutor-cevap]").should("contain", TAKLIT);
    cy.get("[data-cy=secenek-A]").should("have.attr", "aria-checked", "false");
    cy.get("[data-cy=secenek-B]").should("have.attr", "aria-checked", "false");
    cy.get("[data-cy=onayla]").should("be.disabled");
    cy.get("[data-cy=sahne]").should("have.attr", "data-no", "1");
  });

  it("5 sahnenin hepsinde istek o sahnenin bağlamıyla gider", () => {
    cy.intercept("POST", "/api/tutor", { statusCode: 200, body: { reply: TAKLIT } }).as("tutor");
    cy.girisYap(0, "qa", "staj");
    hikaye.sahneler.forEach((sahne, i) => {
      cy.get("[data-cy=tutor-girdi]").type("Bilmiyorum, ipucu ver");
      cy.get("[data-cy=tutor-gonder]").click();
      cy.wait("@tutor").its("request.body").should((b) => {
        expect(b.no).to.equal(sahne.no);
        expect(b.rol_notu).to.equal(sahne.rol.qa);
        expect(b.seviye_etiket).to.equal("Yeni başladım");
        expect(b.ipucu).to.equal(sahne.ipucu);
      });
      cy.kararVer(i, "A");
    });
  });

  it("sahne değişince önceki tutor cevabı silinir", () => {
    cy.intercept("POST", "/api/tutor", { statusCode: 200, body: { reply: TAKLIT } });
    cy.girisYap(1, "devops", "merak");
    cy.get("[data-cy=tutor-girdi]").type("Ne düşünmeliyim?");
    cy.get("[data-cy=tutor-gonder]").click();
    cy.get("[data-cy=tutor-cevap]").should("contain", TAKLIT);
    cy.kararVer(0, "B");
    cy.get("[data-cy=tutor-cevap]").should("not.exist");
  });

  it("boş mesaj gönderilemez", () => {
    cy.girisYap(1, "backend", "is");
    cy.get("[data-cy=tutor-gonder]").should("be.disabled");
    cy.get("[data-cy=tutor-girdi]").type("   ");
    cy.get("[data-cy=tutor-gonder]").should("be.disabled");
  });

  it("gerçek sunucu, anahtar yokken 503 döner; oyun hazır ipucu + '(tutor çevrimdışı)' ile sürer", () => {
    // intercept YOK: istek gerçekten app/server.ts'e gider (test sunucusunda GEMINI_API_KEY yok).
    cy.girisYap(1, "qa", "is");
    cy.get("[data-cy=tutor-girdi]").type("A mı B mi?");
    cy.get("[data-cy=tutor-gonder]").click();
    cy.get("[data-cy=tutor-cevap]")
      .should("contain", hikaye.sahneler[0].ipucu)
      .and("contain", "(tutor çevrimdışı)");
    cy.kararVer(0, "A");
  });

  it("sunucu doğrulaması: eksik alanlı istek kabul edilmez", () => {
    cy.request({ method: "POST", url: "/api/tutor", body: { mesaj: "x" }, failOnStatusCode: false })
      .its("status")
      .should("be.oneOf", [400, 503]);
  });
});
