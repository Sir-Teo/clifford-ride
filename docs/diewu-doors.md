# Walk-up entrances in 蝶舞轩 and 康怡居

All 156 mapped walk-up outlines now have a modelled entrance facing a local lane. Each gets a double gate, a grille over green glass, a call panel, paired black lanterns and a short red-tile canopy. The entrance sits under the stair windows. Residents' garden walls end either side of the approach.

The [17 central entrances in 康怡居](kangyi-evidence.md) have a deeper, hipped terracotta roof tucked below the stair landing, diamond gate grilles, stone-clad piers and a paved garden approach. The plaques read 入口 because the numbers are unconfirmed.

## What the pictures show

In [Kangyi photo 3](https://imgwcs2.soufunimg.com/viewimage/house/2019_07/30/032002a6-d31c-4aa6-8824-06271e2ae14d/1400x1050.jpg?t=1), look between the two balcony stacks. A short pitched tile roof sits behind pale square gateposts with black wall lanterns. [Diewu photo 1](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/26/c4741bae-1f66-4104-bb62-865623ea286f/1400x1050.jpg?t=1) shows similar dark fences and pale piers around ground-floor gardens. [Kangyi photo 4](https://imgwcs2.soufunimg.com/viewimage/house/2019_07/30/f200230f-02ee-405a-b989-14f2a733614e/1400x1050.jpg?t=1) shows how little space remains between the rows of parked cars and the buildings.

The design borrows the gate details for the doorway, including moving the lanterns onto the jambs. The model assumes one shared entrance per outline. Door locations, the security grille, glass, fittings and dimensions are estimates. The [district evidence](diewu-evidence.md) gives no individual stair plans or verified building numbers. The game provides exterior scenery only.

## How an entrance fits

1. [The site lookup](../diewu-site.js) supplies the walls facing the nearest suitable lane. Where two wings face that lane, the planner considers both. On [six recessed fronts by 康怡三街](kangyi-north.md), the central slot takes precedence. It leaves the corner bays of long walls free for projecting windows.
2. [The planner](../diewu-doors.js) checks a 2.7 m wide strip against wall segments, including returns on the building itself. It samples distances to road edges and stops paving short of the kerb. The default path extends up to 4.5 m. Where the porch sits inside a 2.2–2.3 m slot, the tested width is 2.08 m. Individually fitted paths reach the kerb, including three roughly 20 m garden paths. The score favours positions near the middle of the wall with level ground and few obstacles.
3. The raised threshold sits at the building's floor level where possible. At 84 downhill entrances the threshold sits lower, leaving the remaining level change inside. One to three steps lead up from a path that follows the terrain. The canopy, lamps and gate follow the threshold.
4. In this export the entrance filter flags 4 generated trees, 76 shrubs and 6 parked cars for omission. All street lamps remain. Other game filters may already exclude some objects. No map records change.

Run `node --test tests/diewu-doors.test.mjs tests/diewu-site.test.mjs`. The checks cover all 156 approaches, sampled clearances to roads, walls and ponds, step heights, mesh orientation and two deliberately obstructed walls. The doors and approaches use fewer than 33,000 triangles in the existing material batches, with no new textures.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
