# 学院路 and Clifford School on foot

Tap the minimap or press **E** on 学院路 or inside the school. Pick a thumbnail to start walking there. The road tab follows 学院路 from north to south. Grounds and Rooms put nearby stops and related rooms first. [Open Day](school-open-day.md) follows the room numbers and highlights your floor inside 国际楼.

| Walk | What to look for |
| --- | --- |
| [鸿福路口](https://teozeng.dev/clifford-ride/#xueyuan/hongfu) to [the garage](https://teozeng.dev/clifford-ride/#xueyuan/parked) | Follow the clipped hedge south. Look across the road at the school garage, then back at the white canopy. |
| [十六街](https://teozeng.dev/clifford-ride/#xueyuan/sixteen) to [the main gate](https://teozeng.dev/clifford-ride/#xueyuan/facade) | Stop at the [west railings](https://teozeng.dev/clifford-ride/#xueyuan/rail) to see the small blue bicycle. From the west pavement at the main gate, the Chinese and English names frame the lawn. From [inside the gate](https://teozeng.dev/clifford-ride/#campus/gate) the west sun falls through the trees. |
| [The lawn](https://teozeng.dev/clifford-ride/#walkschool) to the classroom | The pale tiles lead up two risers into Lower Elementary. The door is part of the same scene. Continue down the reading gallery to the yard. The [other rooms](school-tour.md) open as you walk up to their doors. Follow the compass to walk back through the same doors. |
| [Covered walk](https://teozeng.dev/clifford-ride/?time=night#campus/arcade) to the pitches | Twenty-one dome lights follow the crossbeams between the columns. Try the [pool](https://teozeng.dev/clifford-ride/#campus/pool) and [track](https://teozeng.dev/clifford-ride/?time=night#campus/track) in cooler light. |
| [The zebra](https://teozeng.dev/clifford-ride/#xueyuan/crossing) to [the lake approach](https://teozeng.dev/clifford-ride/#xueyuan/lakeside) | The planting changes from hedge and tree beds to palms. Look west from the [翠湖居 junction](https://teozeng.dev/clifford-ride/#xueyuan/cuihu) at the staggered house fronts. |

The directory loads one WebP sheet per tab. Each preview uses 256 × 144 pixels. [Rebuild the sheets](../tools/campus-gallery.cjs) after changing the order of the starts. The [directory check](../tests/campus-art.cjs) verifies the sheet dimensions and the position of each frame on desktop and mobile.

## Camera

On foot, indoors or outside, tap the camera icon or press **P**. Drag or use the arrows to aim. Use **+** and **−** or the scroll wheel to change magnification. Tap the time and rain controls or press **T** and **R**. The shutter or **Enter** saves the rendered view as a PNG at the current drawing resolution. The picture stays on the device. **Esc**, **P** or **×** returns to the previous walking direction. Time and weather carry over.

The [Rooms directory](school-tour.md#reference-viewpoints) starts you inside each doorway. In a room, use the camera chevrons or the bracket keys to choose a preset. Closing the camera keeps you in the same aisle.

Five outdoor starts offer a preset angle if you open the camera before walking or turning. The [skylights, garden path and courtyard](campus-grounds.md#four-photographs) follow three supplied photos. [Gate 5 on foot](https://teozeng.dev/clifford-ride/#campus/wicket) and [the pergolas](https://teozeng.dev/clifford-ride/#campus/bend) show close details from [public sources](wechat-sources.md).

## Evidence and interpretation

The [road notes](xueyuan-road.md) identify the imagery behind the 960 m corridor. The [campus guide](campus-grounds.md) and [exterior notes](academy-exteriors.md) distinguish photographed features from fitted shapes. The 19 street starts and 55 grounds starts are camera choices. The entrance through Lower Elementary is a gameplay connection. The 28 room scenes, 15 Open Day classroom starts and their links do not establish a complete floor plan.

The afternoon light, window brightness, lamp colours, windfall and people are artistic choices. The game uses the modeled tree positions for leaf motion and shade. The covered walk and portico lights follow the modeled soffits. A small light map extends warm spill onto paving and cooler light across the athletics deck. No measurements of nighttime illumination were available. The walkers follow the centre paving, covered walk and lanes on the raised track. Their paths and appearance are fictional.

## Checks

The [directory renderer](../tools/campus-gallery.cjs) captures the game with the player hidden. It creates a WebP sheet for each tab, fetched on demand. Run it from the project root with Playwright against the source server after changing a start, room or directory order. The [browser checks](../tests/campus-art.cjs) exercise both pavements, the directory crops, camera export and return from rain at night. The [campus walk](../tests/campus-walk.cjs) goes through the classroom door in both directions. Its long route isolates the walking surface by pausing moving traffic for that check.
