# The walk-ups at 蝶舞轩 and 康怡居

Open [the first street](../index.html#kangyi). Follow the streets north to 蝶舞七街, cross the row with the butterfly fountains and look up towards 蝶舞十街. The blank ends with butterflies, triangular pediments and shallow tiled caps mark the northern rows. The game keeps the map's single zone name for both groups.

## How the site determines the façades

[Site selection](../diewu-site.js) uses 156 of the 160 unnamed six-storey records inside the export's zone 7 for walk-ups. The [northern pair](diewu-ends.md) and [southern pair](kangyi-ends.md) of louvred buildings have separate profiles based on street views. The game treats the 68 outlines north of 蝶舞七街 as 蝶舞轩 and the 92 to the south as 康怡居. Eight of the northern buildings were beyond the previous decoration limit. The [source comparison](diewu-evidence.md) discusses the shared name at the entrance and overlapping usage along the street.

| Plan in the game | Count | What changes on the wall |
| --- | ---: | --- |
| Twin wings | 45 | A short recessed entrance side can face a lane. The other side has a long wall with a pair of central balconies. |
| Shallow notches | 43 | Two narrow blank end walls flank each notch. |
| Deep notches | 41 | The balcony and corner windows project from the long walls. Narrow recesses take simpler windows. |
| Wide notches | 27 | Wider central balcony pairs have a pale divider. Four blocks turn with 康怡径. |
| Nearly rectangular | 2 | The end walls follow the mapped outline. |

The [elevation plan](../diewu-elevation.js) uses metres along each wall. It reserves a single [shared stair](diewu-doors.md) per footprint, with a break in the garden fence. The other wall cells receive windows, a six-storey projecting bay, balconies or blank plaster. The window texture uses three rows twice with independent lighting per room. The texture row with the painted ground-floor door is excluded. Black curved rails use a repeated wrought-iron pattern. Modelled drying racks support the laundry.

The [2019 photographs](diewu-evidence.md) show representative details. The roof shapes, number and placement of butterflies, balcony widths, window repeats, gates and floor heights remain estimates. The game uses a 3.1 m storey height, a 1 m parapet and six floors on the 156 walk-ups. The 160 OSM tags still say four. These records remain in the [review](floor-review.md) until the buildings can be checked individually. The export retains the existing seven-metre shift north and road trimming. The ride provides exterior views only.

The [southern blocks](kangyi-evidence.md) have individually cut roof decks and inner parapets. On the 17 centred fronts, the roof steps down over the glazed stair and separate bowed balcony stacks run to either side. Storeys and stair positions still follow the assumptions above.

## Repeat the checks

Run `node --test tests/diewu-*.test.mjs tests/kangyi-*.test.mjs` to check the pinned records, lane selection, stairs, approach clearance, vertical window alignment and balcony projections. With the [local server](../README.md#run-locally) running, `CHROMIUM_PATH=/usr/bin/chromium node tests/buildings.cjs /tmp/buildings` checks the final collision walls against all 156 walk-up approach paths and renders both neighbourhoods with the game's materials.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
