# Clifford Suites · 迎福路 shopfronts

Look northwest from the junction of 迎福路 and 福华路. The shops occupy the long side of the blue glass tower. Follow the palms around the southeast corner to the shorter entrance side with the Clifford Suites name.

## Evidence

The [January 2021 Baidu panorama from south of the junction](https://map.baidu.com/@12617191.27,2612322.51,19z#panoid=09004800122101261339117495A&panotype=street&heading=311&pitch=5&l=19&tn=B_NORMAL_MAP) shows a projecting edge above the shops, contrasting red panels, dark glazing and tall flagpoles. The [December 2022 view farther west](https://map.baidu.com/@12617170.07,2612335.86,19z#panoid=09004800122212280907277436P&panotype=street&heading=31&pitch=4&l=19&tn=B_NORMAL_MAP) shows silver columns, the stone planter, low shrubs and a close group of palms. The [reverse December view](https://map.baidu.com/@12617181.44,2612326.0,19z#panoid=09004800122212280921433326P&panotype=street&heading=319&pitch=5&l=19&tn=B_NORMAL_MAP) shows the return to the pale entrance side. The [district panorama notes](wonderland-evidence.md) explain the visual identification of this tower.

The [roof and approach](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227751/427190) and [south edge](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227752/427190) show a long east–west frontage. The game previously put the long side on the east. The revised 60 × 30 m footprint, x = 504–564 and z = −959 to −929, is a fit to the apparent base, allowing for building lean in the aerial. The stepped roof and north recess are simplified. The east canopy, inset lighting, soffit and twin doors are interpretations.

## How the street side fits

The [shop model](../suites-shops.js) takes its two south corners from the runtime outline of building 5770. The glass sits in front of the original corner piers. Short returns keep the main hotel entrance clear. The canopy reaches about 2.6 m beyond the south wall and the corner planter reaches 6.3 m. Both rendering profiles use the same awning, doors, beds and collisions.

The red fascia lettering and individual tenants are unresolved. The display shelves, door divisions, night lighting, flag colours, stationing of the poles and number of palms are interpretations. The windows use painted reflections and a separately lit interior. No panorama pixels are included in the game.

Run `node --test tests/suites-shops.test.mjs` to check the orientation, canopy, planting, glass and clearances. A near view from (551, −916) faces bearing 357° at 5° above horizontal, with the camera 2.42 m above terrain and vertical field of view 55°.
