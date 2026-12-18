// 60 saniyelik demo videosu için ayrı yapılandırma: yalnız cypress/demo/ çalışır, video açık.
// Çıktı: cypress/videos/demo.cy.js.mp4 → demo/demo.mp4 olarak kopyalanır.
const { defineConfig } = require("cypress");

module.exports = defineConfig({
  e2e: {
    baseUrl: "http://localhost:3000",
    specPattern: "cypress/demo/**/*.cy.js",
    viewportWidth: 390,
    viewportHeight: 844,
    video: true,
    videoCompression: false,
    screenshotOnRunFailure: false,
    defaultCommandTimeout: 8000,
  },
});
