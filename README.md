# 3D Walkthroughs

**Six short 3D films, drawn live in your browser.** Four buildings, a computer chip and the power grid, each explained in about a minute. None of them is a video: pause anywhere and look around.

### [See All Six](https://mannp09.github.io/3d-walkthroughs/)

![The six walkthroughs: Lotus Temple, Laxmi Vilas Palace, Kailasa Temple, Chand Baori Stepwell, How A Chip Is Made and How The Light Turns On](preview.jpg)

| Walkthrough | What you see | Length |
|---|---|---|
| [Lotus Temple](https://mannp09.github.io/3d-walkthroughs/lotus-temple/) | One petal becomes twenty seven, then a hall, nine pools and a garden | 1:09 |
| [Laxmi Vilas Palace](https://mannp09.github.io/3d-walkthroughs/laxmi-vilas-palace/) | A palace goes up from an empty field, from its walls to its tower | 1:08 |
| [Kailasa Temple](https://mannp09.github.io/3d-walkthroughs/kailasa-temple/) | A temple cut out of one cliff, from the top down | 1:17 |
| [Chand Baori Stepwell](https://mannp09.github.io/3d-walkthroughs/chand-baori-stepwell/) | A plain well becomes thirteen levels and about 3,500 steps | 1:26 |
| [How A Chip Is Made](https://mannp09.github.io/3d-walkthroughs/how-a-chip-is-made/) | Sand, to a wafer, to the streets inside a chip | 1:31 |
| [How The Light Turns On](https://mannp09.github.io/3d-walkthroughs/how-the-light-turns-on/) | From a light switch back to the power plant, and home again | 1:30 |

## Controls

| Do this | To |
|---|---|
| Space or K, or tap the picture | Play or pause |
| Left, Right | Back or forward three seconds |
| Drag the bar | Go to any second |
| Drag the picture while paused | Look around |
| Scroll or pinch while paused | Come closer |

There are buttons for the words on screen, the sound and full screen.

## How It Works

- **Any second can be drawn at any time.** `build(t)` sets the whole scene for second `t` and remembers nothing, so you can jump around freely.
- **Moments hang on words.** A shot asks when a word is spoken, like `w(8, 'bridge')`, instead of using a typed time. If the recording changes, the film moves with it.
- **No models and no image files in the scenes.** Every petal, arch, stair and tree is built in code. Stone, marble, water and cloth are small shaders.
- **The temple is built once, then buried.** In Kailasa the finished temple stands inside the rock and the rock level drops.
- **The palace is already there.** Every wall, window and shadow is cut off at one height, and raising that number builds it.
- **It loads before it plays.** Each scene is drawn once behind the title, so nothing stutters halfway. If a device falls behind, the picture gets a little softer instead of slower.

```
index.html       the gallery
shared/          the player, shapes, sounds and styles
<walkthrough>/   film.js is the timeline, the other files are what it shows
vendor/three/    three.js
```

The Lotus Temple came first, so it carries its own player, shapes and sounds.

## What Is Real

Sizes are close, not exact. They are drawn by eye from photos and published numbers, not from plans.

| Walkthrough | Sources | Made up or simplified |
|---|---|---|
| Lotus Temple | [Wikipedia](https://en.wikipedia.org/wiki/Lotus_Temple), [ArchEyes](https://archeyes.com/lotus-temple-fariborz-sahba/), [World Architecture](https://worldarchitecture.org/articles/cvcmg/lotus-temple-a-symbol-of-excellence-in-modern-indian-architecture.html) | The order the petals go up |
| Laxmi Vilas Palace | [The National](https://www.thenationalnews.com/weekend/2023/09/22/inside-vadodaras-lakshmi-vilas-palace-once-the-largest-private-dwelling-in-the-world), [Wikipedia](https://en.wikipedia.org/wiki/Lakshmi_Vilas_Palace,_Vadodara) | The order the parts go up, the rooms and the gardens |
| Kailasa Temple | [Wikipedia](https://en.wikipedia.org/wiki/Kailasa_temple,_Ellora) | The exact carving, the rope hoists and the hill of rock. The 200,000 tons is one estimate |
| Chand Baori Stepwell | [Wikipedia](https://en.wikipedia.org/wiki/Chand_Baori) | The rooms, and the lamps at the end |
| How A Chip Is Made | [ASML](https://www.asml.com/en/news/stories/2021/semiconductor-manufacturing-process-steps) | Scale and speed. The light drawn violet cannot be seen by eye |
| How The Light Turns On | [U.S. Energy Information Administration](https://www.eia.gov/energyexplained/electricity/delivery-to-consumers.php) | Scale. The breaker panel is left out |

## Run It

```sh
git clone https://github.com/mannp09/3d-walkthroughs.git
cd 3d-walkthroughs
npx serve .
npm test
```

Plain JavaScript modules and [three.js](https://threejs.org), which is included. No framework, no build step, and nothing is loaded from anywhere else.

## License

Code is [MIT](LICENSE) © Mann Patel. three.js is [MIT](vendor/three/LICENSE). The Manrope typeface is under the [SIL Open Font License](fonts/OFL.txt). The narration is an original script read by a computer voice.
