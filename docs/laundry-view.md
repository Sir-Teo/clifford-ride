# Laundry balconies

Open **Places → Photo views → Laundry balconies** or use `#laundry`. The 3:4 portrait framing follows the third supplied photograph. No copy of the photograph ships with the game.

## What the photograph establishes

A pale walk-up roof crosses the centre of the view. Beyond it stand pale residential towers with dark window stacks and small open frames at the roof. The near wall has narrow windows, two lines of shirts at different heights, a towel folded over black railings, a stained concrete lintel and at least four outdoor air conditioners. Tree crowns hide most of the lower storeys. The picture gives no reliable street number, compass bearing or count of the lower storeys.

## Where the view sits in the model

The camera looks north-northeast across the courtyard of a five-storey pair in [the northern 翠怡居 rows](qinglu-evidence.md). The site's 23.1 m south wall joins outlines 54 and 890 in [the map export](../data/world.json). Its straight roofline and view towards the existing [18-storey 活力花园 towers](huoli-garden.md) make it a plausible setting. **The address and individual towers in the photograph remain unidentified.** The taller block on the right and the gaps between towers differ from the reference. Compact mode simplifies the distant facades and roof frames.

The camera sits roughly 16 m above the courtyard with a 64.8° vertical field of view. The model uses a nominal 83 cm condenser width to estimate the spacing of the window bays, shelf brackets and hanging rails. The two upper storeys project over the existing lower floors. Five condenser boxes have fan blades, radial surrounds, grilles and pipe returns. The extra lower unit behind the right tree follows the vertical stack. The 11 garments use folded mesh sections with individual hangers and hems. Their exact number, colours and widths, the courtyard tree positions and the lighting are estimates. The model leaves the ground-floor entrances, collision footprints and tower positions unchanged.

Run `node --test tests/laundry-view.test.mjs` to check the projected roof and visible condensers, the two rails, mesh normals and clearances. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
