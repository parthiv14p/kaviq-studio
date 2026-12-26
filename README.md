# KAVIQ Studio

Next.js (App Router), React, TypeScript, Tailwind CSS 4, GSAP with ScrollTrigger, three.js, Lenis and Lucide.

```
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run lint
npm run typecheck
```

## Before launch

Copy `.env.example` to `.env.local` (or set the same variables on your host), then rebuild.

| Variable | What it does |
| --- | --- |
| `NEXT_PUBLIC_INSTAGRAM_USERNAME` | Turns on the Instagram links and DM buttons. Until it is set they are hidden in production. |
| `INQUIRY_WEBHOOK_URL` **or** `RESEND_API_KEY` and `INQUIRY_TO_EMAIL` | Where the contact form sends inquiries. Without one, the live form says it isn't taking messages. In development, inquiries are saved to `.data/inquiries.jsonl`. With Resend and no domain, `INQUIRY_TO_EMAIL` must be the address of the Resend account. Once a domain is verified there, set `INQUIRY_FROM_EMAIL` to an address on it. |
| `NEXT_PUBLIC_SITE_URL` | Your domain, for canonical links, the sitemap and share images. |

## Updating the live site

The site is live at https://kaviqstudio.vercel.app. Vercel watches the `main` branch on GitHub: every push to `main` is built and published by itself. Settings such as the email key live in Vercel, not in the code; after changing one, publish again for it to take effect.

## Where things live

- `src/content/` – all copy: `site.ts`, `services.ts` (including budget ranges), `projects.ts`
- `src/components/` – `home`, `work`, `contact`, `layout`, `world` (the 3D studio), `motion` (animation) and `ui` (buttons, symbol)
- `src/app/globals.css` – the colour palette, at the top under `@theme`
- `scripts/art/logo-source.json` – the KAVIQ logo as vector paths. `node scripts/art/symbol.mjs` turns it into `src/lib/logo.ts`, the SVG files and the site icon
- `public/media/` – brand symbol, logo artwork and one folder per project
- `scripts/art/` – regenerates every image: `npm run art`, or `npm run art -- kora/cover` for one (needs Chrome)

## Motion

Everyone starts with motion on. The Motion switch in the footer turns it off, and the choice is saved in their browser. To follow each visitor's device setting instead, change the default in the `seen` script in `src/app/layout.tsx`.

