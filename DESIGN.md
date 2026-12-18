# DESIGN.md: SE Primer

> Bu dosyanın tasarım sistemi bölümü (renkler, tipografi, boşluk, şekiller, hareket) **Google Stitch** tarafından
> üretildi (2026-12-18, proje "SE Primer Interactive Story") ve aşağıya değiştirilmeden kondu. Stitch'e verilen
> prompt: [`tasarim/stitch-prompt.md`](tasarim/stitch-prompt.md). Stitch'in dışa aktardığı HTML'ler:
> [`tasarim/stitch/`](tasarim/stitch/).

## Ekranlar (Stitch, 390 × 844)

| Giriş | Sahne | Son |
|---|---|---|
| ![Giriş](tasarim/stitch/giris.png) | ![Sahne](tasarim/stitch/sahne.png) | ![Son](tasarim/stitch/son.png) |

- **Giriş:** 3 soru kartı, her birinde hap biçimli 3 seçim; 3'ü de seçilmeden "Başla" soluk (K1).
- **Sahne:** üstte "Karar n / 5 · KATEGORİ" ve (yalnız *Deneyimliyim*) dairesel 60 sn sayaç; sahne metni,
  italik "Senin açından" satırı, A/B kartları (seçili kart amber çerçeveli), Tutor kartı (ipucu her zaman soru),
  "Tutor'a sor…" alanı, altta "İpucu iste" + "Onayla".
- **Son:** sonuç rozeti (İYİ / ORTA / KÖTÜ), başlık, paragraf, 5 kararın yeşil tik / kırmızı uyarı listesi, hedef notu, "Yeniden oyna".

Stitch'in ekranlarındaki örnek metinler (ör. sahne açıklaması) tasarım içindir; uygulama metni
[`hikaye/hikaye.json`](hikaye/hikaye.json) dosyasından gelir.

## Bilinçli tasarım kararları

- **Kırmızı yalnız risk için.** Riskli seçenek kartı seçimden önce kırmızı değildir (cevabı ele vermesin diye);
  kırmızı yalnız sonuç ekranında ve son ekranındaki uyarı simgesinde görünür.
- **A/B kartları eşit ağırlıkta.** Aynı boyut, aynı renk; "doğru" seçeneği görsel olarak öne çıkaran hiçbir ipucu yok.
- **Sayaç sakin.** Amber halka, son 10 saniyede bile yanıp sönmez; amaç baskı hissi, panik değil.

---


## Overview

SE Primer blends the clarity of a late-night incident dashboard with the warmth and approachability of an illustrated book. Designed for early-career engineers and learners on a 375px–390px mobile screen, the interface uses a deep navy canvas to reduce glare, warm amber for primary decisions and active focus, soft green for verified good outcomes, and red strictly for risks and warnings. Every screen is single-column with generous tap targets and unhurried typographic hierarchy so the reader can think clearly under simulated pressure.

## Colors

The palette anchors on a deep navy background (`#0B1326`) with layered slate-navy surfaces (`#131B2E` to `#222A3D`) for cards and interactive controls. Warm amber (`#F59E0B` / `#FFC174`) drives primary actions, active selections, and timer emphasis. Soft emerald green (`#45DFA4`) signals safe outcomes and passed checks, while muted coral-red (`#FFB4AB` / `#93000A`) is reserved exclusively for risk alerts and missed decisions.

```yaml
colors:
  primary: "#FFC174"
  on-primary: "#472A00"
  primary-container: "#F59E0B"
  on-primary-container: "#2A1700"
  secondary: "#45DFA4"
  on-secondary: "#003825"
  secondary-container: "#005137"
  on-secondary-container: "#BEFFDC"
  tertiary: "#8FD5FF"
  on-tertiary: "#00344A"
  error: "#FFB4AB"
  on-error: "#690005"
  error-container: "#93000A"
  on-error-container: "#FFDAD6"
  background: "#0B1326"
  on-background: "#DAE2FD"
  surface: "#0B1326"
  surface-container-low: "#131B2E"
  surface-container: "#171F33"
  surface-container-high: "#222A3D"
  surface-container-highest: "#2D3449"
  on-surface: "#DAE2FD"
  on-surface-variant: "#BEC6E0"
  outline: "#8990A8"
  outline-variant: "#283044"
```

## Typography

A three-role pairing balances clarity with editorial warmth: **Albert Sans** gives headlines and decision titles crisp geometric authority, **Recursive** keeps multi-line narrative copy and Turkish diacritics highly legible on small viewports, and **Spline Sans Mono** anchors countdown timers, progress indicators, and option keys (`A`, `B`) with tabular precision.

```yaml
typography:
  display-lg:
    fontFamily: "Albert Sans"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Albert Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Albert Sans"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Albert Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Albert Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Recursive"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Recursive"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Albert Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Albert Sans"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.3px
```

## Layout & Spacing

Mobile-first single-column fluid layout sized for 375px–390px viewports with a 16px outer horizontal margin and a strict 4px/8px spacing rhythm. Interactive tap targets maintain at least 44px–48px height for comfortable thumb reach.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 16px
```

## Elevation & Depth

Hierarchy relies on tonal surface stepping (`surface` → `surface-container-low` → `surface-container` → `surface-container-high`) paired with subtle `1px` `outline-variant` borders rather than heavy drop shadows. Active selections and primary focus states use a crisp `1.5px` or `2px` `primary-container` border so they stand out cleanly against the dark navy canvas without neon glow effects.

## Shapes

Generous, friendly corner radii soften the technical incident-dashboard structure: `rounded-lg` (16px) for narrative, question, and option cards; `rounded-md` (12px) for primary action buttons and inputs; and `rounded-full` for pill-shaped choice chips and status badges.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Motion is calm, crisp, and restrained—supporting focus without distracting from reading. Button presses and pill selections respond immediately, while screen or card transitions settle smoothly.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

All UI copy is written in natural, clear, conversational Turkish. Sentence case is used for headings, questions, and buttons; uppercase is reserved only for short status tags and outcome badges (e.g., `TEST`, `İYİ SON`). Actions use direct Turkish verbs (`Başla`, `İpucu iste`, `Onayla`, `Yeniden oyna`). Timers and progress counters use tabular monospace numerals (`0:42`, `Karar 2 / 5`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
