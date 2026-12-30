# 青怡居 entrance on 青怡路

[Approach from 绿怡南路](../index.html#survey/-307/87/338/1/68/2.32), [inspect the booth](../index.html#survey/-317/73/56/11/69/1.82) or [look south across the painted table](../index.html#survey/-313/46/180/-7/63/1.9).

## Location and evidence

This is a neighbourhood gate inside 祈福新邨. The street views continue from the [internal roundabout](qingyi-south.md) past [一街](qingyi-first.md) towards 福怡路, well behind the [main checkpoint](gate-approach.md). The entire area including the parking changes fits within (−375, 36) to (−296, 95), over 400 m inside the estate outline.

The Baidu metadata for the two views gives 3 May 2017. The panorama origins correspond approximately to (−323.85, 84.74) and (−307.19, 85.35). The blue-grey gate in the other direction serves the opposite side of 绿怡南路.

| Source | Visible detail |
| --- | --- |
| [Looking northeast from the west side](https://map.baidu.com/@12616181.98,2611263.40,19z#panoid=09004800011705030957596149B&panotype=street&heading=43&pitch=0&l=19&tn=B_NORMAL_MAP) | A low [overhanging roof and raised red and white arm](https://mapsv0.bdimg.com/?qt=pdata&pos=3_1&z=5&sid=09004800011705030957596149B&from=PC), [orange mechanism and yellow teeth](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800011705030957596149B&from=PC) behind, opposite a planted island. |
| [Looking northwest from the east side](https://map.baidu.com/@12616200.08,2611262.74,19z#panoid=09004800011705030957576259B&panotype=street&heading=343&pitch=0&l=19&tn=B_NORMAL_MAP) | [Red plaque and white hood](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030957576259B&from=PC) above the south window, second raised arm, open iron leaves, [low hedge and burgundy bed](https://mapsv0.bdimg.com/?qt=pdata&pos=4_14&z=5&sid=09004800011705030957576259B&from=PC). |
| [West along the north kerb](https://map.baidu.com/@12616161.34,2611263.41,19z#panoid=09004800011705030958016959B&panotype=street&heading=0&pitch=-6&l=19&tn=B_NORMAL_MAP) | White parking dividers perpendicular to the road. Cars park nose-in against the garden. |
| Esri Wayback releases [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227766/427178), [45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227766/427178) and [12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227766/427178) | A small separate roof on axis and a transverse yellow double row, north of the booth between the two residential roofs. Imagery dates and present access arrangements are uncertain. |

## Fit and assumptions

Approximate bearings of 46° and 343° to the front window intersect near (−311, 72) in the panorama frame. Registration with the street and aerial roof row varies by several metres. The [model](../qingyi-booth.js) centres the island on the surveyed spine at x = −313.5, with a 3.04 × 3.90 m roof centred at z = 69.6. Its stylised map outline identifies the obstruction at walking scale. The small plaque is left unlettered. Frame widths, rear door, planting, gate hardware and opening angles are estimates. The game shows the open configuration in both modes.

[Road 479](../qingyi-entry.js) retains its two endpoints. Its western riding line skirts the booth, extending the route from 50.40 m to 51.58 m. A separate east opening carries the oncoming scooters. The game reserves this road for bikes and pedestrians. The [local test](../tests/qingyi-entry.test.mjs) traces their positions, exercises the turns and rides the west line in both directions on the mobile map. The change to this line alone lengthens 38 of the 380 directed trips by 1.18 m.

Across the concrete apron both wheel paths cross one 5 cm raised table at z = 52.1. Its height, number of triangles and exact station are estimates. Five previous diagonal parking templates overlapping the booth and apron are replaced by spaces in the north row. The model retains all eight cars involved and leaves gaps between the groups. Spacing, paint limits, occupancy and individual identities are inferred. The two collectible kumquat pots are a game detail moved to the verge beside the table.

### Drainage along 绿怡南路

The 3 May 2017 sequence shows a double inlet [at the rounded corner](https://map.baidu.com/@12616020.91,2611264.85,19z#panoid=09004800011705030958186259B&panotype=street&heading=34&pitch=-20), another [beside the paved walk](https://map.baidu.com/@12616044.55,2611265.22,19z#panoid=09004800011705030958141069B&panotype=street&heading=310&pitch=-22), a [single grate near exposed roots](https://map.baidu.com/@12616098.25,2611263.91,19z#panoid=09004800011705030958078929B&panotype=street&heading=32&pitch=-19) and a [pair across the street](https://map.baidu.com/@12616161.34,2611263.41,19z#panoid=09004800011705030958016959B&panotype=street&heading=179&pitch=-14). Stations 244.5, 256.5, 316.5 and 370.5 m are estimates along road 6. Where the street widens, grates follow the [outer parking kerb](qingyi-verge.md). Gaps, setbacks from parking and the other evenly spaced inlets are inferred. [Surface checks](../tests/drains.test.mjs) trace all four corners of each grate on both meshes.

### Looking north past the island

[Face both raised arms](../index.html#survey/-313.5/76/0/1/69/1.72). The [west camera](https://mapsv0.bdimg.com/?qt=pdata&pos=3_1&z=5&sid=09004800011705030957596149B&from=PC) shows short red rectangles inset from the white edges of the barrier and a narrow conduit descending from the eave beside a projecting hood. The [east camera](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030957576259B&from=PC) shows the other arm and two small dark points beside the front window. The four patches on each face, the fittings under the eaves and the treatment on the hidden sides are estimates.

Each arm now uses a continuous white bar with flat red markings. With the new fittings, the view saved 112 triangles on each profile. Draw counts stayed at 1,106 in full Chromium and 346 in compact WebKit. Both completed a 54 m circuit north through the west opening and south through the east opening.

### Booth garden curb

[Look northeast from the apron](../index.html#survey/-317.8/76.4/33/3/54/1.91). The 3 May 2017 [east view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030957576259B&from=PC) shows the low pale curb projecting below a bright clipped hedge and taller burgundy leaves. The [west view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_1&z=5&sid=09004800011705030957596149B&from=PC) places the planter in front of the booth beside the orange arm housing. The curve and 12.5 cm of exposed height are estimates.

The [curb checks](../tests/qingyi-entry.test.mjs) verify 13 mitred joints on the graded apron. The exterior and cap use 52 triangles, saving 104 in both profiles. At the linked view draw counts stayed at 1,381 in Chromium and 1,303 in compact WebKit. Both completed the [69.45 m walk](../tests/qingyi-booth.cjs) along the two paths around the booth and through the gates with less than 1.51 cm of vertical change per tick and no WebGL errors.
