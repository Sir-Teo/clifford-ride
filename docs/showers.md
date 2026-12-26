# Summer rain in Panyu

Try **Rain** (下雨) in the toolbar, **•••** on a narrow screen, or **R** on a keyboard. The scene starts clear. The rain setting stays with you when you move between rides, change language, switch the time of day or go to the map. It resets on reload.

## Local context

[Guangzhou's municipal figures, section 2.2](https://www.gz.gov.cn/gkmlpt/content/9/9758/post_9758695.html) give Panyu a mean annual rainfall of 1,751.5 mm for 1991–2020. About 80% of Guangzhou's annual total falls from April through September. The first part of that season often brings concentrated local rain. A [Pearl River Delta study by Li and colleagues](https://doi.org/10.1029/2021JD035318) also describes an afternoon peak over urban areas.

The game depicts an illustrative summer shower. It does not download a weather feed or estimate current conditions. The preset colours, haze, water depths and speeds are artistic choices. Two seconds bring in the rain and three wet the surface fully. Turning it off clears the sky over two seconds, with patches of standing water shrinking for up to twelve seconds. These durations compress the weather cycle for a short ride.

[Guangzhou transport guidance](https://jtj.gz.gov.cn/jtzt/aqschyjgl/content/post_8218088.html) recommends extra following distance in rain. [Local electric bicycle rules, article 25](https://scjgj.gz.gov.cn/zcfg/dfxfg/content/post_10272230.html) address lower speeds and lights in poor visibility. The simulation uses the following approximations at full wetness.

- Vehicle running lamps and beams come on during rain, independently of the street lamp schedule.
- Cars and buses target 84% of their usual speed and leave another 1.2 m in a queue. Their emergency stop and yielding logic still apply.
- Ambient scooters aim for at most 3.65 m/s. Cruise aims for 4.8 m/s on straight sections instead of 5.6 m/s.
- Manual pedal, steering and braking controls stay unchanged. The game does not simulate skids, hydroplaning or flooding.

## Rendering and sound

The sky has two drifting layers of noise. Direct light fades and the sky contributes more of the illumination. The environment texture updates once when the weather or time preset changes. The main scene is still drawn once. [World-space drops](rain-field.md) and [surface ripples](wet-road.md) fade in close to the rider. The reduced motion setting removes both. The map remains readable without streaks, rain sound or the extra reflection pass. [Rain audio](rain-sound.md) uses the existing sound and pause controls.

The reflection pass borrows the projected ray and reciprocal depth approach described by [McGuire and Mara](https://jcgt.org/published/0003/04/04/). It reads the street shader's water mask from the scene alpha channel and estimates a surface normal from nearby depths. The shader samples the reflected segment up to 22 times on desktop and 14 on touch devices, then refines the first intersection. The extra buffer uses half the scene width and height on desktop and one third on touch devices. The final pass softens the result and blends it only into the wet parts of the street.

Only visible objects can appear in these local reflections. The shader falls back to environmental highlights where rays miss or leave the screen. Thin objects, foreground occlusion, steep slopes and screen edges can leave gaps. Drops use the camera's ground sample. The simulation does not trace individual drops through trees and shelters.

## Reproducible checks

With Playwright installed and a WebGL 2 browser available, serve the project on port 8791. Set `CHROMIUM_PATH` to select the browser.

```sh
node --test tests/showers.test.mjs tests/rain-field.test.mjs
node tests/wet-road.cjs
node tests/wet-reflections.cjs
node tests/rain-field.cjs
node tests/rain-sound.cjs
python3 -B tools/standalone.py /tmp/ride.html
RIDE_HTML=/tmp/ride.html node tests/planner.cjs
```

The reflection test projects a red sign and its mirror image, moves the sign and checks that the image disappears. It also checks both render scales after resizing. The planner test holds the clock and suppresses draw submission while testing a wet guided ride, the mobile menu, bilingual text, reduced motion, map transitions, drying and audio lifecycle.
