# 蝶舞十街 · the four sections west of 青怡路

The northern gardens between the planted strip and 青怡路 have four distinct façades. The two middle buildings have **a pair of projecting green window stacks on each side of two balconies**. The regular spacing rule gave each of them a single balcony stack and a row of flat windows. Both graphics modes now reproduce the paired stacks.

## Matching streets and roofs

[Esri Wayback 45134, west tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227766/427176) and the [east tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227766/427177) show the small twin plan, two similar deeper sections and a longer section beside the drive. Their south edges continue onto the [next row](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227767/427177). The [four sections across 青怡路](diewu-ten.md) share the smaller twin plan.

The following southward Baidu views run west to east in May 2017. The positions in metres identify the cameras. The numbers identify the existing export rings, with no inferred street numbers.

| Roof | Camera positions and details |
| --- | --- |
| 1106 | From [−429.63, 83.70](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800011705030958112259B&from=PC) the outer stack has angled corners and pale framing. The [next view at −413.06, 83.90](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800011705030958092689B&from=PC) shows the inner edge and the trees between buildings. |
| 1079 | At [−400.87, 84.26](https://mapsv0.bdimg.com/?qt=pdata&pos=3_7&z=5&sid=09004800011705030958078929B&from=PC) and [−388.23, 84.57](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800011705030958065199B&from=PC) the deck lips curve outward, railings carry plants, and there are paired windows on the returns with individual projecting sills. |
| 1080 | The [view from −375.68, 84.59](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800011705030958051789B&from=PC) clearly shows two levels of roof trim above side-by-side glazed stacks. The [upper edge](https://mapsv0.bdimg.com/?qt=pdata&pos=2_8&z=5&sid=09004800011705030958051789B&from=PC) has a square head above the inner bay and a short tiled slope toward the outside. At [−362.10, 84.73](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800011705030958037239B&from=PC) the tree gap separates this pair from the next section. |
| 1105 | At [−342.83, 84.73](https://mapsv0.bdimg.com/?qt=pdata&pos=3_7&z=5&sid=09004800011705030958016959B&from=PC) there are paired rectangular windows with deep horizontal aprons, two projecting balconies, pink and striped fabric, and [an enclosed ground terrace](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800011705030958016959B&from=PC). The [view from −323.85, 84.74](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800011705030957596149B&from=PC) resolves the last angular window stack before the driveway. |

The bay arrangement is well supported. The depth of the trim and precise landing of the roof steps are estimates. Trees obscure portions of the upper parapets. The model follows the visible flat and stepped heads across these northern faces and keeps the gables on the opposite elevations. Furnishings and laundry are representative of the photographs. The fold on the eastern row's linen also returns inside the railing.

## Scope and checks

All changes stay inside the existing combined district polygon and the estate boundary. The western pass stops before X −321. There are no changes to the shared entrance, lanes, parked cars or door locations. The four compact replacements use the full model's six-storey arrangement, existing staircase planner and shared materials.

Run `node --test tests/diewu-*.test.mjs tests/compact-grounds.test.mjs`. Tests check the exact rear edges, bay counts and directions, gate clearances and placement of trim, fences and fittings. Browser checks compared the eight camera positions and the opposite approaches in both modes. Rides covered both directions of 十街 and the short approaches to the four stairs from the garden side of the parked row, 65 cm right of centre, with parked cars retained and moving traffic suppressed.
