# 蝶舞十街 · gardens and gates on the south side

The stair entrances of ten six-storey sections face the path on the north. Their balconies face the planted strip behind them. Eight of the ten still had flat façades in compact mode. The two eastern sections already had detailed windows. All ten now have entrances, garden railings, rear galleries and inset roof decks in both modes.

## Roof and street evidence

The numbers below are indices in the building export. The [map address table](kangyi-map.md) now links those indices to the OpenStreetMap address tags. Individual signs remain unconfirmed.

| West to east | Visible evidence and interpretation |
| --- | --- |
| 1107, 1086, 1087 | [Wayback 45134 west](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227767/427176) and [Esri west](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227767/427176) show a short section and two matching deeper plans. The northern half of 1087 is pale in both views. |
| 1108, 1097 | [Wayback at the drive](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227767/427177) and [Esri at the drive](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227767/427177) show a broader section with a pale southern half. Light patches on 1097 differ between views, so that roof keeps a neutral finish. |
| 1098, 1081, 1096 | The [next tile east](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227767/427178) shows the repetition of the deep section between shorter ones. The stair and terrace setbacks differ from the buildings opposite. |
| 1100, 1099 | [Wayback east](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227767/427179) and [Esri east](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227767/427179) show the two short sections at the bend. The May 2017 [Baidu corner view](https://mapsv0.bdimg.com/?qt=pdata&pos=2_15&z=5&sid=09004800011705030948027759B&from=PC) and [next camera](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030948451039B&from=PC) show pale corner bays, tile capping and garden posts through the trees. |

The roof outlines and split between dark and pale areas come from the aerials. The finish, depth of 26.5 cm and width of the coping are estimates. There is no clear evidence of another storey or large central equipment box. The two colours meet at the narrow waist of each split roof.

The [matching sections across the path](diewu-west.md) are easier to see from the north. West of the drive, [Baidu at X −375.68](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800011705030958051789B&from=PC) shows a raised square head above two projecting stacks. [Fang photo 3](https://imgwcs2.soufunimg.com/viewimage/house/2019_11/26/68d02553-8de2-483b-9a5b-e62379ef1791/1400x1050.jpg?t=1) shows the swept balcony edges, thin central divider and tinted corner glazing used in the district.

The model applies that paired window arrangement to the three similar deep sections 1086, 1087 and 1081. It repeats the broad aprons under the paired windows of 1105 at 1108. The individual gardens are obscured, so the model uses simple patio doors and leaves the specific porch enclosures and laundry on the photographed side only. The exact stair bays, balcony layout, upper ornaments and paving widths remain estimates.

## Approaches and parked vehicles

The ten approaches previously ended 0.54 to 1.96 m short of the path along their centre lines. The new paving runs to the kerb. At the bend by 1099 the two edges run approximately 6.98 and 6.02 m from the building. They meet the angled kerb without cutting through the adjacent tree.

Compare the two Wayback tiles either side of 青怡路, columns 427177 and 427178. Cars project at right angles from the west edge. The five previously generated angled spaces south of the [junction](diewu-court.md) put the ends of the cars in the lane. The game retains all five at X −318.6 m, with the three closest together at 3.1 m spacing. The exact positions are fitted to the tree openings. Two small shrubs move along the same verge and all existing trunks remain.

## Checks

Run `node --test tests/diewu-*.test.mjs tests/compact-grounds.test.mjs tests/parking-pose.test.mjs`. The southern checks cover each selected ring, roof triangle area and winding, kerb distances, rail openings, the five 5.2 × 2.4 m vehicle envelopes, pavement and planting. The changes stay within the estate polygon and the shared 康怡居 and 蝶舞轩 zone 7. The archived survey, building indices and street paths stay unchanged.

In each graphics mode, 28 ride checks completed without retries. They covered both directions on 480, 481, 482 and the adjacent stretch of 青怡路, plus the ten individual approaches in and out. Parked cars remained in place and moving traffic was disabled for the checks.
