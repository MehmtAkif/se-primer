# AI Studio (Build) prompt'u (2026-12-18)

AI Studio Build'e (kişisel hesap, çünkü okul hesabında Gemini API ücretsiz katmanı kapalı) iki tür ek verildi:
[`aistudio-ekler.md`](aistudio-ekler.md) (tek dosyada `spec.md`, `hikaye/hikaye.json`, `tutor/sistem-promptu.md`,
`tutor/baglam-sablonu.txt`, `DESIGN.md`) ve Stitch'in 3 ekran görüntüsü. Ekler yüklendikten sonra şu metin verildi:

```text
Build "SE Primer", a mobile-first single-page web app, exactly as specified in the attached spec.md (Turkish). The attached aistudio-ekler.md bundles several files; each starts with a line "=================== FILE: <path> ===================". Follow spec.md strictly; it is the source of truth.

Hard requirements:
1. All story text (entry questions, opening, 5 scenes, options, "ne"/"neden" results, endings, goal notes) must come verbatim from the attached hikaye.json. Put that JSON into the app as a data file and render from it; do not rewrite or translate any text.
2. Visual design: follow the attached Stitch screens and DESIGN.md (dark navy, amber accent, large tap targets, 375px wide phone first).
3. Personalisation rules from spec.md §4: "Yeni başladım" → tutor hint box (scene's `ipucu`) open automatically in every scene, no timer; "Biraz deneyimim var" → hint closed, "İpucu iste" button opens it, no timer; "Deneyimliyim" → hint closed, 60-second countdown per scene; when it reaches 0 the scene's risky option (riskli: true) is applied automatically and the result screen shows "Süre doldu". Role → show the scene's `rol[<role>]` line as "Senin açından: …". Goal → show `hedefNotu[<goal>]` on the ending screen.
4. Flow: Giriş → Açılış → 5 scenes. In each scene the player selects A or B (can change), then "Onayla" → result screen with "Ne oldu?" (option.ne) and "Neden?" (option.neden) → "Devam". Ending from number of risky choices: 0–1 → iyi, 2 → orta, ≥3 → kotu (sonlar in hikaye.json). "Yeniden oyna" returns to Giriş with everything reset.
5. AI tutor: in every scene, at every level, a text input "Tutor'a sor…" + send button. On send, call Gemini with @google/genai, model "gemini-3.8-flash", temperature 0.4, systemInstruction = the exact text of the attached sistem-promptu.md, and a single user message built with the attached baglam-sablonu.txt template (fill {no},{kategori},{baslik},{metin},{rol_etiket},{rol_notu},{seviye_etiket},{a_etiket},{b_etiket},{kavram},{ipucu},{mesaj}). Each question is a single turn (no chat history). NEVER send the fields riskli, ne, neden or derin to the model. Show the reply in the tutor card. If the call fails, show the scene's `ipucu` plus the note "(tutor çevrimdışı)". The tutor never changes game state.
6. Add these data-cy attributes exactly (Cypress tests depend on them): Giriş: soru-seviye, soru-rol, soru-hedef on the three question groups; each choice button data-cy="secenek-<ad>-<deger>" (e.g. secenek-seviye-0, secenek-rol-backend, secenek-hedef-staj); basla. Açılış: acilis, devam. Scene: sahne (with data-no="1".."5"), rol-notu, secenek-A, secenek-B, onayla (disabled until an option is selected), ipucu (the hint box, only in DOM when visible), ipucu-iste, sayac (only for Deneyimliyim, text shows remaining seconds), tutor-girdi, tutor-gonder, tutor-cevap. Result: sonuc, sure-doldu (only when time ran out), ne-oldu, neden, devam. Ending: son (with data-son="iyi"|"orta"|"kotu"), hedef-notu, yeniden.
7. Use setInterval/setTimeout for the countdown (so tests can control the clock). No login, no backend, no analytics, no localStorage of player data.
```
