# District D in the ride

Open [the 3D viewer](../dqu.html) on the local server to inspect the D区 models. The viewer and the ride use the same geometry, façade materials, entrances and fittings. The viewer isolates each section on a small terrain sample, with adjustable light and a camera that can orbit the building. It shows party walls that the adjacent building normally covers. The viewer uses studio lighting and a local light over the gate. Shadows, exposure and the surrounding scene differ in the ride.

## What is reconstructed

The [photographic review](dqu-evidence.md) compares street signs, balcony elevations, sales and housing counts. The model uses four storeys except at [20 sections by 福临路](dqu-courts.md), [25 by the park](dqu-park.md), [eight across 福宁路](dqu-funing.md) and [22 near the nursery](dqu-nursery.md), where the street views support three. The 3.1 m floor interval, rooftop equipment and individual finishes are estimates. The model retains the original 300 map records and makes 249 roof sections from them. [Sixteen more estimated sections](dqu-south.md) bring the total to 265. On the southern side, 102 narrow outlines form 51 likely pairs. There is no definitive register of staircases. Two numbered plates in a photograph can refer to a shared entry. The plates here use neighbourhood names because the individual addresses cannot be verified.

- The [site model](dqu-site.md) checks each edge before adding doors or air conditioners. It leaves solid party walls and places drainpipes, condenser stacks, weather marks and vents on exposed end walls. The white returns facing the park retain the photographed plain finish.
- [Garden walls and gates](dqu-doors.md) fit the terrain. The 271 entrances include 257 fenced gardens and 14 shallower porches. The paths continue to the pavement where space allows.
- [Front and rear façades](../dqu-elevation.js) have 8,417 recessed openings. The sill, jambs and soffit meet the inset glass. Beside the stair are solid balcony fronts, narrow railings, drying racks and [potted plants](../dqu-plants.js). Some balconies have been modelled with sliding enclosures. On four-storey buildings, the fourth level has shallower platforms with a mix of covered and open terraces. The roof has drainage grates, a stair head and occasional shade frames. Planting, additions and pot colours vary by record.
- The numbered outlines correspond to the [export](footprint-sources.md). A search for a record brings up the shared section when the record belongs to a pair. Add a fragment such as `#1211` to the viewer URL to open that section.

## Looking through a window

The ride already traced the camera ray to the walls of a virtual room. The new [room layers](../room-layers.js) add an original sheet with eight back walls and eight corresponding foreground layers, shared across residential façade materials. They include bookcases, sofas, lamps, framed pictures and plants. Objects at the nearer depth move against the back wall as the viewer moves. Curtains remain in front. The extra layers fade between 50 and 85 metres. The rooms are illustrative and cannot be entered.

The methods draw on Joost van Dongen’s [Interior Mapping paper](https://www.proun-game.com/Oogst3D/CODING/InteriorMapping/InteriorMapping.pdf) and James Answer’s [discussion of a second depth layer](https://answer.cc/dual-depth-parallax-interior-mapping/). No third-party room images or interiors of residents’ homes are used.

## Checks

Run `node --test tests/dqu-*.test.mjs` for site, opening, roof, clearance and mesh checks. For the downloadable study use the following commands with Playwright and Chromium installed.

```sh
python3 -B tools/standalone.py --district-d /tmp/dqu.html
CHROMIUM_PATH=/usr/bin/chromium node tests/dqu-viewer.cjs /tmp/dqu.html
```

The offline browser test builds each of the 265 models, checks the record count, visits the five cameras, switches lighting and uses the map at phone width. With the local server on port 8791, `CHROMIUM_PATH=/usr/bin/chromium node tests/buildings.cjs` checks all building batches in the ride.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
