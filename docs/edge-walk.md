# 毓正小学 north pavement and the west bend

Road 1049 skirts the [school and care home](yuzheng-evidence.md) before meeting the bend on road 20. This pass changes through pedestrians on 1049 alone. No roads or buildings were added beyond the estate boundary.

Compare the [straight section](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227764/427164), [opening towards the court](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227764/427165) and [tree cover near the bend](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227764/427166) with Esri's 2022 Wayback release [at the opening](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227764/427165) and [along the bend](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227764/427166). The year is a release date. The canopies hide the exact pavement edge. The [historical booth views](west-checkpoint.md) show road 20 farther south and cannot establish this width.

The game uses east and south metres from 113.3230° E, 22.9652° N. Those positions fall near Web Mercator zoom 19 row 227764, columns 427161 through 427167. The existing centreline controls the fit. Both footways follow a 5 m offset, 1.2 m beyond the modelled kerb, with a 3.5 cm stagger for pairs. These distances are estimates from the available space between the carriageway and roadside objects. The two directions reuse one constant profile with no new geometry.

The full desktop sweep previously reported 514 blocked samples, while the compact scene cleared the same route. With the change each profile cleared 45,960 samples, checking walkers and conversation partners every 10 cm on both sides and in both directions at a 32 cm radius, stopping 5 m short of each end. The test excludes turns into other roads and moving traffic.

## Coaches passing the last bays

The game road runs east from the [western blocks](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227764/427162) past the [north frontage](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227764/427164) towards the [tree-covered return](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227764/427166). Aerial images give the approach direction. They cannot resolve the occupied bays or the paths of turning coaches. Both are estimates.

At station 177, the coach tails passed within 2.84 cm in the earlier replay. The [new lane targets](../parking-lanes.js) move the coaches 7 cm apart on each side of the centreline through that bend. Farther east the westbound coach moves out first. Eastbound traffic holds its line an extra 40 cm along the road before easing out beyond the last car. The 21 parked vehicles, kerbs and walking paths stay in place.

In the [opposing traffic replay](../tests/estate-oncoming.cjs) the minimum separation between moving vehicles at 177 reached 16.83 cm, with 12.77 cm to the nearest parked body. The same replay sampled at 14, 170, 177, 180, 249, 258, 350, 357 and 378 m produced 108 passes in each profile. The lowest moving and parked gaps in this extended sample were 12.3 cm and 11.3 cm. These are simulated body clearances, with straight-through plans and three speed pairs.

The [bay test](../tests/yuzheng-bays.cjs) boards all 21 cars from the pavement, pulls out, brakes on road 1049 and exits with moving traffic paused. Both compact WebKit and desktop Chromium completed all departures. The lane change adds no geometry.
