# 祈福消防救援站

The station is on the south side of the road near the southern end of 福怡路, immediately west of the [inferred community hall](service-hall.md). Look east from the turning area to see the vehicle bays.

## Evidence

- [OpenStreetMap way 1281957998](https://www.openstreetmap.org/way/1281957998) gives the Chinese name and the outline of the whole fire station site. The ride's source data has a point of interest here, with no building outline.
- [Guangzhou Daily](https://news.dayoo.com/gzrbrmt/202412/08/170615_54758077.htm) lists 祈福站 among the district's fire stations. [Guangzhou's 2023 library directory](https://wglj.gz.gov.cn/ggfw/whl/whcgylb/content/post_8901892.html) places a community library next to the station. No street number has been assigned to the fire station in the ride.
- [Chehaiyang's car wash opening report](https://www.chehaiyang.com/qydt/570.html) locates the wash by the station at the south end of 福怡路. Its [wide photograph](https://www.chehaiyang.com/Content/Uploads/201706/23e29017-a45e-405f-b892-5865f465d901.jpg) and [second view](https://www.chehaiyang.com/Content/Uploads/201706/0c56835a-8b98-422c-8ff2-af1cd7403f6e.jpg) show a white three-storey building. Three large openings face the paved yard. The two upper floors have a dark grey frame, five wide bays, staggered white panels and narrow screened sections. Pale stone piers alternate with dark railings along the yard.
- Esri World Imagery at zoom 19 shows two light roof panels on the east side of the compound and a green basketball court in the northwest. The model aligns these with the street and the mapped boundary, allowing for several metres of apparent displacement. The imagery is not distributed with the ride.

## 湖景一街 on 3 May 2017

- The [western approach](https://map.baidu.com/@12616023.51,2610433.52,19z#panoid=09004800011705031017212829B&panotype=street&heading=140&pitch=0&l=19&tn=B_NORMAL_MAP) shows the broadleaf verge, the clipped drainage edge, a red standpipe and a speed table with two opposing rows of yellow triangles. The model puts the table about nine metres east of the apparent position to clear the mapped side road and centre dashes.
- The [court and shelter](https://map.baidu.com/@12616034.62,2610435.56,19z#panoid=09004800011705031017237989B&panotype=street&heading=154&pitch=0&l=19&tn=B_NORMAL_MAP) and [view through the trees](https://map.baidu.com/@12616044.47,2610434.96,19z#panoid=09004800011705031017257849B&panotype=street&heading=196&pitch=0&l=19&tn=B_NORMAL_MAP) inform the green hoops, pale boundary posts, gate equipment and hanging green street plate.
- Compare the [approach](../index.html#stationgate), [basketball court](../index.html#firehoops) and [three garage bays](../index.html#firebays). [Start on the west walk](../index.html#firecourt) and turn left by the orange case. This is a reconstruction of the exterior. In-game openings do not indicate public access.

## Estimates

The model uses a stepped 18.2 × 33.4 m envelope. Its maximum height is 12.82 m above the floor. Exact heights, window divisions, shutter surfaces, retaining walls and the three less visible elevations are estimates. The period rooftop lettering reads 听党指挥 能打… 作风优良. Trees obscure part of the middle phrase, completed as 能打胜仗 by inference. Current signs may differ. A small red and gold disc suggests the badge.

The court sits on a level slab. The apron slopes down towards the garage openings. These surfaces leave the underlying terrain and nearby road grades unchanged. Only the building model is added to the plan. The source building array keeps its original order.

Run `node --test tests/fire-station.test.mjs tests/lakeview-verges.test.mjs` for the marker guard, elevation, collision and tyre height checks.

## The court facing 湖景一街

[Look over the north railing](../index.html#survey/-437.1/865.1/148/-10/48/5.5). On 3 May 2017, the [oblique view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_14&z=5&sid=09004800011705031017257849B&from=PC) showed a green bent arm, a light target rectangle and a red net below the rim. [One camera farther east](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705031017287209B&from=PC), the side view separates the horizontal support from the thinner diagonal stays. The angles, colours and mesh spacing are estimates. The west hoop mirrors the more visible east one.

Both arms now meet the upright posts. The targets use single faces and the nets reuse the open railing texture. The court surface, fence line and walking limits are unchanged.
