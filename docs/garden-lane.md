# 绿怡花园十八街

[Look east from the courtyard](https://teozeng.dev/clifford-ride/#garden) or open `/#garden` on a local server. Use the lighting control to see the gate lamps at night. **Full map** returns to the estate overview and ride planner. The garden view is an illustration. It should not be used for directions or property identification.

## Placement

The game map includes the centrelines of 绿怡花园十七街, 十八街 and 十九街 west of 学院路. [The layout script](../tools/layout.py) fills strips between roads when their spacing is greater than 27 and less than 58 metres. Both gaps here are about 60 m. This left a rectangle without villas in the export. A first pass added 24 homes by hand. That still left a gap near 十六街, inconsistent counts in the middle and no broad southern rows.

A [wider aerial comparison](neighbourhood-review.md) showed a repeating pattern down to 九街 followed by a change in roof width. [The local model](../garden-lane.js) now replaces the original 49 terrace records and their yard treatments at runtime. Eighteen rows of six narrow villas and seven rows of four wider villas make 136 roof footprints. The mapped streets constrain the spacing. Wider villas include a room on each side of the entry. The roof count cannot be used to infer the number of residences.

Oblique views along 学院路 informed the six-house rhythm, staggered rooflines, planting and relationship to the school. The gate of 绿怡花园18街2号 faces east toward 学院路. Its inferred position is near the eastern end of 十八街, on the north side. The exact plot, floor plan, roof dimensions, finishes, signs and nearby parking are estimates. The photographs are not redistributed.

## Visible details

* Each [villa](../garden-villa.js) has three levels, a projecting glazed bay, two hipped tiled roofs, shaded windows, balconies and an entrance. The corner house turns to face east. Room details vary with the viewing angle and time of day.
* Peach tiles lead to a [two-leaf gate](../garden-gate.js) with a raised crown, curled ironwork, brass flowers and handles. Tiled piers support two globe lights. A hand basin faces the paving. [The beds](../garden-plants.js) include low borders, shrubs, palms and terracotta planters.
* The blue street blade and number plaque face their respective readers. Four parked cars including a white SUV and a yellow people carrier sit inside the boundary railings. The game omits old parking pads that crossed the new walls or bays.
* [Across 学院路](school-garage.md), an elevated running track and striped football pitch overlook the garage. The green turf is rendered on the deck itself. The ground-level sports fields use the terrain underneath.

## Verification

Run `node --test tests/garden-*.test.mjs tests/school-garage.test.mjs` for the footprint, roof, clearance, plate orientation, gate, vegetation and school checks. With Playwright and the local server running, `node tests/buildings.cjs` also exercises the WebGL batches and checks for exactly one labelled villa. The raw 5,785-record footprint export remains available for comparison. The 49 replaced outlines and their parking pads are hidden in the ride.
