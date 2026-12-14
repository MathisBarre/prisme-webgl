<div align="center">
  <h1>Prisme · The Thread of Dreams</h1>
  <p>A real-time WebGL 2 music visualizer. Sixty connected scenes. One 24-minute loop.</p>
  <p>
    <a href="https://mathisbarre.github.io/prisme-webgl/"><strong>▶ Start the journey</strong></a> &nbsp; · &nbsp;
    <a href="https://github.com/MathisBarre/prisme-webgl/releases/latest/download/Prisme.html">Download for offline use</a> &nbsp; · &nbsp;
    <a href="https://mathisbarre.github.io/prisme-webgl/#t=720">Start at the rings</a>
  </p>
  <a href="https://mathisbarre.github.io/prisme-webgl/">
    <img width="100%" src="docs/images/filaments.webp" alt="The camera drifts through a twisting loop of multicolored threads. Open Prisme.">
  </a>
  <p><sub>The First Tremor · Real-time excerpt driven by the silent 120 BPM test signal</sub></p>
</div>

A single line splits, twists into a knot and grows into a glass reef. Further along, a vinyl planet cracks open. Its grooves reappear as a striped sun above a paper city.

Your music changes the way the world moves. A kick sends a ripple along a thread, bends a wing or dents a sheet of liquid metal. The camera keeps its own pace. Pause the journey and watch the same shape respond to different parts of a track.

## Worlds within worlds

