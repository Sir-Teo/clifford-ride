# 祈福湖 · Island, jetty and recreation grounds

## Evidence and limits

[The project's aerial tracing](../tools/places.py) defines the island, its beach and the clearings on the north and south shores. [The water polygon in the game export](../data/world.json) sets lake level at 18.31 m in game coordinates and excludes the island. [Photo 1](lake-view.md) guided the two shelters visible from the opposite bank. The ground-level uses of several clearings, current condition of the equipment and finishes remain uncertain.

## Island and north bank

Both graphics settings draw [the same recreation areas](../lake-recreation.js). The [island beach](lake-island.md) follows the water cutout and the elevation grid. A line of damp sand runs below the two new parasols. Two roof shapes mark separate shelters among the trees.

A [circular basin](lake-fountain.md) and a curved path replace the tall tiered fountain and coloured domes previously shown on the northwest bank. From [the northern entrance](../index.html#northbank), turn right in the first clearing towards [the circular pavilion](lake-north.md). Its narrow terrace follows the shore with a retaining wall under the lower end of the slope.

## South bank

The [southwest tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227777/427186), [sand clearing](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227777/427187) and [eastern edge](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227777/427188) show a pale circular rim with repeated diagonal lines, a rectangular ochre clearing with a reddish apron, and a rounded end on the east. The [model](../lake-south.js) follows the slope around a ring 17.5 m across centred at (261.28, 837.42). Its seven angled rows represent low planting beds. The sand reaches from around x = 340 to 371. A narrower strip connects it to the path on the west. The entrance faces east from the path.

These forms retain the previous interpretations as a garden and a volleyball court. The planting, lines, post pads and net are estimates. The image does not establish the function of either space. The sagging net and raised ring both stop the bicycle. The promenade rail on the southeast shore moves 4.6 m lakeward beside two projecting terrain ridges and returns to the bank by the red landing.

## The boat landing

The [west tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427189) and [east tile](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227776/427190) from Esri World Imagery show the broad diagonal deck, two narrow crosswalks, fingers on both sides and a separate short landing. The image date is unclear. The [coordinate conversion](../lake-pier.js) uses the same projection as the rest of the map. Measure outward from (557, 789) towards the northwest, with positive lateral distances to the northeast.

| Detail | Estimate in game metres |
| --- | --- |
| Raised deck | 5.0 wide, flaring to 6.64, ending at 41.1 |
| Main riding surface | 0.79 above water |
| Crosswalk centres | 16.45 and 36.66 along the deck |
| Finger centres across both walks | −17.80, −12.18, −6.70, 4.40, 9.75, 15.51 |
| Ends of each finger | 4.6 either side of each walk |

Two height samples underneath the deck held grass above water. Lowering them brings water to the end of the flared neck. The aerial shows open berths where the old model placed 24 boats. The three low pedal boats, cleats, lines, deck grain, post caps and lights in [the marina](../lake-marina.js) are illustrative. The hulls extend 24 cm below the water. Only the main upper deck is open to the rider. The narrower floating sections sit 30 cm lower.

## Compare the banks

Start [at the west fan](../index.html#westfan), [look across the lake](../index.html#lakelookout) and compare [the island beach](../index.html#islandbeach) and [the twin sails](../index.html#sails). Opposite the [west approach](lake-walk.md), inspect [the plaza](../index.html#lakepool), [the three-arch entrance](../index.html#landingarches), [the return along the pier](../index.html#pierwalk) and [the moorings from above](../index.html#marina). Continue to the [round garden](../index.html#ringgarden), [sand court](../index.html#sandcourt), [northwest basin](../index.html#northbasin) and [north pavilion](../index.html#northlanding). These twelve views show the reconstruction. [The original lake view](../index.html#lakeview) follows Photo 1.

From [the plaza](../index.html#lakeplaza), steer along either side of the [pool](lake-plaza.md) and line up with the centre arch. Starting [on the ramp](../index.html#lakepier) puts the bike on that line. Hold W until the rail stops the bike, then S to reverse.

Run `node --test tests/lake*.test.mjs` for geometry, lights and clearances. Run `node tests/lake-pier.cjs` with Playwright and the local server for the ride, rail stops and reverse in both graphics settings. `RIDE_URL` can also point to the standalone file.
