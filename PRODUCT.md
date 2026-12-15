# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Recruiters and hiring companies looking for a fullstack developer (CLT or PJ roles). They usually open the link from LinkedIn or a résumé, often on a phone, and spend under a minute deciding whether to reach out.

## Product Purpose

Personal portfolio of Mateus Couto, a fullstack developer from Salvador, Brazil. It has to tell a recruiter, fast, who he is, what he builds, his stack, and how to contact him. Success is a recruiter opening a project or getting in touch.

## Positioning

Every word of the intro is a note: hovering or tapping the 30-word intro plays Hedwig's Theme note by note, and "Play this page" plays the whole melody while the words light up in sync. Sounds are synthesized live with the Web Audio API, no audio files.

## Capabilities and Constraints

- React 19 + Vite with one hand-written stylesheet (no CSS framework, no animation library), deployed to GitHub Pages from `main` (coutinho98.github.io).
- The intro is exactly 30 words, one per melody note; changing the copy means keeping 30 words and the phrase lengths 8 / 6 / 9 / 7 (see `src/lib/pentatonic.js`).
- Instruments: chime, music box, 8-bit, flute. Sound can be muted; the choice persists in localStorage.
- Light and dark theme.
- Content in English and Portuguese with a language switch; the language is linkable as `#en` / `#pt`. Both intros are 30 words aligned to the melody (`src/content.js`).
- Must stay light and smooth on low-end phones.

## Brand Commitments

- Name: Mateus Couto. Handle: coutinho98.
- Page order: intro, where I've worked, what I've built, then contact last as the closing call to action (the page fits one screen, so contact is still in the first screen).
- Contact: GitHub (coutinho98), LinkedIn (mateus-couto-027a2b220), email mateuscouto98@outlook.com, not written out on the page (a plain `mailto:` link labelled Email, on one line with GitHub and LinkedIn).
- The user wants the page to feel like a plain HTML document: very simple, nothing that reads as generic AI-made design.

## Evidence on Hand

- Projects, in page order: Sensei, Mercado, TK7, Clips (four at most; the list should stay short). Only projects that solved a real problem for real users go on the page (no technical tests). Sensei (sensei.app.br, math and physics worksheet generator with paid plans, React, TypeScript, NestJS, Prisma), Mercado (2stecnologia.com.br/mercado, point of sale, stock and NF-e XML import, offline sales; built in partnership with 2S Tecnologia, not as an employee, so 2S is listed under work as Development Partner, 07/26 to present, never as an employee), TK7 (tk7.onrender.com, workout tracker PWA used by Mateus and friends, React + Zustand), Clips (github.com/coutinho98/clips, turns long livestreams into vertical, subtitled short clips: transcription, a local LLM picks the moments, YOLOv8 reframes on the speaker, auto-posting to YouTube Shorts and TikTok; Python, FastAPI, React). brigames-station (co-built with Bruno Guardiani) is kept off the page but is a good interview story.
- Screenshots in public/shots (960×600 webp): Sensei, TK7, Mercado (Relatórios, dark, demo seed data from a local database, never real store data), Clips (import screen only: its cuts are of third-party livestreams and must not be shown). `public/og.png` is the social preview.
- Work history: 2S Tecnologia, development partner (not employed), 07/26 to present; freelance fullstack, 09/24 to present; IT Systems intern at Kordsa Brasil, 09/2022 to 09/2024. No CV, metrics, or testimonials yet: do not invent any.

## Product Principles

- A recruiter gets name, role, stack, projects and contact in the first screen.
- The sound is a discovery, never a barrier: the page reads fine muted.
- Less is more: only content that helps someone decide to reach out.