- `src/components/home/headline.tsx` – the star that writes the hero headline on computers. `MADE` holds the words it takes in turn
- `src/lib/stage.ts` – what counts as a phone. Phones get smaller shadows and mirrors, and canvases ignore the address bar sliding away
- `src/components/entrance/dawn.tsx` – the first picture of the loading screen, drawn without any script
- `src/lib/gsap.ts` – `whenMotion()` wraps every scroll scene, so the still version stays complete
- `live:` / `not-live:` – Tailwind variants for the two versions
- `still:` – Tailwind variant for the version without motion or WebGL, where each view of the studio is a picture
- `src/components/layout/window-nav.tsx` – the main navigation: five windows at the foot of the screen, each looking into the room it leads to. `VIEWS` picks the pictures
- `src/components/layout/shore.tsx` and `walker.ts` – the end of the footer: the name in water, and the traveller walking along it
- `src/components/contact/` – the contact letter. `inquiry-form.tsx` is the form, `post.tsx` folds and sends it, `first-line.tsx` is its first line at the foot of every page
- `scripts/art/share.mjs` – photographs the opening as the picture link previews show
- `src/lib/world/` – the 3D studio behind every page (three.js). `stops.ts` is the floor plan: where the camera stands for each stop and where the traveller stands (`who`, or `near` on tall screens). `shine.ts` is the polished floor. `parts.ts` holds the objects, `scene.ts` builds and lights the rooms, `link.ts` lets pages talk to it
- `src/components/world/stop.tsx` – `<Stop id="…" side="l|r|c">` makes a section a place to stand. The camera walks from one stop to the next as the page scrolls. Mark solid content with `data-solid` so it doesn't pass clicks to the studio behind
- `scripts/world-pictures.mjs` – prepares the pictures shown inside the studio. `npm run build` runs it for you
- `scripts/art/rooms.mjs` – photographs every stop into `public/media/rooms/` for the still version. Empty that folder and run it again when the studio or the projects change
- `src/components/motion/transition.tsx` – page changes: the camera flies to the next page's room
- `src/components/home/project-builder.tsx` – the project builder. Ticked services appear on the table in the studio, and the brief is passed to the contact form
- `src/lib/fold.ts` and `src/lib/world/fold.ts` – the studio folds up over the visitor. Pressing and holding does it anywhere, and the doorway to the workshop does it while scrolling. It bends every material in its shader, so new objects join in by themselves
- `src/components/home/next-wall.tsx` – the free wall at the end of the gallery, with the visitor's name and drawing on it
- `src/components/home/order-desk.tsx` and `src/lib/orders.ts` – the working order board under Software Development. The page, the screen in the studio and the stacks below it share one list, and "Start rush hour" fills it by itself. It is a demo: nothing is stored or sent
- `src/components/home/site-builder.tsx` and `src/lib/world/screens.ts` – the website that builds itself while scrolling, drawn live with the visitor's brand name. `LOOKS` holds the three looks visitors can switch between
- `src/components/home/drawing-pad.tsx` and `src/lib/drawing.ts` – visitors draw on the first landing and `sculpt` in `src/lib/world/parts.ts` builds it in 3D on all four. `src/lib/poster.ts` saves the finished sculpture as a poster on their own device. Drawings are not stored or sent
- `src/lib/sky.ts` and `src/components/studio/sky-dial.tsx` – day and night. Visitors start at their own local time and can drag the sun in the header, or press the sun or moon in the sky. Colours for each are in `tones` in `src/lib/world/scene.ts`
- `src/lib/stars.ts` and `src/components/studio/star-hunt.tsx` – five hidden stars. The reward's wording is `starReward` in `src/content/site.ts`; positions are `spots` in `scene.ts`
- `src/lib/sound.ts` – synthesised strings and hum, silent until the visitor presses Sound in the header
- `src/lib/brand.ts` – the visitor's own brand name. Typed on the opening screen or sent as a link (`/?for=Acme`), it is built as letters in the courtyard and filled in on the contact form. It stays in their browser tab
- `src/components/motion/smooth-scroll.tsx` – smooth scrolling. Mouse-wheel notches are pooled and released evenly; touchpads go straight through
- `src/components/motion/loader.tsx` – the loading screen. It follows real progress; anything can ask it to wait with `waitFor(promise)` from `src/lib/ready.ts`. It never lasts longer than about six seconds of loading
- `src/lib/liquid.ts` – the liquid image hover, on one shared WebGL canvas

## Adding a real project

Put the images in `public/media/<slug>/` and add an entry to `src/content/projects.ts` with `status: "client"`. That changes its label from "Concept project" to "Client project"; pages, filters, sitemap and next-project links follow automatically. Client projects are shown before concepts everywhere.

## Adding client quotes

Add them to `src/content/clients.ts`. The "In their words" section appears on the home page as soon as there is one, and stays hidden while the list is empty. Only use words a client wrote and agreed to have published.

## The entrance

- The loading screen and the opening of the home page are one short film. A traveller carries a star over still water. While the site loads, visitors click to jump and catch lights. Scrolling walks the traveller to the KAVIQ mark, the star completes it, and the sun behind it leads into the studio.
- `src/lib/story/scene.ts` directs the film (camera, mark, star, work along the way), `traveller.ts` is the character, `air.ts` the sky, hills and water.
- `src/components/entrance/entrance.tsx` runs it. The work shown is the `WORKS` list there and the captions are `LINES`. On other pages it opens straight after loading. `src/lib/entrance.ts` tells the studio when it is covered, so it isn't drawn for nothing.
- `src/components/home/name-line.tsx` puts the visitor's own brand into the headline while they type. Accents and other scripts work.
