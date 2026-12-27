# Laundry balconies

Open **Places → Photo views → Laundry balconies** or use `#laundry`. The 3:4 portrait framing follows the third supplied photograph. No copy of the photograph ships with the game.

## What the photograph establishes

A pale walk-up roof crosses the centre of the view. Beyond it stand pale residential towers with dark window stacks and small open frames at the roof. The near wall has narrow windows, two lines of shirts at different heights, a towel folded over black railings, a stained concrete lintel and at least four outdoor air conditioners. Tree crowns hide most of the lower storeys. The picture gives no reliable street number, compass bearing or count of the lower storeys.

The bright band above the roof and the wisps of thin cloud near the edges follow Photo 3. The game evaluates the cloud pattern from the viewing direction so it stays anchored while looking around. This sky applies to the daylight balcony view. The usual dusk, night and rain controls still work.

## Where the view sits in the model

The camera looks north-northeast across the courtyard of a five-storey pair in [the northern 翠怡居 rows](qinglu-evidence.md). The site's 23.1 m south wall joins outlines 54 and 890 in [the map export](../data/world.json). Its straight roofline and view towards the existing [18-storey 活力花园 towers](huoli-garden.md) make it a plausible setting. **The address and individual towers in the photograph remain unidentified.** The taller block on the right and the gaps between towers differ from the reference. In the simulation, towers 11, 12 and 13 fill the left and centre of the skyline, followed by tower 1 to the right. These numbers refer to the simulated view only.

The [upper-floor photographs and plan notes](huoli-garden.md) show pale walls, clipped windows at both ends of the main elevations, pairs of balconies and open roof frames. Compact mode follows the same twelve ordered outlines and trellis heights as the detailed [Phase I model](../huoli-fronts.js). It combines the overhead slats into a single sheet, and uses flat bays and balcony screens. In full mode the upper windows retain a range of blue-green and pale blind colours at distances where individual room interiors fade. These colours are estimates. The older roof levels and all tower positions are unchanged.

The camera sits roughly 16 m above the courtyard with a 64.8° vertical field of view. The model uses a nominal 83 cm condenser width to estimate the spacing of the window bays, shelf brackets and hanging rails. The two upper storeys project over the existing lower floors. Four units have fan blades, radial surrounds and grilles. The unit between the rails shows a darker rectangular face in Photo 3, modelled as a vented panel. The fifth unit behind the right tree follows the vertical stack. The lower left shelf and hanging line follow the dark rectangular opening and visible loop in the photograph. The type of pipe, grille spacing and depth of the recess are estimates. The 11 garments use folded mesh sections with individual hangers and hems. Their exact number, colours and widths, the courtyard tree positions and the lighting are estimates. The model leaves the ground-floor entrances, collision footprints and tower positions unchanged.

The close view also shows a slim roof cord, bars across the lower left window, curtains and vertical weather marks beneath the ledges. The model adds these in both quality settings. Each courtyard crown blends into groups of smaller, differently lit shoots using the existing garden leaf atlas. The middle canopy reaches just below the hanging clothes, while the right canopy rises past the roof. The branch distribution and leaf shapes are illustrative. The original photograph shows daylight only.

At the photograph’s 959 × 1280 aspect ratio, the camera keeps each of the four visible condenser centres within 20 pixels horizontally and 12 pixels vertically of its estimated position. The lintel and roof centre provide two more alignment checks. Narrower window frames, a higher rail, alternating shirt folds and uneven streaks along the concrete drip edge follow the portrait. The tree crowns still cover part of the towel. These measurements describe this viewpoint, without establishing survey dimensions.

Run `node --test tests/laundry-view.test.mjs` to check the projected roof and visible condensers, the two rails, vent slats, pipe clearances, canopy heights and mesh normals. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
