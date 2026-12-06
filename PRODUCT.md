# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary**: Tech recruiters and hiring managers evaluating Omar Sherif for IT infrastructure, Linux/Active Directory administration, systems, or software internships and junior roles, alongside peers, professors, and community members checking projects, Notion templates, and campus workshops equally.
- **Job**: Quickly understand Omar's hands-on technical focus, inspect real software/hardware/Notion builds and their architecture diagrams, verify industry certifications, and copy contact details or jump to external profiles without friction.

## Product Purpose

A fast, static personal portfolio (`om4r.pages.dev`) presenting Omar Sherif's work across IT infrastructure, native/local software tools, and Notion workspace systems, turning project evidence and verified credentials into clear proof of capability.

## Positioning

A systems and IT builder (Linux, Windows Active Directory, networking, C++, Python, Node.js) who also leads campus and community initiatives (`Notion Campus Leader` at Ahram Canadian University, `AWS Student Builder Group Leader`, and community lead for an 11,000+ member Notion Discord), backed by working local-first tools, architecture diagrams, and verified credentials rather than generic claims.

## Operating Context

- **Stack**: Plain static HTML, CSS (inlined `#app-styles`), and vanilla JS (`js/portfolio.js`) with a self-hosted variable `Inter` font (`fonts/inter-latin.woff2`), deployed on Cloudflare Pages (`_headers`, `_redirects`, `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`, `ard.json`, `ai-catalog.json`).
- **Core Routes**: `/` (home overview), `/projects` (two-column project directory: Software & Systems vs. Notion), `/projects/<slug>` (6 project writeups with specs and SVG architecture/workflow diagrams), `/certificates` (22 filterable verified credentials), and `/about` (bio, 3 current roles, Student OS Workshop photos, 18 technical skills).
- **Retire**: Legacy `/pixel` (`pixel.html`) route is scheduled for retirement; future work keeps only the core routes above.

## Capabilities and Constraints

- Clean extensionless URLs (`/`, `/projects`, `/certificates`, `/about`, `/projects/<slug>`) with client-side blur cross-fade SPA routing (`js/portfolio.js`) and no `.html` strings exposed in navigation.
- Zero non-skip `<a>` tags for interactive controls (use `button[data-href]` / `button[data-external]`) to avoid browser bottom-left URL preview bars.
- Direct, factual engineering copy only: zero em-dashes (`—`), zero AI slop or filler jargon, and zero unverified claims.
- Strict CSP in `_headers` (`script-src 'self' 'unsafe-inline' 'sha256-HvA/7nKmyu4/+61EcpPIwXkqHqi2MhY+uLzG+sWHre0=' https://www.googletagmanager.com`).
- Dark and light themes persisted under `localStorage` key `om4r-theme`; deferred GA4 initialization after first user interaction.

## Brand Commitments

- **Identity**: Omar Sherif (`om4r`, `om4rss`, `om4rs`), Computer Science student at Ahram Canadian University (Cairo, Egypt), `omardoestech@gmail.com`.
- **Signature Elements**: Top-right Quran `54:10` (`Al-Qamar`) Arabic button linking to `https://quran.com/al-qamar/10-55`, left telemetry rail (`CAI HH:MM:SS` + `OM4R` badge), and clickable inline links for the 11,000+ member Notion Discord (`https://discord.com/invite/notion-community-967943233105702922`) and YouTube (`https://www.youtube.com/@OmarDoesTech`).
- **Color Commitment**: Strict 3-color system per theme anchored by Notion Dark (`#191919` / `#EBEBEB`) + `#FF7D6C` hero accent, and Notion Light (`#FFFFFF` / `#37352F`) + pastel `#FFB0A5` accent.

## Evidence on Hand

- **6 Project Pages (`projects/*.html`)**: `offline-attendance` (Node.js, Express 5, `node:sqlite` WAL, LAN HTTPS, QR), `caffeine` (C++ Win32 ~18 KB keep-awake tray utility), `esp32-robot` (ESP32, L298N, Python + Gemini 2.5 Flash), `academic-os` (`/academicos.webp`), `minimal-second-brain` (`/minimal.webp`), and `simple-habit-tracker` (`/simple.webp`), each with an inline SVG architecture/workflow diagram.
- **22 Verified Credentials (`certificates.html`)**: Microsoft Applied Skills (`Administer AD DS` at `/certificate` + `ad_ds_certificate.pdf`), 7 Cisco Academy Credly badges, 4 Google certificates, 3 IBM/Cognitive Class certificates (`itibm.pdf`), `Figma Summer Camp`, 4 Notion Academy badges, HackerRank `Python (Basic)`, and `EF SET 78/100 (C2 Proficient)`.
- **Workshop & Profile Assets**: `Student OS Workshop: Master your semester` (November 24, 2026) with `/img/notion-workshop-meet.webp` and `/img/notion-workshop-campus.webp`, 18 skill icons under `icons/`, and `omar.webp`.
- **Absences**: No testimonials, pricing tiers, or live backend databases exist; future work must not fabricate them.

## Product Principles

1. **Proof over hype**: Lead with working projects, architecture diagrams, and verifiable credentials in plain language.
2. **Low overhead and speed**: Keep the site static, zero-dependency, and fast to load and navigate.
3. **Consistency across every route**: Maintain uniform spacing, typography, 3-color contrast, and persistent footer placement across desktop and mobile.
4. **Preserve confirmed identity**: Keep all real credentials, links, workshop photos, and Omar's personal touches intact across updates.

## Accessibility & Inclusion

- Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), skip link, keyboard-accessible buttons (`Enter`/`Space`), `aria-pressed` / `aria-current` state tracking, WCAG AA contrast (`>= 4.5:1`), and full `prefers-reduced-motion: reduce` support (disabling animations and custom cursor overrides).
