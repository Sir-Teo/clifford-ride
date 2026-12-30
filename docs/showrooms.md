# 市广路 showrooms by the 耀福街 turnoff

A pair of dealerships faces the road on the northeast side of the estate. The model follows the November 2019 views. Dealer listings for [广州鸿粤鸿众](https://dealer.xcar.com.cn/45030/about_1.htm) and [广州鸿粤星辉](https://dealer.yiche.com/100046862/about.html) help identify the sites. The latter describes two levels of showroom space and the service area at the rear.

## Visible features

* The [Volkswagen entrance](https://map.baidu.com/@12617843.9,2612218.08,19z#panoid=09004800121911041703122268V&panotype=street&heading=174&pitch=6&l=19&tn=B_NORMAL_MAP) shows a silver roof band, dark glazing, a white door surround with a circular badge on its right, a separate 售后服务 bay and the red-brown 思皓 and 广州鸿粤 panel. Moving [towards the road](https://map.baidu.com/@12617861.77,2612225.23,19z#panoid=09004800121911041702157768V&panotype=street&heading=202&pitch=8&l=19&tn=B_NORMAL_MAP) reveals the tall freestanding marker, small glazed booth, red drive and rows of parked cars.
* At [广州鸿粤星辉](https://map.baidu.com/@12617892.45,2612187.68,19z#panoid=09004800121911041705368478V&panotype=street&heading=148&pitch=15&l=19&tn=B_NORMAL_MAP), slender black columns stand forward of the curtain wall. The English and Chinese names flank a tall central portal. The [oblique view](https://map.baidu.com/@12617912.87,2612177.83,19z#panoid=09004800121911041705077548V&panotype=street&heading=250&pitch=15&l=19&tn=B_NORMAL_MAP) helps establish the projecting dark roof, exposed ribs and glazing wrapping the corner.
* [Western](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227754/427199) and [eastern](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227754/427200) aerial tiles give the alignment of the long halls relative to 市广路. Existing roof outlines and heights remain in both profiles. Each custom frontage is conditional on its original source ring and type.

## What is approximate

The game keeps the rear workshops and front halls within the existing two rectangular building footprints. Side doors, window counts, reflections of neighbouring towers and vegetation, interior light strips and display cars are interpretations. The two glass levels on the eastern facade share the map's full building height. Doorways and the service bay are shallow recesses. The real workshop passage extends into the site beyond the playable boundary. Temporary advertisements, staff and actual customer cars are omitted.

The parking stripes follow the game's vehicle rows. The forecourts use the terrain height plus 97 mm, with the same offset for the rider. One tree on the service threshold moves to the outer verge. The pylon, booth, service bay and canopy supports have collision geometry. Run `node --test tests/showrooms.test.mjs` to check source matching, garage signs and lighting, riding height, roadway clearance and separation from the parked cars.

### Following the forecourt

The two paved rectangles now count as driving surfaces. Their parking obstacles and pedestrian access remain in place. The [shared paving helper](../court-paving.js) clips the 12 m terrain triangles to the slab edges and red patch. This reduces both courts together from 2,888 to 152 paving triangles, retaining 3,129 m² of projected paving and the original texture scale. The [court test](../tests/showrooms.test.mjs) checks area, road separation and a 0.1 mm centroid tolerance against the terrain plus 97 mm.
