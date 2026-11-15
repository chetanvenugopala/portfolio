# Chetan’s Portfolio

A personal portfolio website based on the Marginalia Portfolio template. It includes details from Chetan’s resume and public GitHub and LinkedIn profiles. The portrait is omitted; the Java coffee cup SVG is bundled locally so it does not depend on an external image host.

The layout adapts to phone, tablet, and desktop widths. On compact screens, the project cards use a normal two-column layout so the page remains easy to scroll.

The contact form sends submissions through FormSubmit to the email address in `src/portfolio.tsx`. The first submission triggers a one-time email confirmation; confirm it to receive future inquiries.

## Run locally

1. Install Node.js 18 or newer.
2. Run `npm install` in this folder.
3. Run `npm run dev` and open the local URL printed by Vite.
4. Run `npm run build` to generate the production site in `dist/`.

Edit `src/portfolio.tsx` to update profile details, education, certifications, skills, projects, contact links, colors, and sections. Project cards link to their GitHub repositories.

The portfolio uses the React + TypeScript component authored by Kedhareswer Naidu, which the supplied template README identifies as MIT licensed. Brand icons use the Simple Icons CDN except for the bundled Java mark. Unsplash images load remotely.
