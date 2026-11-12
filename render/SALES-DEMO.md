# Mayora sales demo — 55 seconds / GSAP

The film follows one business from its information to an active customer-attention
agent and a concrete appointment request. It illustrates a product scenario, not
recorded production activity. The request stays **pending team confirmation**.

## Story and motion

| Time | Composition | Motion treatment |
| --- | --- | --- |
| 0–4 | After-hours incoming message | Large type, clock and tactile notification |
| 4–12 | Discovery chat and business documents | Side-by-side workspace; files peel toward preparation |
| 12–22 | Knowledge, tone, limits → agent | Staggered assembly, drawn connections, moving information, owner approval |
| 22–28 | Agent → WhatsApp Business | Connection draw, signal transfer and active status |
| 28–43 | Customer chat → appointment request | Inbox reveal, concise conversation, request and team notification |
| 43–49 | Business outcome | Same request persists while the conversation yields to the result |
| 49–55 | Price and invitation | Olive circular reveal, brand mark and readable implementation terms |

The film retains Mayora's Inter typography, paper background, olive palette,
stacked-chevron mark and chat styling. The closing states COP 500,000 for
implementation and separates operating costs.

## Files

- `app.jsx`: the 55-second GSAP master and named chapters.
- `motion.jsx`: GSAP timelines and shared motion choices.
- `scenes.jsx`: business scenario, static product views, and message timestamps.
- `intro.jsx`: brand primitives, opening and commercial closing.
- `film.css`: composition, spacing and visual styles.
- `playback.jsx`: playback controls and exact-time GSAP export; no custom easing engine.
- `render/build-short-score.py`: accepted music bed re-edited to 55 seconds,
  familiar tactile effects retimed to the new story, and an ending fade.

GSAP/MotionPathPlugin and Inter are bundled locally. Timelines initialize after
fonts load. All scenes stay mounted, and `gsap.context` cleans them up on unmount.

## Commands

From `render/`:

```sh
npm run sales:check
npm run sales:preview
npm run sales:render
```

Output: `../Mayora-Sales-Demo-55s-Camera-v4.mp4`, 1920×1080, 60 fps, H.264/AAC.
Older 90-second exports remain untouched. Motion checks cover forward/backward
seeking, seven chapters, visible and unclipped messages, request continuity,
explicit human confirmation, closing terms, playback/pause and browser errors.

`npm run sales:audio` rebuilds only `short-score.wav` using Python with NumPy;
it reuses the arrangement in `build-sales-score.py` without rewriting the older
score. `SOURCE_AUDIO` overrides the renderer's audio input. The default is the
55-second score, falling back to the older accepted track if absent.

From the project root:

```sh
PREVIEW=1 TIMES=2.4,10.5,19,26.4,41.7,52 node render/render-sales.cjs
DURATION=4 OUTPUT=render/qa/opening.mp4 node render/render-sales.cjs
```

Requires Node/Puppeteer, FFmpeg, and NumPy for audio generation. HTML playback
is silent; the audio is attached during export. A contact link/QR is not invented:
the closing uses the approved invitation to try Mayora with the viewer's business.

## Camera pass

A shared `[data-camera-world]` parent is the virtual 2D camera. GSAP animates
its scene-space focus and zoom with eased acceleration and holds. The chat,
documents, connectors, agent and request retain their spatial relationships.
Establishing views open into close-ups, lateral tracking moves attention to the
next subject, and wide shots return between chapters. The commercial closing
stays outside the camera for stable reading. Establishing headers fade before
close-ups crop their edges.

Exports render at twice the output resolution, then downsample with Lanczos
to 1080p for crisp zoomed typography. `PIXEL_RATIO=1` selects normal resolution.
The original camera export copied the accepted AAC soundtrack. This timing pass
keeps the same music arrangement and sound palette, retiming UI accents to the
new reveals. The initial 2.5% and 8% camera zooms and the 2.5% outcome zoom are
removed, including their return moves. The opening remains at 100% until
4.25 seconds and the outcome stays at 100% after the return at 43.5 seconds. The phone close-up now waits until the
introductory aside has been read. Documents, agent, approval, active status and
request remain hidden until the destination framing is established.

To export the timing pass without replacing the original video or score:

```sh
python3 render/build-short-score.py render/short-score-camera-v2.wav
SOURCE_AUDIO=Mayora-Sales-Demo-55s-Camera-v2.mp4 node render/render-sales.cjs
```

The activation scene (22–28s) uses a fixed wide shot. Both connection statuses
share a centered layout and vertical position; their layout does not depend
on GSAP transforms. WhatsAppMark uses the supplied `assets/whatsapp.svg` paths
with currentColor so it retains the palette on light and dark surfaces.
