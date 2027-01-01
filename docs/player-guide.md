# Controls and graphics

[Play Qifu](https://teozeng.dev/clifford-ride/) · [Documentation](README.md)

## Starting, the map and the menu

A plain visit opens on the estate map. Drag, pinch or scroll to move around it. Tap inside the lit boundary to drop a pin. It moves to the nearest street or path. The arrow keys move the pin and **Enter** sets off. Places are grouped by neighbourhood and can be searched in both languages. You can choose before the streets have finished loading. Links with a location skip this screen.

Press **M**, **Escape** or the menu button for the larger map. Choose a place to go there at once, or set it as a destination. The route follows streets open to cars and appears on both maps. It is worked out again if you stray more than 45 m. The menu also has residents, time and rain, photo views, walking routes, language, sound, graphics and the controls.

While you play, the street name fades after a few seconds and the rest fades when nothing is happening. Any input brings it back. Pale squares on the small map are parked cars and teal marks the last car you drove. A gamepad with the standard layout works throughout.

The portraits are drawings of invented people. Roofs over about six floors are sand coloured on the map. Land outside the estate is dimmed.

## Driving

[Drive south on 学院路](https://teozeng.dev/clifford-ride/#drive). Use **W** to accelerate, **S** to brake and reverse, **A / D** to steer and **Space** for the handbrake. The arrow keys also work. Drag to look around. On a phone steer with your left thumb and use the pedals on the right. Press **F** or tap **Exit car** to park and step out.

Walk up to a parked or passing car and **click or tap the car itself**. You can also face it and press **F** or tap **Get in**. A moving car keeps its speed. You can [try switching cars in 海晴居](https://teozeng.dev/clifford-ride/#bike/-622.4/251.64/1.57). The last car you drove appears on the minimap. Others stay where you left them until you reload. **F**, or **Drive from here** in the menu, starts you on a nearby road if no car is in reach. The [drivable fleet](car-entry.md) includes the [covered pickup on 绿怡十七街](https://teozeng.dev/clifford-ride/#bike/12/-557/-2.4). Buses, scooters, large commercial trucks, utility carts and roof displays are excluded.

## Walking

Use **W A S D** to move and drag or use the arrow keys to look around. Walk at 2.2 m/s or hold **Shift** to sprint. Press **Space** to jump. On a phone, drag on the left to move and on the right to look. A short thumb movement gives you finer control at doorways. Hold **Run** to sprint, or tap it to keep running until you let go of the stick. Release movement to stop immediately. The camera pulls back slightly during a sprint unless reduced motion is on. It moves closer when an obstacle would block your view.

- From the aerial view, pick one of the 20 starts in **Places** or move the map over a street and choose **Walk here**. Street bookmarks place you at a fixed starting point, facing along the road. See the [estate guide](estate-guide.md) for routes by neighborhood.
- Select **Mall and towers** (祈福缤纷世界) in **Places** for the shopping centre. Follow 福华路 north under the bridge to the flower lights. The separate **Clifford Wonderland** pin (祈福水上世界) points to the water park across the road.
- Use W A S D to walk, Shift to run, M for the map, V to switch between the street and aerial views, T for lighting and Escape to pause.
- Press **R**, or open **Time and weather** in the menu, to start a summer shower at any time of day. Try 学院路 at night, then switch the rain off to see the road dry. Reduced motion keeps the changing light and wet streets while hiding drops and ripple animation.
- Watch people cross at the zebra markings on 学院路. Release the movement keys or the joystick to stop.
- Look for helmeted scooter riders near the crossings. They lean through turns, slow down at night and wait for walkers.
- Watch for **brake lights** when cars, buses and scooters slow or queue. At night, watch the low beams turn with traffic and the red glow on the road behind a braking car. Look for the old 祈福新邨 destination on the red 312 bus and the red-and-white bands on Shiguanglu’s glass entrances.
- Listen with headphones as traffic passes. Drag to look around and hear the direction change. At the lake, turn to hear the [water along the bank](neighbourhood-sound.md). Try switching from morning to night under the trees in 千色园. Pause to switch sound on or off.
- Walk over the painted speed humps and look for the dotted yellow tiles at crossing ends.
- Discoveries are saved locally as you explore, without interrupting the view. Streets and access are approximate. This is a game.

## Finding places and using the map

Choose **2D** for the [street map](https://teozeng.dev/clifford-ride/?quality=explore). Search in English or Chinese, tap a place, or drag the pin over any street. Pinch or use the scroll wheel to zoom. The green arrow marks your starting point when the pin is off the road. **3D walk** starts on the nearest suitable street or a mapped approach, such as the path through 千色园. **3D** opens a movable aerial view over the pin.

Search **Photo views** or **实景视角** for the twelve modelled viewpoints, including the No. 2 gate, courtyard, balconies and the phone panorama. Tap the camera beside the location name. Tap the scene to hide or restore the controls. The hedge walk and laundry balconies have approximate locations. **2D** brings you back to the camera position.

Zoom to street level for camera symbols, or search for a landmark in English or Chinese. The map also indexes 208 model viewpoints in 16 groups. Try **Twin sails** or **双帆亭** on the south shore of Clifford Lake. The camera looks back from the water. Either walk button starts you on the pavement by the entrance. Head north for 64 metres to reach the rail.

**Fly** opens the 3D aerial view. Use **Back** to return to your position. **2D** opens the searchable street map. On a keyboard, use the arrow keys, + and − to explore the map, / to search and R to walk. The route icon opens the route planner.

The street map also works without WebGL. Choose **2D walk** and move by dragging, with WASD or with the arrow keys. Drag farther or hold Shift to run. **End walk** returns to exploration and **3D walk** switches to street level. The 2D view uses mapped roads and paths without traffic simulation. Local development needs no build step.

## Graphics and mobile devices

See the [Pages performance measurements](ride-performance.md) for download sizes, street rendering costs and how to reproduce the checks. Compact mode keeps the same detail distances and filters bright speckles on leaves and railings when frame times allow.

Open the [3D overview](https://teozeng.dev/clifford-ride/#overview) for automatic graphics settings. [Compact 3D](https://teozeng.dev/clifford-ride/?quality=compact) is the default on phones, tablets and devices using data saver. It also starts on computers when the browser reports up to 8 GB of memory or withholds that information. This mode keeps the street network, building outlines and both detailed rows on 十八街. It uses the eight textured cars nearby with a half-resolution atlas, switching to simpler bodies beyond 38 m for parked cars. Data saver, interrupted full startup and devices without HDR use the built-in fleet. Compact mode uses simpler scooters, people and façades, reduces vegetation, omits some landmarks and street furniture, and skips bloom and wet-road reflections. The lake reflects visible scenery in both modes on HDR devices. HDR-capable compact devices render ambient occlusion at one third of each screen dimension. Both 3D modes adjust resolution while walking.

The map avoids loading Three.js, meshes or texture assets. A walk launched from the map uses compact graphics. On iPhone and iPad even a full-detail link stays in compact mode. A failed compact launch from a street map pin can recover to that pin. Opening the home link always starts on the estate map and continues in 3D on a WebGL 2 device, including after an interrupted session.

On supported desktops choose **Settings** in the menu to switch graphics modes. This restarts the game. The [full-detail gate view](https://teozeng.dev/clifford-ride/?quality=full#no2) requires substantial memory and a compatible GPU. If the browser loses its graphics context, **Open compact ride** reloads the same link with lighter settings.

[Walking routes](https://teozeng.dev/clifford-ride/?quality=map) runs without WebGL, 3D models or textures. Choose two places and press **Play route** or drag the elevation chart. A dot traces the route on the elevation map. Use **Return to 3D** to try compact mode. The home link opens the estate map.

## District D viewer

Open [dqu.html](https://teozeng.dev/clifford-ride/dqu.html) on the same server to rotate, zoom and switch between five viewpoints and three lighting conditions. Choose among 265 sections, including [16 estimated entrances on the southern streets](dqu-south.md). [The model notes](dqu-model.md) explain how the 300 original outlines were interpreted. Build the standalone study with `python3 -B tools/standalone.py --district-d district-d.html`.
