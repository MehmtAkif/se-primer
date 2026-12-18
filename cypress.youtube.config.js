// YouTube demosu (1920x1080): npm run demo:youtube → cypress/videos/demo.cy.js.mp4
// cypress.demo.config.js ile aynı senaryo; Chrome 1920x1080 pencerede, telefon görünümü (390x844) %100 boyutta.
const { defineConfig } = require("cypress");
const demo = require("./cypress.demo.config.js");

module.exports = defineConfig({
  ...demo,
  e2e: {
    ...demo.e2e,
    setupNodeEvents(on) {
      on("before:browser:launch", (browser, opts) => {
        if (browser.family === "chromium" && browser.name !== "electron") {
          opts.args.push("--window-size=1920,1080", "--force-device-scale-factor=1");
        }
        return opts;
      });
    },
  },
});
