# 海晴六街 at the southwest bend

[View from 457](../index.html#survey/-785.4/302.41/245/0/68/2.13) · [The paired dishes](../index.html#survey/-790/305.8/236/-6/65/1.92) · [The twin tracks](../index.html#survey/-793.16/305.06/270/-8/62/1.91)

The signed lane between the [two-storey building](haiqing-annex.md) and the [southern gardens](haiqing-slope.md) was a straight, unnamed 1.5 m line with no bicycle landing. The map and street now follow the same curve and retain both original endpoints. Road 460 is a 98.66 m cycle path, separate from through traffic. The usable 3 m width is edged in grass blocks on each side, about 4.05 m overall. All three private walks meet the southern edge.

## Ground references

[The north approach, 3 May 2017](https://map.baidu.com/@12615675.12,2611034.68,19z#panoid=09004800011705031000432759B&panotype=street&heading=225&pitch=3) shows the white garden piers, iron railing and the steel posts at the mouth. [The next frame to the south](https://map.baidu.com/@12615680.27,2611028.09,19z#panoid=09004800011705031000455009B&panotype=street&heading=225&pitch=3) separates the oval street plate from the blue turn arrow and resolves two different heights of stone dishes on round supports. The Chinese name is readable on the [closer tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705031000455009B&from=PC). The small English line is a reconstruction.

In those two images the hanging sign lies on estimated bearings of 201° and 243° from (−790.14, 296.32) and (−785.4, 302.41). They intersect near (−794.12, 306.85). The game places the plate centre at (−794.13, 306.90). Allow several metres of uncertainty for camera position, tile registration, and the underlying road trace.

[Looking west along the lane](https://map.baidu.com/@12615680.27,2611028.09,19z#panoid=09004800011705031000455009B&panotype=street&heading=270&pitch=3) shows the pair of pale strips, grass-block centre and margins, scooters on both sides, a two-bin pair and a bed of palm-like leaves. [The reverse approach from the east](https://map.baidu.com/@12615687.94,2611022.02,19z#panoid=09004800011705031000487379B&panotype=street&heading=270&pitch=3) confirms the relative height of the two stone features and the corner planting. Their use is unknown. The [west](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227769/427170) and [east](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227769/427171) aerial tiles show the gap between rows and the broad course of the path. Foliage hides part of the turn.

## Fit and checks

The turn, the continuation of the paving pattern beyond the camera, dish sizes, foliage, and scooter positions are estimates. Four steel posts sit in two pairs, preserving an opening of about 2.45 m for the two riding lines. Five scooters stand on the same pavers as the grass-block pockets. Existing cars remain in place. Trees and shrubs move locally to clear the cycle tracks, signs, bowl garden and pullouts.

Run `node tools/compact-map.mjs` to include the measured route, then `node --test tests/haiqing-sixth.test.mjs tests/haiqing-slope.test.mjs tests/haiqing-site.test.mjs tests/navigation.test.mjs tests/road-finish.test.mjs`. Tests cover the full road width inside 海晴居 and 祈福新邨, approach geometry, ride clearance, named map line, mesh positions and contact at all ten scooter tyres. The steepest centreline grade sampled at 23 cm is about 10.2%. The existing terrain grid is unchanged.
