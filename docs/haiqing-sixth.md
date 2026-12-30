# 海晴六街 at the southwest bend

[View from 457](../index.html#survey/-785.4/302.41/245/0/68/2.13) · [The three dishes](../index.html#survey/-788.85/307.6/234/-11/65/1.83) · [The twin tracks](../index.html#survey/-793.16/305.06/270/-8/62/1.91)

The signed lane between the [two-storey building](haiqing-annex.md) and the [southern gardens](haiqing-slope.md) was a straight, unnamed 1.5 m line with no bicycle landing. The map and street now follow the same curve and retain both original endpoints. Road 460 is a 98.66 m cycle path, separate from through traffic. The usable 3 m width is edged in grass blocks on each side, about 4.05 m overall. All three private walks meet the southern edge.

## Ground references

[The north approach, 3 May 2017](https://map.baidu.com/@12615675.12,2611034.68,19z#panoid=09004800011705031000432759B&panotype=street&heading=225&pitch=3) shows the white garden piers, iron railing and the steel posts at the mouth. [The next frame to the south](https://map.baidu.com/@12615680.27,2611028.09,19z#panoid=09004800011705031000455009B&panotype=street&heading=225&pitch=3) separates the oval street plate from the blue turn arrow and resolves two different heights of stone dishes on round supports. The Chinese name is readable on the [closer tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705031000455009B&from=PC). The small English line is a reconstruction.

In those two images the hanging sign lies on estimated bearings of 201° and 243° from (−790.14, 296.32) and (−785.4, 302.41). They intersect near (−794.12, 306.85). The game places the plate centre at (−794.13, 306.90). Allow several metres of uncertainty for camera position, tile registration, and the underlying road trace.

[Looking west along the lane](https://map.baidu.com/@12615680.27,2611028.09,19z#panoid=09004800011705031000455009B&panotype=street&heading=270&pitch=3) shows the pair of pale strips, grass-block centre and margins, scooters on both sides, a two-bin pair and a bed of palm-like leaves. [The reverse approach from the east](https://map.baidu.com/@12615687.94,2611022.02,19z#panoid=09004800011705031000487379B&panotype=street&heading=270&pitch=3) confirms the relative heights of the three stone features and the corner planting. Their use is unknown. The [west](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227769/427170) and [east](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227769/427171) aerial tiles show the gap between rows and the broad course of the path. Foliage hides part of the turn.

## Fit and checks

The turn, the continuation of the paving pattern beyond the camera, dish sizes, foliage, and scooter positions are estimates. Four steel posts sit in two pairs, preserving an opening of about 2.45 m for the two riding lines. Five scooters stand on the same pavers as the grass-block pockets. Existing cars remain in place. Trees and shrubs move locally to clear the cycle tracks, signs, bowl garden and pullouts.

Run `node tools/compact-map.mjs` to include the measured route, then `node --test tests/haiqing-sixth.test.mjs tests/haiqing-slope.test.mjs tests/haiqing-site.test.mjs tests/navigation.test.mjs tests/road-finish.test.mjs`. Tests cover the full road width inside 海晴居 and 祈福新邨, approach geometry, ride clearance, named map line, mesh positions and contact at all ten scooter tyres. The steepest centreline grade sampled at 23 cm is about 10.2%. The existing terrain grid is unchanged.

## Terracing the two tracks

[Look west](../index.html#survey/-861/309.6/270/-9/62/1.78) or [turn toward the middle garden](../index.html#survey/-835.62/309.91/180/-3/67/1.75). The approach from [the 海晴居 checkpoint](https://mapsv0.bdimg.com/?qt=pdata&pos=2_5&z=4&sid=09004800011705030959157289B&from=PC) leads inside to the western drive. The separate stretch of 绿怡南路 before the checkpoint is outside this correction. The full 96 × 24 m terrain rectangle at 六街 is over 376 m inside 祈福新邨 and lies wholly inside the 海晴居 district.

The [posts and two riding strips](https://mapsv0.bdimg.com/?qt=pdata&pos=2_7&z=4&sid=09004800011705031000432759B&from=PC) and [second view past the parked car](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800011705031000455009B&from=PC) show a continuous lane between two separately planted banks. Together with the two Esri tiles above they establish its setting and surface. They do not measure the slope or resolve every part of the upper end.

The model previously carried the broad slope of the hillside across the whole lane. At the steepest section that put the two edges of its 3 m core about 41 cm apart vertically. The [new grade](../haiqing-sixth-grade.js) follows the existing centreline heights and assumes a 2.3% fall toward the north garden. It eases into the steeper slope at the drive, returns to the existing grade under the three southern approaches and keeps the western parking clear. These are estimated elevations.

| Measurement along the model | Before | After |
| --- | ---: | ---: |
| End-to-end rise | 6.97 m | 6.97 m |
| Maximum crossfall across the tracks from metre 14 to the upper end | 13.62% | 3.49% |
| Maximum across the full grass margins over that stretch | 13.59% | 4.84% |
| Maximum across the whole core, including the common entrance | 13.62% | 9.70% |

The remaining 9.7% is at the approach where the paving follows the original levels beside road 457. The centreline changes by less than 8 mm. No other road surface, roof outline or entrance stair count changes. The [grade tests](../tests/haiqing-sixth-grade.test.mjs) check all 2,048 replacement triangles against both the map and bicycle elevations, both visible paving layers, five adjacent car envelopes, six apartment footprints and the freestanding annex. In both modes the bike traversed the lane and all six nearby entrance walks in both directions on centre and 65 cm to each side.

## The third dish behind the palms

The [close view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705031000455009B&from=PC) captures two dishes, thin collars beneath the rims and square stone feet on a dark stepped plinth. [From farther east](https://mapsv0.bdimg.com/?qt=pdata&pos=4_2&z=5&sid=09004800011705031000487379B&from=PC), another low rim appears through the leaves to the left of the high one. The [next panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_3&z=5&sid=09004800011705031000487379B&from=PC) completes the right-hand rim. The [northern angle above the parked car](https://mapsv0.bdimg.com/?qt=pdata&pos=4_13&z=5&sid=09004800011705031000432759B&from=PC) independently shows all three. These Baidu images date to 3 May 2017.

The model fits the three dishes in the original planting ring. Their equal spacing of 1.24 m, stone dimensions and repeated supports on the obscured one are estimates. Simpler pebbles limit the increase to 280 triangles in both views, at the same 377 calls in full Chromium and 190 calls in compact WebKit.

The [return walk](../tests/haiqing-sixth-walk.cjs) covers 197.32 m between the corner and the far end of the lane. Its largest step was 3.82 cm in both browsers.
