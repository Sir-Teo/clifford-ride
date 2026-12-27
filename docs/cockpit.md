# The bike from the saddle

Look down while riding to see the brake levers, pivot bolts and adjusters. The cable housings pass between the basket and the stem. The brass bell has a thumb striker. Two bands support the speed display and two stays brace the wire basket. The wrist positions follow the mirrored gloves on the swept handlebar. Six mandarins sit on the basket floor, with three above them.

The shapes take cues from [Shimano’s flat-bar cable adjuster diagram, page 20](https://si.shimano.com/en/pdfs/dm/RBMBR01/DM-RBMBR01-00-ENG.pdf#page=20) and [CatEye’s band and rubber pad mount](https://www.cateye.com/manual/en/CC-SC100B/setup5_bracket.html). The [model](../models.js) is an invented city bike. The cables end at the head tube. Steering, pedalling, bell feedback and the live computer display retain their original controls. The [handlebar controls](../handlebar.js) follow the two-finger layout in [Shimano’s lever assembly drawing](https://dassets.shimano.com/content/dam/global/cg1SHICCycling/final/ev/ev/EV-BL-T4000-3669.pdf). The dimensions and movement are estimates.

Hold **S** or pull down on the screen while riding forwards. The brake blades turn under the index and middle fingers and spring back as pressure eases. The two gloves share a mesh and move independently. Press **Space** or the bell button to move the left thumb and paddle. The spring returns with the second strike after 160 ms. The animation works with sound off.

## The shopping

[Two heads of pak choi](../market-basket.js) fill the left of the basket. The broad stalks, cupped leaves and pale ribs take cues from [NParks’ plant photographs](https://www.nparks.gov.sg/florafaunaweb/flora/6/5/6525). Each leaf has its own curl. The mandarins have dimpled skins and small stem caps. The groceries are an interpretation of the original bike model.

Brake to tip the greens towards the front wheel, then look for them to settle as you stop. A damped spring responds to acceleration, lean and wheel pitch. The lowest stalk stays on the floor as the load rocks. The fruit stays wedged against the wire. Reduced motion keeps the shopping still.

## Rendering check

The bike groups rigid parts sharing a material within each parent. The front wheel spins separately from the steering assembly. The basket contents rotate with the basket. A single draw for the wire material now covers the rim, rods and floor.

| Earlier bike batching study | Before | After |
| --- | ---: | ---: |
| Meshes including the shadow rider | 160 | 33 |
| Triangles across those meshes | 74,114 | 77,346 |
| Draw calls from the rider’s seat | 132 | 22 |

The earlier isolated Chromium comparison used a 1200 × 770 viewport, 62° vertical field of view, eye at (0, 1.6, 0.02), pitch −0.165 radians, level ground and straight bars. The comparison omitted the city, post-processing and shadow pass. Draw counts vary with the camera, and these figures do not establish frame rates.

Run `node tests/handlebar.cjs` with Playwright, `CHROMIUM_PATH` and the game server to check motion from the keyboard and a touch drag in both rendering modes. Run `node --test tests/{cockpit,market-basket}.test.mjs` to check mesh and triangle budgets, the animated parts, basket clearance, spring settling and display updates. The test substitutes a drawing context for the two canvases. Check the materials visually in a WebGL browser.
