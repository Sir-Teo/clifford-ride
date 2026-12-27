# Exit B and the northern approaches

## Street reference

At `#metrob`, ride east with [Shiguanglu Exit B](shiguanglu.md) on the left and the transport centre on the right. The [31 March 2022 photograph](https://commons.wikimedia.org/wiki/File:Exit_B,_Shiguanglu_Station,_Guangzhou_Metro.jpg) gives a clear view of the ribbed incline on one side of the steps, the coloured nosings, three small lights below the sign and the steel bin. Beyond the entrance, the white roadside railing, blue lamp shafts, strips of coloured paving and palm help place the exit in the street. Both quality settings draw these as geometry. No photograph is included in the game.

[The model](../metro-b-approach.js) uses the angle of [way 989257487](https://www.openstreetmap.org/way/989257487) and the separate bearing of the terminal's north wall. The two pavements follow the ground beside the 5.5 m service road. Five ribbed mats line up with the terminal door bays. Three generated parking spaces had centres less than 40 cm outside the road, so a parked car would overhang the lane. The game omits those cars and their markings together.

The number and spacing of lamp posts, railing uprights and stair ribs, the extent of the paving, the door mats and the shape of the planting beds are estimates. This is a street scene based on the opening period. It cannot establish current access or passenger routes.

## At the kerb

At Exit B, look across the stairs to the three green-headed notices behind the right-hand glass in the [opening-day view](https://commons.wikimedia.org/wiki/File:Exit_B,_Shiguanglu_Station,_Guangzhou_Metro.jpg). The new [stone finishes](../metro-finishes.js) separate flecked granite from the interlocking pavement alongside the portal. The two materials use generated 128 × 128 maps. The notice text and layout are illustrative. The [doors opposite](../transport-north.js) now have perimeter frames, handle plates, glass markings and reflections of the nearby pavement and trees. The reflections are procedural and cannot show live traffic.

On the other side of the terminal, the [26 October 2025 CTWiki gallery](https://ctwiki.top/index.php?title=祈福新邨总站) shows two rail heights. The third view, beside the green and white bus, shows a short rail with dark feet next to a white and amber line. The fourth shows a rectangular ribbed service cover near the entrance. Look right from [the eastbound approach](https://teozeng.dev/clifford-ride/#terminal) for the [low rail](../transport-stop.js). The simulated street is narrower at the stop, so its five sections stand just inside the kerb. The dimensions, gaps for boarding, painted bay limits and number of utility plates are estimates. The rail follows the street grade and shares the collision system with the taller median fence.

## Compact landmarks

The following areas now use the same building plans and street details as the full setting. The linked notes give the plans, photographs and estimates behind each model.

- `#terminal` and `#office` connect the [transport centre](transport-roof.md), [hotel entrance](clifford-hotel.md) and [headquarters](office.md) with their pavement, canopies, glazed links, garden and fountain.
- `#busyard` and `#yard` preserve the open spaces under the [platform roofs](oldyard.md) and [vehicle sheds](vehicle-yard.md). The two sheds, terminal and headquarters replace compact shells only where their footprints match.
- `#mingwang` keeps the [podium](mingwang.md), shopfronts, courts and Block 5 lobby. `#wonderland` adds the [mall front](wonderland-front.md) and west elevation to the existing southern approach.

[Compact construction](../north-landmarks.js) shares instanced boxes for near trim, simplifies round sections and limits sign and paving texture sizes. The upper windows at Mingwang have fewer projecting strips and the beds use fewer leaf sprays. The main gate reuses one banner texture along the approach.

Run `node --test tests/northern-approaches.test.mjs tests/metro*.test.mjs tests/transport-*.test.mjs` to check shell matching, roadway clearance, lamp and ramp details, parking, compact texture limits and Mingwang shop and wall continuity.
