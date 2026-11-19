# Mayora — general introduction, 55 seconds

A new film using the approved Mayora style, alongside the existing sales film.
The sales entry point and accepted MP4 exports remain intact.

| Time | Narrative | Visual proof |
| --- | --- | --- |
| 0–11 | Waiting messages, repeated questions, sales left incomplete | Three distinct illustrated attention problems; social inquiries are context, not an integration claim |
| 11–17 | Meet Mayora | Brand reveal, customer-attention agent, knowledge/conversation/continuity |
| 17–23.25 | Your information, tone and rules | Sources assemble into an agent; business review and approval |
| 23.25–28 | Your agent in your channel | Fixed wide view connecting WhatsApp Business, centered state replacement |
| 28–43 | A concrete illustrative example | A customer asks about thermos products, chooses a model and quantity, supplies a contact and requests a quotation |
| 43–49 | Less repeated work, a clear next step | Same pending request stays visible while the team's next step is explained |
| 49–55 | Try Mayora with your information | Centered olive circular reveal, invitation; no price or invented contact link |

The thermos catalog and Laura conversation are illustrative, labeled as an example.
The request is **not a completed sale**: the human team prepares the quotation and
confirms price and delivery. There is no time-of-day or Sunday framing, and no claim
that Mayora integrates every social network or automatically closes all sales.

## Source and playback

- `Mayora General.html`: offline entry point, fonts and existing local libraries.
- `general-scenes.jsx`: copy and product scenario.
- `general.css`: compositions in the paper/olive/Inter visual system.
- `general-motion.jsx`: GSAP story, reveal cues and shared camera choreography.
- `general-app.jsx`: seekable master timeline and scene tree.
- `render/build-general-score.py`: accepted 120 BPM music arrangement with retimed tactile effects; writes a separate score.

From `render/`:

```sh
npm run general:preview
npm run general:check
npm run general:render
```

Output: `Mayora-General-Demo-55s-v2.mp4`, 1920×1080, 60 fps, H.264/AAC.
The standard render regenerates the soundtrack from Python source. To copy AAC
from an approved local export, pass `SOURCE_AUDIO` with its path when running
`node render/render-general.cjs` from the project root.
The renderer captures at 2× pixel density and downsamples with Lanczos.
Preview PNGs are separate under `render/qa/general/`.

The shared browser helper accepts an optional entry point. The sales renderer's
optional `FILM_ENTRY` and `QA_DIR` parameters allow reuse without changing its default
sales composition. The general wrapper sets its own entry, audio, output and QA folder.

## Sound and motion experiment

From `render/`, run `npm run general:experiment`. This opt-in cut exports to
`output/Mayora-General-55s-Sound-Motion-v3.mp4` and leaves the standard export
path available. The Python score follows the opening, introduction, agent setup,
connection, chat, handoff and closing with different musical arrangements. The experimental mix contains only the
musical score. The first frame is white. The camera holds a fixed wide shot for
the three opening problems as the backgrounds and card layouts change.

To check or preview the experimental cut, run `SOUND_MOTION=1 npm run general:check`
or `SOUND_MOTION=1 npm run general:preview`.

## Approved Stable Audio mix

The approved soundtrack is **Mayora Cut Sync**, generated with Stable Audio 3
as a 55-second instrumental electro-funk track in A minor at 116 BPM. The prompt
uses a continuous bass groove and one motif. The mix follows these GSAP cues
with gradual gain changes and a short ending fade.

| Time | Cue |
| --- | --- |
| 10.95 s | Mayora logo, bring in the motif over the same bass |
| 16.95 s | Agent preparation, lift the arrangement |
| 23.20 s | WhatsApp connection, simplify the accompaniment |
| 27.95 s | Chat, reduce the musical intensity |
| 40.65 s | Quote request, restore the groove |
| 48.90 s | Closing title, resolve by 55 s |

The edited WAV is `output/music/Mayora-Stable-Audio-Cut-Sync-55s.wav`. The
approved MP4 is `output/Mayora-General-55s-Stable-Audio-Cut-Sync.mp4`. Both are
local delivery files. Stable Audio arranges the track from the prompt, and the
edited WAV preserves the gain changes aligned to the video.

To rebuild the approved cut, place the edited WAV at that path and run from the
repository root:

```sh
SOUND_MOTION=1 \
SOURCE_AUDIO=output/music/Mayora-Stable-Audio-Cut-Sync-55s.wav \
OUTPUT=output/Mayora-General-55s-Stable-Audio-Cut-Sync-review.mp4 \
node render/render-general.cjs
```
