# 山泉居 · The parking pocket just before 五街

[Look up the climb](../index.html#survey/-1312.9/91.4/218/-4/74/2.32), [turn across the vacant concrete](../index.html#survey/-1314.86/98.35/239/0/79/2.06) or [look back from the five posts](../index.html#survey/-1314.41/108.3/311/-4/76/2.14).

## Two different periods

The [3 May 2017 view back from the plaza](https://map.baidu.com/@12615095.31,2611271.70,19z#panoid=09004800011705031030253799B&panotype=street&heading=232&pitch=-10) shows grass, mature trees, the hydrant and dark chain link. The [previous camera](https://map.baidu.com/@12615095.30,2611281.14,19z#panoid=09004800011705031030233679B&panotype=street&heading=214&pitch=-8) shows the same bank. The [older canopy](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/239/19/227766/427163) hides most of the drive.

The [school opened in September 2019](https://jyj.gz.gov.cn/zt/sntsjzdb/gqsdy/content/post_7031844.html). Esri Wayback releases [45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227766/427163) and [12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227766/427163) show a pale boundary turning beside the sports ground. A paved wedge opens up on the residential side, with two cars across the slope near the end of the road. Their colours differ between releases. Release identifiers do not date the individual exposures.

## Reconstruction

The [new parking surface](../shan-star-parking.js) uses the later footprint. The school grounds remain behind the fence. The bend in the wall, pier spacing, height, mesh pattern, precise pavement limits and vehicle positions are estimated from the visible edge and the [star garden](shan-star.md). A light saloon and dark SUV represent one occupancy pattern. The hydrant survives in the reconstruction on the grass. Its present position is unconfirmed.

A single 12 m terrain square beside [the climb](shan-climb.md) is divided into 128 triangles. The north edge of the plaza, west edge of the climb and parking surface share heights. The original square lies entirely inside 祈福新邨. Its northwest corner touches the neighbouring district. Every triangle whose height changes lies wholly in 山泉居. At four sample axle lines, 1.7 m across, the old terrain slopes sideways by 12.2–15.5%. The new surface slopes by 7.6%. Along the length of each car the same samples give less than 0.3%. These are model measurements.

[Ground tests](../tests/shan-star-parking.test.mjs) compare the ride and map surfaces with each triangle. They sample the join to the five entrance posts at 1 cm intervals. The former straight return exposed a triangular patch up to 10 cm wide. The [tyre tests](../tests/parking-pose.test.mjs) check both car meshes in both graphics modes. The vacant end of the pocket has two test approaches, seven offsets and both travel directions. All 56 runs passed with stationary traffic.
