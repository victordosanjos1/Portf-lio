# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Primary: small businesses and self-employed professionals in Brazil (often from Joinville/SC region, served remotely) who run a process on paper, spreadsheets or WhatsApp and want a system or a site. They browse mostly on a phone. Success = they send a message on WhatsApp or e-mail.
Secondary: recruiters and tech leads evaluating Victor for internships (stack, case studies, CV), and peers looking at GitHub and demos.

## Product Purpose
Personal portfolio of Victor dos Anjos, full stack developer (3rd year of a technical high-school course in Systems Development). It wins freelance work by proving he can turn a messy real-world process into a simple system, and lets anyone reach him in one click.

## Positioning
Real systems for real local businesses, built end to end by one person: requirements, database, interface, tests and deploy. The proof is shipped client work (TOP Usinagem, Amaba), not demos.

## Operating Context
Single-page home with anchors (Hero, Sobre, Projetos, Serviços, Stack, Contato) plus one case-study page per project at `/projetos/[slug]`. Contact is WhatsApp (pre-filled message), e-mail, LinkedIn, GitHub. No form, no backend.

## Capabilities and Constraints
- Next.js 16 static export, deployed to Cloudflare Pages (`npm run deploy`).
- Content lives in `src/data/*.ts`; adding a project means editing only `src/data/projetos.ts`.
- Dependencies: framer-motion, lucide-react. New dependencies need user approval.
- pt-BR only. Project filter by technology, case-study pages with gallery, CV download (`/cv.pdf`).
- Lighthouse mobile targets: Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95.

## Brand Commitments
Name: Victor dos Anjos. Voice: direct, plain Portuguese, first person, no hype. User-supplied references for craft level: alche.studio, cappen.com/works, Juraj Molnár portfolio (Awwwards), and the portfolio of @designer.pratham (link pending).

## Evidence on Hand
- Real projects with screenshots: TOP Usinagem client & quote system (`public/projetos/top-usinagem-*.jpg`), Amaba court & event scheduling (`public/projetos/amaba-agenda-*.jpg`).
- Photo `public/foto.jpg`, CV `public/cv.pdf`, OG image `public/og.png`.
- No testimonials, client logos, awards or metrics exist. Do not invent them.

## Product Principles
1. Contact is always one tap away; WhatsApp first.
2. Show the working system, not adjectives.
3. Plain language a small-business owner understands; no jargon in headlines.
4. Fast on a mid-range phone on 4G.

## Accessibility & Inclusion
WCAG 2.2 AA: skip link, visible focus, keyboard filter, reduced-motion respected, semantic headings (name is the only h1 on home).
