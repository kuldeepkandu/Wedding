# Wedding Invitation (Next.js + GSAP + Lenis)

Everything editable lives in **`src/data/wedding.json`**. Components only render what the JSON says.

## Run

```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck && npm run lint && npm run build
```

## How the JSON works

| Key | What it controls |
| --- | --- |
| `site` | Title, description, favicon, Open Graph / Twitter share data |
| `theme` | Colours and fonts (fonts must be registered in `src/lib/fonts.ts`) |
| `animations` | Smooth scroll, reveal timing, parallax, petals, reduced-motion support |
| `music` | Track, loop, volume, start-on-open behaviour |
| `couple`, `wedding` | Names, parents, photos, main date/time/venue |
| `sections[]` | Ordered list. Array order = page order. `"enabled": false` hides a section |

- **Templates:** any string may use `{groom.name}`, `{groom.firstName}`, `{groom.initial}`, `{bride.father}`, `{wedding.dateLabel}`, `{wedding.venue}`, etc. Change a name once in `couple` and it updates everywhere.
- **Events:** add/remove objects in the `weddingEvents` section's `events` array. They appear on the illustrated cover, in the `react-pageflip` hard-cover book, in the Add to Calendar links and in the RSVP picker. The landscape book opens to a two-page spread; portrait screens show each event as a stacked spread. Turn pages with the navigation controls, keyboard arrows while the book is focused, or a touch/mouse swipe. Configure the cover, paper texture, page sizes, flip duration and shadow in the same section's `coverImage`, `bookTexture` and `book` fields. Optional event fields (`image`, `mapUrl`, `dressCode`, `notes`, `decorImage`) are skipped when absent.
- **Gallery:** any number of images. The active photograph is swipeable and scroll-linked; section decorations can add multiple string-light rows.
- **Hero:** `backgroundImage` and optional `mobileBackgroundImage` can point to separate desktop and mobile artwork.
- **Decorations:** add `decorations[]` to the root config for page-wide effects or to an individual section for local details. Each item supports image paths, `fit` (`cover`, `contain`, or `fill`), desktop/mobile positions and sizes, z-index, counts, and configured GSAP animation timing.
- **RSVP venue map:** set `sections[].mapEmbedUrl` to an embeddable map URL. The venue name and directions link use `wedding.venue` and `wedding.mapUrl`.
- **Section types:** `invitationCover`, `hero`, `blessing`, `couple`, `saveTheDate`, `gallery`, `weddingEvents`, `rsvp`, `footer`. To add one, create the component and register it in `components/common/SectionRenderer.tsx`.

## Media and personalization

The invitation uses reference media in `public/images/reference/`, `public/videos/shubh-aarambh.mp4`, and `public/music/wedding.mp3` (compressed from `wedding.wav`). Seven desktop / six mobile dove GIFs fly on randomized paths across the hero; flower petals fall continuously with a soft fade-in and fade-out, restarting with varied drift. The blessing scroll frame, Ganesh emblem, and invitation text reveal together as the section enters view. The Save the Date seal opens by pulling down or tapping, with a JSON-configured flower-petal burst as the doors reveal the date. The closing section uses the repeating floral paper pattern and a local floral-edge illustration with the reference seal badge, all configured in `wedding.json`. The floral pattern and edge illustration are local replacements for the unavailable matching background artwork. The opening poster plays the short reveal video when tapped, then fades smoothly into the landing page; visitors who prefer reduced motion skip the video. Music starts on opening where the browser permits it and can be controlled with the music button.

The groom and bride photos are placeholders. Replace `public/images/groom.png` and `public/images/bride.png`, or update their paths in the JSON. The gallery currently uses the reference site’s media. Edit the sample names, dates, venue, and RSVP details in the JSON as well.

The reference media is included based on permission confirmed by the project owner. Ensure you have the necessary rights for your intended use and distribution, including the music.

## RSVP delivery

`rsvp.delivery.method` is `whatsapp` (opens wa.me with a prefilled message; set `whatsappNumber`), `endpoint` (POSTs JSON to your URL) or `mailto`. Replace the sample number `919999999999`.

## Known limitations

- Fonts: `next/font` needs fonts declared at build time, so only fonts registered in `src/lib/fonts.ts` can be chosen in JSON.
# Wedding
