# 蝶舞轩 · the twin pools and the row behind 七街

A rider approaching north on 青怡路 now looks **across the water to the screens**. In the previous model the tall panels stood along 七街 in front of the pools. The road and both rows of diagonal parking retain their positions.

## Locating the view

[Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227770/427178), the [adjacent tile to the west](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227770/427177) and Wayback editions [239](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/239/19/227770/427178) and [29260](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/29260/19/227770/427178) show the paired pale outlines at the crossroad. There is a wider opening between the diagonally parked cars here. Five apartment sections stand on either side of 青怡路, between 蝶舞七街 and the parallel unnamed lane to its north. The plan and street views together identify which way the recessed corner wings and the ornamental pools face.

- [Fang photo 1](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/26/c4741bae-1f66-4104-bb62-865623ea286f/1400x1050.jpg?t=1) shows the west block from the southeast. The leftmost butterfly is partly behind a car. Three coloured butterflies stand on pale globes along the steps in the pool edge. The flared bowl and openwork butterfly screen lie beyond. The photograph also shows tall palms, a butterfly on each blank wing at different heights and two stacks of windows below the triangular pediment.
- [Photo 4](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/26/102a6091-2d40-40cf-bf49-7e6d395db691/1400x1050.jpg?t=1) shows a corresponding screen and the reversed order of the blank wing, faceted window stack and gable across the road. Count six window levels and look for the exposed condensers beside the corner panes.
- [Photo 3](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/26/68d02553-8de2-483b-9a5b-e62379ef1791/1400x1050.jpg?t=1) and [photo 5](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/26/74f97732-1690-46ea-9e2d-9293cd6788c5/1400x1050.jpg?t=1) show the swept paired balconies and dark rails elsewhere in the same gallery. The [Baidu views at the eastern ends](diewu-corners.md) offer little detail of these interior gardens.

## Reconstruction limits

The two matching rear elevations belong to export indices 1037 and 1048. The model places the pediments over opposing window pairs and leaves the two curved balcony stacks at the centre. Palms rise between the fences and pool edges. The grille is transparent between the bars. Each screen sits at approximately Z 384.5 m and the pool toes reach Z 398.4 m. The stone courses, globe colours, screen proportions, palms and bowl profiles are visual estimates. The full arrangement of the eastern ornaments is partly hidden and repeats the better photographed western side. Water is level in each basin. There is no reliable evidence of running jets.

Compact mode now gives 1037–1041 and 1047–1050 the same entrance planner as 1051 and the full model. The ten stair approaches meet the edge of the unnamed lane 486, with an 18 cm margin to the road. Nearby windows use the shared frames, grilles and condenser models. The exact doorway bays, division of panes, household fittings and repetition of balcony types away from the two photographed corners are estimates. None of the indices are street numbers. The game combines both names under 祈福新邨康怡居 in zone 7. The [six-storey evidence](diewu-evidence.md) explains where the address conventions overlap.

## Checks

Run `node --test tests/diewu-*.test.mjs tests/kangyi-side-parking.test.mjs tests/compact-grounds.test.mjs`. The tests check the apartment shells, stepped rims, transformed ornaments, garden palms and entrance lines against the estate and zone 7 polygons. They also check both rendering profiles against the parked-car envelopes.

Local browser checks used street-height views from (−310, 401) facing northwest and (−314, 401) facing northeast, and an overhead comparison from (−311, 386). With moving traffic disabled and parked vehicles retained, both modes completed both directions on lanes 486 and 487, the stretch of road 85 between stations 405 and 479 m and the ten entrance approaches. Each pass used a 65 cm offset to the right and stopped short of the entrance steps.

## Bowl lip and stepped pedestals

[Inspect the western basin](../index.html#survey/-317.63/390.63/307/-5/46/1.54). The lower right corner of [Fang photo 1](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/26/c4741bae-1f66-4104-bb62-865623ea286f/1400x1050.jpg?t=1) shows raised square blocks across the dish lip and an arch on the moulded neck. A broad ledge sits beneath the two narrower courses under the blue butterfly. Photo 4 in the same gallery shows the opposite screen behind planting. The two photographs are filed under November 2019. The exposure dates, number of blocks, treatment of the hidden faces and matching details on the eastern dish remain uncertain. The model repeats the visible moulding on four sides and uses eight blocks around each lip.

The new [84.4 m walk](../tests/diewu-butterflies.cjs) follows 青怡路 from the unnamed lane 486 to 七街 and back between the two basins. Both profiles completed it with no WebGL error. The six globes retain their curved silhouettes. The small wing inserts and butterfly bodies use a coarser mesh. From [the paired comparison position](../index.html#survey/-312/400/324/0/58/1.73) the full view saved 9,284 triangles at 830 calls and compact saved 1,088 at 774 calls.
