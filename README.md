# Pratvi Patel — Portfolio Website

A modern, dark obsidian & violet developer portfolio built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **Framer Motion**, and **WebGL** accents.

Repository: [github.com/pratvipatel401-ai/PortfolioSite](https://github.com/pratvipatel401-ai/PortfolioSite)

---

## Features

- **Themed Page Loader**: Orbital ring progress loader synchronized with `document.fonts.ready` and smooth Framer Motion exit.
- **Interactive Hero**:
  - Mechanical **Split-Flap Departure Board** (`SplitFlapText`) cycling every 2 seconds through target roles (`FULL STACK DEV`, `WEB DEVELOPER`, `FRONTEND DEV`, `SOFTWARE ENGINEER`).
  - Animated gradient headline (`Space Grotesk` display type + `Plus Jakarta Sans` body + `JetBrains Mono` labels).
  - 3D tilt-on-hover monogram card (`TiltedCard`) framed in a double-bezel enclosure.
- **Purple Fluid Cursor Glow (`GlowCursor`)**: WebGL2 fluid glow simulation with click bursts and an automatic **HTML5 Canvas 2D fallback** so it works reliably across Chrome, Edge, Firefox, and Safari.
- **Ambient 3D Particle Field**: Lightweight WebGL particles powered by `ogl`, plus a subtle fixed film-grain texture overlay.
- **Gooey Pill Navigation with Scroll-Spy**: Smooth particle-burst nav indicator synced via `IntersectionObserver`.
- **Filterable Projects (`01 · Selected work`)**:
  - Filter by **Domain** and **Stack** with live project counts.
  - Click any project (**Safarnama**, **Traveloop**, **Civic Issue Tracker**) to open a full case-study modal with a GSAP pixel-grid transition, metrics bar, Problem / Solution / Outcome, architecture breakdown, and tech stack.
- **Engineering Mindset (`02`), Toolkit & Credentials (`03`)**: Hover-lift skill pills, certifications, education (Parul University), achievements (Smart India Hackathon 2024 & 2025), and spoken languages.
- **Contact & Interactive India Map (`04`)**:
  - Cursor-reactive glowing border cards (`BorderGlowCard`).
  - Custom SVG map of India highlighting **Gujarat** with bold borders and a pulsing pin at **Bharuch (`21.70°N · 72.99°E`)**.
- **Built-in Resume Preview & Print/PDF**: Click **Resume** to view a formatted resume preview with one-click **Print / Save PDF**.
- **Comfort Settings**: Floating bottom-right toggle for **Reduce motion** and **Particle background**.

---

## Tech Stack

- **Framework**: React 18 + TypeScript + Vite 6
- **Styling**: Tailwind CSS 3 + custom CSS tokens & glass/double-bezel utilities
- **Motion & Graphics**: Framer Motion, GSAP, OGL (WebGL), WebGL2 / Canvas 2D
- **Icons**: Lucide React
- **Fonts**: Space Grotesk, Plus Jakarta Sans, JetBrains Mono

---

## Local Development

### Prerequisites
- [Node.js](https://nodejs.org/) v18+ (tested with v22)
- npm v9+

### Setup
```bash
git clone https://github.com/pratvipatel401-ai/PortfolioSite.git
cd PortfolioSite
npm install
```

### Run Dev Server
```bash
npm run dev
```
Open `http://localhost:5173/` in your browser.

### Build for Production
```bash
npm run build
npm run preview
```
The production bundle is generated in the `dist/` folder.

---

## Project Structure

```text
├── public/
│   ├── images/
│   │   ├── pp-favicon.png         # Browser tab favicon
│   │   ├── pp-monogram.png        # Navbar interlocking PP monogram mask
│   │   └── profile.png            # Hero 3D tilted portrait photo
│   └── projects/
│       ├── safarnama.svg          # Project preview mockups
│       ├── traveloop.svg
│       └── civic-tracker.svg
├── src/
│   ├── components/
│   │   ├── AnimatedGradientText.tsx
│   │   ├── ApproachSection.tsx
│   │   ├── BorderGlowCard.tsx
│   │   ├── ComfortSettings.tsx
│   │   ├── ContactSection.tsx
│   │   ├── GlowCursor.tsx / .css
│   │   ├── GooeyNav.tsx
│   │   ├── Header.tsx
│   │   ├── Hero.tsx
│   │   ├── IndiaMap.tsx
│   │   ├── Monogram.tsx
│   │   ├── PageLoader.tsx
│   │   ├── Particles.tsx
│   │   ├── PixelTransition.tsx
│   │   ├── ProjectModal.tsx
│   │   ├── ResumeButton.tsx
│   │   ├── ResumeModal.tsx
│   │   ├── Reveal.tsx
│   │   ├── SectionHeading.tsx
│   │   ├── SkillsSection.tsx
│   │   ├── SplitFlapText.tsx / .css
│   │   ├── TiltedCard.tsx
│   │   └── WorkSection.tsx
│   ├── context/
│   │   └── PreferencesContext.tsx
│   ├── data/
│   │   ├── indiaMapData.ts        # 36 Indian state SVG paths & Bharuch coords
│   │   └── portfolio.ts           # Profile, projects, skills, certs, links
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## Customization

- **Edit content (bio, projects, skills, certifications, contact links)**: Update [`src/data/portfolio.ts`](src/data/portfolio.ts).
- **Replace the hero emblem with a real headshot**: Put your photo in `public/images/` and update `imageSrc` in [`src/components/Hero.tsx`](src/components/Hero.tsx).
- **Add real project screenshots & live links**: Place images in `public/projects/` and update `image` (and add live demo / repo links) in [`src/data/portfolio.ts`](src/data/portfolio.ts).
- **Update the split-flap role list**: Edit `AVAILABLE_ROLES` in [`src/components/Hero.tsx`](src/components/Hero.tsx).
- **Change map pin or location**: Edit `bharuchCoords` in [`src/data/indiaMapData.ts`](src/data/indiaMapData.ts) and the label in [`src/components/IndiaMap.tsx`](src/components/IndiaMap.tsx).

---

## Deploy to Vercel

1. Go to [vercel.com](https://vercel.com/) and sign in with your **GitHub** account.
2. Click **Add New… → Project**.
3. Select the **`pratvipatel401-ai/PortfolioSite`** repository and click **Import**.
4. Confirm the build settings (Vercel usually auto-detects Vite):
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
5. Click **Deploy**.
6. In ~30–60 seconds, your site will be live on a free `*.vercel.app` URL.
7. Every future `git push` to `main` automatically triggers a fresh production deployment.

### Optional: Deploy via Vercel CLI
```bash
npm i -g vercel
vercel
vercel --prod
```

---

## Claim a Free `*.runs-on.dev` Subdomain & Connect to Vercel

[`runs-on.dev`](https://runs-on.dev) is a free, open-source, GitHub-based subdomain registry for developers (one subdomain per GitHub account).

### Step 1 — Claim your subdomain
1. Visit **[https://runs-on.dev](https://runs-on.dev)**.
2. Click **Sign in with GitHub** and authorize the app.
   > **Eligibility note:** Community registries like `runs-on.dev` typically require a valid GitHub account (often 30+ days old with at least one public repository) to prevent abuse.
3. Search for your preferred subdomain name (for example, `pratvipatel` → `pratvipatel.runs-on.dev`).
4. If it's available, follow the on-screen prompts to claim it. Behind the scenes, `runs-on.dev` creates/tracks your ownership JSON record (`domains/<yourname>.json`) in its public GitHub registry.

### Step 2 — Add the domain in Vercel
1. Open your project dashboard on **Vercel**.
2. Go to **Settings → Domains**.
3. Enter your full subdomain (e.g., `pratvipatel.runs-on.dev`) and click **Add**.
4. Vercel will display the exact DNS record(s) required:
   - Typically a **`CNAME`** record pointing to Vercel's target (e.g., `cname.vercel-dns.com` or a project-specific `*.vercel-dns.com` hostname shown in your dashboard).
   - If requested for domain verification, also copy the **`_vercel`** `TXT` record value.

### Step 3 — Point your `runs-on.dev` DNS to Vercel
1. In the **runs-on.dev** dashboard (or via a pull request to your `domains/<yourname>.json` file in its GitHub registry), add the exact `CNAME` record (and `TXT` verification record, if Vercel asked for one).
2. Save / submit your changes and wait a few minutes for DNS propagation (usually 2–15 minutes, occasionally longer).

### Step 4 — Verify & SSL
1. Return to **Vercel → Settings → Domains** and click **Refresh** next to your subdomain.
2. Once DNS propagates, Vercel automatically verifies the domain and provisions a free **HTTPS / SSL certificate**.
3. Your portfolio is now live at `https://<yourname>.runs-on.dev/`.

---

## License

This project is open for personal portfolio use and customization. Attribution to the original design inspiration is appreciated.
