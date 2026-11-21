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

Output: `output/Mayora-General-Demo-55s-v2.mp4`, 1920×1080, 60 fps, H.264/AAC.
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

The approved cut uses one complete 55-second instrumental electro-funk take
generated locally on Apple Silicon with Stable Audio 3 Small-Music (MLX,
`sm-music` and `same-s`). The selected take uses seed 170 and the default
8 steps at upstream revision `790793b89ddceea612be9ce42ff6830d18f6fa57`.
Its musical accent lands near 16.7 s, between the Mayora introduction and
agent preparation. The WAV is used in full at its original speed.

- Local WAV: `output/music/sa3-mlx/Mayora-MLX-55s-Seed170.wav`
- Local MP4: `output/Mayora-General-55s-Stable-Audio-MLX.mp4`

Generation prompt:

> 55-second continuous instrumental electro-funk product demo. Warm syncopated bass guitar, dry kick, electric piano, playful synth motif in A minor, coherent modern production. For the first sixteen and a half seconds the funk groove is sparse, with bass, light drums and muted keys. At precisely 16.7 seconds the first full-band downbeat opens into a faster, much more energetic funk groove with bright chords and a punchy drum fill; retain the bass tone and motif. Around 28 seconds reduce the tempo and strip down to a sparse pocket for a conversation, then build again at 41 and resolve at 55. No vocals or effects.

To assemble the cut from the original WAV and the experimental picture, run
from the repository root. If the picture export is missing, first run
`npm --prefix render run general:experiment`.

```sh
ffmpeg -n -i output/Mayora-General-55s-Sound-Motion-v3.mp4 \
  -i output/music/sa3-mlx/Mayora-MLX-55s-Seed170.wav \
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -movflags +faststart \
  output/Mayora-General-55s-Stable-Audio-MLX.mp4
```

Para preparar la variante MLX con efectos de interfaz, desde la raíz:

```sh
python3 render/build-general-ui-mix.py --music output/music/sa3-mlx/Mayora-MLX-55s-Seed170.wav
SOURCE_AUDIO=output/music/Mayora-MLX-UI-Mix-v3.wav \
  OUTPUT=output/Mayora-General-55s-MLX-Efectos-UI-v4.mp4 \
  node render/render-general.cjs
```
