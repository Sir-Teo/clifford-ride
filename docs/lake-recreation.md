# 祈福湖 · Island, jetty and recreation grounds

## Evidence and limits

[The project's aerial tracing](../tools/places.py) defines the island, its beach and the clearings on the north and south shores. [The water polygon in the game export](../data/world.json) sets lake level at 18.31 m in game coordinates and excludes the island. [Photo 1](lake-view.md) guided the two shelters visible from the opposite bank. The beach umbrellas, 24 pedal boats, six pairs of fingers, two island pavilions, wading pool, volleyball court, garden and small shore buildings follow the earlier full-detail model. The aerial outlines alone do not establish their use, current condition, number or finish.

## What changed

Both graphics settings now draw [the same recreation areas](../lake-recreation.js). The beach surface follows the island outline and the diagonals of the elevation grid. Sand slopes into the water at its outer edge. The shelters have foundations fitted to the slope. A level basin contains the two-tier fountain and five coloured domes in the northern clearing. The southeast rail moves up to 4.6 m lakeward beside two protruding terrain ridges, then returns to the bank at the red landing.

[The jetty](../lake-marina.js) keeps the diagonal from the existing landing towards (527, 759). The first 12 m of this line cross a shallow shelf where the terrain reaches above the water. The first finger now starts 16.5 m out. The hulls extend 24 cm below the water and face along the fingers. Colours follow the original palette. Seat layout, canopy shape, pier planking and post sizes are estimates. The boats remain moored and the water shader omits individual boat reflections. No new route across the lake is implied.

Run `node --test tests/lake-recreation.test.mjs` to check berth clearance, waterline intersections, the fit of the beach to the terrain and the shared layout in the two graphics settings.
