# 中创汇 · Road 1064 behind the car showrooms

[Look into the drive](../index.html#survey/1229/-648/118/12/79/2.3) or compare [the shop and workshop shutter](../index.html#survey/1234/-657/110/12/72/2.3) with [the opposite block](../index.html#survey/1219/-630/116/12/68/2.3). The lane starts at (1196.5, −578.1) and runs northeast to 市广路. [Fang’s listing](https://m.fang.com/xiaoqu/strategy/gz/2811203106.html) associates 中创汇U+创意园 with 桥兴大道989号 and lists 欣欣便利店. The building numbers and the shop position come from the street images.

## Matching the three roofs

The original export has one broad blue shed and a lower rectangle south of it. [Esri World Imagery Wayback in April 2022](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227755/427200) shows the blue roof and the approach. The [adjoining southern tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227756/427200) shows two long concrete roofs separated by a narrow dark drive. Compare the clearer shadows in [release 45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227756/427200) and the [far ends](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227756/427201). The [April 2025 tile](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227756/427200) shows lighter concrete and vehicles beside both roofs. The [2022](https://metadata.maptiles.arcgis.com/arcgis/rest/services/World_Imagery_Metadata_2025_r12/MapServer/4/query?geometry=113.335564%2C22.970762&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json) and [2025](https://metadata.maptiles.arcgis.com/arcgis/rest/services/World_Imagery_Metadata_2026_r12/MapServer/4/query?geometry=113.335564%2C22.970762&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json) metadata give capture dates of 6 April 2022 and 2 April 2025 at this location.

| Scene roof | Source footprint | Approximate distance from the south end of road 1064 | Model |
| --- | --- | --- | --- |
| 1784 | 5360 | 101–118 m | Retain the steel shed footprint, fit a shallow blue pitched roof over one high bay. |
| 1785 | 5361 | 77–98 m | Align the first three-storey block with the northern concrete roof. |
| 1825 | Added after the existing source records | 50–70 m | Add the second three-storey block, clear of the angled building to the south. |

## Street detail

- On 4 November 2019, [1栋](https://map.baidu.com/@12617875.51,2612065.58,19z#panoid=09004800121911041706423568V&panotype=street&heading=105&pitch=14) has a red awning, narrow shop, open workshop and rows of lights. The [end of 2栋](https://map.baidu.com/@12617858.55,2612036.47,19z#panoid=09004800121911041706471728V&panotype=street&heading=116&pitch=12) has the same pairs of cream screens, grey sills and dark corner glazing. The dark numbers beside six horizontal ventilation slots identify the two façades.
- [Looking between the buildings in 2019](https://map.baidu.com/@12617869.81,2612056.13,19z#panoid=09004800121911041706440598V&panotype=street&heading=119&pitch=8) shows the long black window bands and painted blue, cream and red panels. [Looking at the blue shed](https://map.baidu.com/@12617885.76,2612084.74,19z#panoid=09004800121911041706396218V&panotype=street&heading=118&pitch=3) shows the low steel trusses, linear lamps and folding gate.
- The [27 December 2022 entrance](https://map.baidu.com/@12617870.97,2612055.05,19z#panoid=09004800122212271106374546P&panotype=street&heading=122&pitch=10) determines the closed workshop shutter, vertical 中创汇 board, white booth, low planters, grate and three portable red and silver barriers. The game lifts the entrance arm to keep the drive open. The earlier shop awning and service details fill gaps in the backlit view.

The [geometry](../warehouse-fronts.js) estimates the width of the entrance at 7 m and the height of each block at 11.21 m over its highest foundation point. The [adjusted terrain](warehouse-grade.md) now drops 16 cm across the entrance between the blocks. The [freight gate](freight-gate.md) at the southwest end of the road opens onto the loading yard. The service bays, concealed returns, [night lighting and merchandise](../warehouse-glazing.js) are interpretations. The model omits people, licence plates and telephone numbers. Present tenancy and access are unverified.

## Verification

Run `node --test tests/warehouse-fronts.test.mjs tests/showrooms.test.mjs tests/map-snapshot.test.mjs`. Checks cover both graphics profiles, the original footprints, matching roof and map records, generated cars and trees, entrance clearance, wheel heights on the driveway and grate, signage and glazing. Chrome checks included street and overhead views in both modes and the gate at night.

### Shop window and shutter

The 2019 street view of 1栋 and the adjacent view from the blue shed show a scalloped awning, a blue chest at the left and a light counter beneath the right display. The red and gold service poster remains visible in the December 2022 entrance view. That later view also shows a small pale notice left of centre on the closed workshop shutter. The model estimates their sizes and uses coloured strips for the poster. It omits the fine print.

The full profile draws the hem and shutter ridges as front faces. Both profiles omit duplicate ridge geometry on the blue roof and use flat bands at the rear of the shed. The geometry test counts fell from 8,436 to 7,996 triangles in full and from 6,878 to 6,836 in compact, using the same materials. A 53.59 m walk along the frontage past the barriers and the entrance in Chromium and touch WebKit had a maximum step of 1.96 cm and no WebGL errors.