[**Enter the second half at 12:00**](https://mathisbarre.github.io/prisme-webgl/#t=720) or press **R** then **31** while playing.

Skim the rings of Saturn and follow a comet into a cave. Beneath the ice, a whale turns to meet you. Fly between its jaws and watch the ribs grow into trees. A single grain of pollen holds a city. A window in that city opens onto a clockwork sky.

| [![Saturn wrapped in ribbons of colored light](docs/images/730.jpg)](https://mathisbarre.github.io/prisme-webgl/#t=730) | [![A blue whale with glowing ribs and a trail of stars](docs/images/876.jpg)](https://mathisbarre.github.io/prisme-webgl/#t=876) | [![A canopy of luminous flowers against a violet sky](docs/images/1030.jpg)](https://mathisbarre.github.io/prisme-webgl/#t=1030) |
| :---: | :---: | :---: |
| **12:10** · Saturn’s Silks | **14:36** · Song of the Giants | **17:10** · The Canopy |
| [![Brass gears turning among the stars](docs/images/1156.jpg)](https://mathisbarre.github.io/prisme-webgl/#t=1156) | [![A mechanical ray above floating islands](docs/images/1204.jpg)](https://mathisbarre.github.io/prisme-webgl/#t=1204) | [![A galaxy opening into a luminous iris](docs/images/1392.jpg)](https://mathisbarre.github.io/prisme-webgl/#t=1392) |
| **19:16** · The Clockwork Theatre | **20:04** · Sky Rays | **23:12** · Eye of the Night |

[Watch the 90-second preview at 8× speed](https://github.com/MathisBarre/prisme-webgl/releases/download/v2.0.0/Prisme-Worlds.mp4) · [Chapters 01–30](docs/images/atlas.jpg) · [Chapters 31–60](docs/images/worlds.jpg)

## First listen

1. [Open Prisme](https://mathisbarre.github.io/prisme-webgl/) in a browser with WebGL 2. It starts in silence. The interface is in French.
2. Press **L** to queue one or more local tracks. For music already playing in another tab, press **O**, select that tab and enable audio sharing.
3. Press **F** for full screen. The controls disappear after three seconds. Use **←** and **→** to move between scenes without bringing them back.

To try the visuals without sharing audio, press **B**. A silent test rhythm drives the same detector as a live source.

## Six ways in

Click any frame to start at that moment. The journey continues from there.

| [![A butterfly drawn in pink and blue particles](docs/images/52.jpg)](https://mathisbarre.github.io/prisme-webgl/#t=52) | [![An amber seed inside a blue silk flower](docs/images/150.jpg)](https://mathisbarre.github.io/prisme-webgl/#t=150) | [![Green and blue reflections sliding across liquid metal](docs/images/272.jpg)](https://mathisbarre.github.io/prisme-webgl/#t=272) |
| :---: | :---: | :---: |
| **00:52** · Butterfly Dust | **02:30** · The Seed | **04:32** · Liquid Mercury |
| [![A planet of multicolored grooves splitting in two](docs/images/368.jpg)](https://mathisbarre.github.io/prisme-webgl/#t=368) | [![A striped sun above mountains of folded paper](docs/images/488.jpg)](https://mathisbarre.github.io/prisme-webgl/#t=488) | [![Shards of colorful paper unfolding in the sky](docs/images/638.jpg)](https://mathisbarre.github.io/prisme-webgl/#t=638) |
| **06:08** · Vinyl Planet | **08:08** · Paper City | **10:38** · Kites |

To share a moment, append its position in whole seconds to the URL. [`#t=416`](https://mathisbarre.github.io/prisme-webgl/#t=416) takes you into the lightning storm at 06:56.

## Controls

| Key | Action |
| --- | --- |
| **←** / **→** | Glide to the previous or next chapter |
| **R** then **01**–**60** | Jump to a chapter. Keys **1**–**9** also work directly. |
| **↑** / **↓** | Change travel speed between 0.25× and 3× |
| **V** / **0** | Open the speed slider or return to 1× |
| **A** | Pause travel while the music and the scene keep moving |
| **G** | Toggle gallery mode, with 15 seconds per chapter |
| **F** or double-click | Toggle full screen |
| **Esc** | Close the current panel |
| **P** / **E** | Show quality, resolution and frame rate, or keep the screen awake |
| **I** | Open the audio source menu |
| **L** / **O** / **M** | Play local files, share tab or system audio, or use the microphone |
| **Space** / **T** | Tap the beat four times or return to automatic detection |
| **B** / **S** | Run the silent 120 BPM test or stop and release the audio source |
| **+** / **−** | Increase or decrease the visual response to bass |
| **D** | Open the audio lab |
| **H** / **C** in the lab | Freeze or resume the graph, or compare two settings |
| **Shift + R** in the lab | Reset the five audio controls |
| **Shift + C** / **Shift + V** in the lab | Copy or import a versioned JSON profile, including travel speed |

## Tap your own beat

Start a track, then press **Space** at least four times on the beats you want to see. Tap every other kick for a half-time feel. You can also tap the tempo button in the audio menu (**I**). The BPM appears in the controls and the audio lab (**D**).

Prisme matches your taps to nearby bass attacks, adjusts for timing differences and follows gradual tempo changes. Offbeat hits are filtered out. Quiet passages stay quiet. Tap again to recalibrate or press **T** to return to automatic detection. The lock also clears when the track changes or the beat disappears for several seconds. Your saved settings stay intact.

## How Prisme listens

An AudioWorklet measures bass energy every 5 ms. The detector compares a 28 ms envelope with a slower 220 ms reference so it can distinguish a kick from a sustained note. Each accepted attack sends a wave through the geometry. The lab shows the last six seconds of measurements and the time it takes the wave to reach the midpoint of the current shape.

<details>
<summary><strong>Try an experiment · Find the tenth beat</strong></summary>

1. Press **D**, reset the audio controls with **Shift + R**, then press **B**.
2. Between 5.6 and 6 seconds, press **C** to freeze a comparison. Hover over the graph near 5.1 seconds. The second hit of a double kick clears the threshold but falls inside the 170 ms lockout.
3. Lower the interval to 60 ms. B now detects ten hits while A keeps nine. Both use the same measurements. Try adjusting gain and decay to change the strength and duration of the ripple.
4. Press **H** to return to the live graph, **Shift + R** to restore the defaults and **S** to stop the signal.

</details>

### Audio and privacy

Prisme analyzes audio on your device. It does not record or upload audio or video. Microphone and shared audio never feed back into your speakers. The browser may require video permission for tab sharing. Prisme disables the video track and releases the stream if it contains no audio.

Local tracks play once in the order supplied by your browser. Prisme stores preferences locally when available. Every new session starts in silence.

### Browser support

- Enable hardware acceleration for WebGL 2. Automatic quality adjusts resolution to target 60 fps. Press **P** to see the actual frame rate.
- Audio capture and screen wake lock depend on browser support, system permissions and a secure context. Use the [HTTPS version](https://mathisbarre.github.io/prisme-webgl/) or localhost for these features.
- [Prisme.html](https://github.com/MathisBarre/prisme-webgl/releases/latest/download/Prisme.html) bundles the scripts, shaders and audio processor in a single offline file. If your browser restricts audio on local files, use the HTTPS version.

## Development

Use Node.js 22.13 or later and pnpm 10.34.3. CI runs on Node.js 24.

```sh
git clone https://github.com/MathisBarre/prisme-webgl.git
cd prisme-webgl
pnpm install --frozen-lockfile
pnpm dev
```

| Command | What it does |
| --- | --- |
| `pnpm test` | Tests onset detection, audio source cleanup, navigation, loop continuity, profiles and wake lock behavior |
| `pnpm build` | Type-checks the project, builds the Vite site and assembles `dist/Prisme.html` |
| `pnpm preview` | Serves the production build locally |

### Code map

- [Score](src/score.ts) — chapter order, palettes and materials.
- [Camera](src/world/path.ts) and [travel](src/travel.ts) — 240 keyframes, interpolated viewing angles and smooth changes of direction.
- [Nested worlds](src/world/acts.ts) — six local coordinate systems sharing one camera and depth buffer.
- [Renderer](src/world/renderer.ts) — GLSL programs, instanced meshes and blending. Three.js supplies the camera and matrix math.
- [Audio](src/audio/) and [lab](src/lab/) — real-time analysis, the synthetic test signal and A/B comparisons.
- [Controls](src/ui/) — keyboard navigation, tooltips, full screen and wake lock.

### Deployment

[GitHub Actions](https://github.com/MathisBarre/prisme-webgl/actions/workflows/pages.yml) checks pull requests and publishes `dist/` to GitHub Pages after tests and builds pass on `main`. To deploy a fork, select **GitHub Actions** in **Settings → Pages** and update the public URLs in this README, the HTML metadata and `package.json`.

Both web and offline builds include [third-party notices for Three.js, Lucide and Feather](public/NOTICE.txt).
