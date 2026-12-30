# 祈福交通中心 · Clifford Traffic Center

[Ride under the covered crossing](https://teozeng.dev/clifford-ride/#terminal) and stop opposite the station doors. The bicycle follows the outer eastbound lane for 69 metres at up to 6.7 km/h. [Compare the two game plans](https://teozeng.dev/clifford-ride/layout.html#terminal) to see where the south crossing used to stop short.

| View | Detail |
| --- | --- |
| [South entrance](https://teozeng.dev/clifford-ride/#boarding) | Follow the thin white line under the Chinese lettering. Behind the suspended glass canopy, two multicolour fans hang over the upper coach floor. |
| [Across the bus lanes](https://teozeng.dev/clifford-ride/#trafficbridge) | Look west through gallery 6-4. There is an opening between the tall glass parapet and the louvred canopy. |
| [Hotel crossing](https://teozeng.dev/clifford-ride/#hotelwalk) | The enclosed link has a colourful WELCOME panel above the approach from 市广路. |
| [Metro B](https://teozeng.dev/clifford-ride/#wonderland2) | The striped emblem sits high against the blue glass of 祈福缤纷世界 II. The flared canopy in front belongs to 市广路站. |

## Identifying the building

The [Guangzhou Daily opening report](https://huacheng.gz-cmc.com/pages/2022/04/01/7e96f4d0810b4ed99af7d25f04a0a5fd.html) dates the move from the [old bus yard](oldyard.md) to 31 March 2022. It describes four above-ground storeys, two basement levels and a sheltered connection to 祈福名望天下. It describes the connection to 祈福缤纷汇 as underground. The game models the visible exterior.

The [21 November 2024 plan for BC0104013](https://ghzyj.gz.gov.cn/attachment/7/7729/7729143/10004980.pdf) shows commercial hall A, the adjacent hotel and podium 7-1. The model keeps the six corners of building 38 and uses the plan’s main height of 33.7 m relative to an estimated northern datum. The ground falls about six metres along the boarding wall. The shuttle bays and tyres follow that slope. The floor inside the recessed lobby is an interpretation of the entrance photographs.

| Connection | Model span | Minimum clearance sampled over the road |
| --- | --- | --- |
| 6-3 to [Clifford Hotel](clifford-hotel.md) | 22.36 × 4.85 m | Over 8.5 m |
| 6-4 to [Mingwang](mingwang.md) | 34.13 × 5.90 m | Over 6 m |

Both galleries meet the corresponding walls in the game. The southern gallery is slightly skewed to reach the northwest end of 7-1 without clipping a lamp. The supports stand beyond both carriageways. The galleries and boarding bays are scenery. Dimensions describe the reconstruction.

## Matching the photographs

The [南方+ opening photographs](https://www.sohu.com/a/533957177_100116740) show the lettering, glass visor, dark columns, hanging fans and opposite façade. The striped disc belongs on the north wall. The separate spherical sign at the shopping plaza stands farther west. [钟村生活圈](https://www.sohu.com/a/534846108_121123881) shows the rainbow fins facing the end of the south gallery.

### From the bus lanes to the shops

Fang’s [10 December 2024 close-up](https://loupanwl.soufunimg.com/viewimage/jpg/all/oaapp-ios/2024-12-10/ababc204-f477-4004-ae33-4d41a2f0c54a/0/1400x1050.jpg?t=1) shows two dark display boards in a rounded red surround. Four thin red blades separate them. A taller [glazed bay with narrow red fins](../index.html#shoplanding) leads into gallery 6-4. The [wider view from 25 December](https://loupanwl.soufunimg.com/viewimage/jpg/all/oaapp-ios/2024-12-25/cdd7d0e4-10e3-412a-88e1-277238e64695/0/1400x1050.jpg?t=1) places that bay at the retail end of the crossing and shows a clear apron. Five generated trees that hid this bay have been removed.

The [second view along the kerb](https://loupanwl.soufunimg.com/viewimage/jpg/all/oaapp-ios/2024-12-25/83d94914-a6fe-442a-8f99-823b3d7ffa44/0/1400x1050.jpg?t=1) shows the dark reflection of the shop roof tapering across the upper glass and a small circular sign over the bus lane. The [east view in the game](../index.html#busbridge) reflects the red ribs. The west side reflects the existing coloured screen. The round sign appears to read 4 m in the photographs. Its lettering, mounting position, shop dimensions, glass tint and evening lighting are estimates. The clearance figures above describe the game geometry only.

### South entrance details

Compare the [front-on opening photograph](https://p8.itc.cn/q_70/images03/20220330/ca1db410a6824382b1107670e849cfe2.jpeg) published by 南方+ on 30 March 2022 with [the entrance in the game](https://teozeng.dev/clifford-ride/#boarding). The last row of glass projects beyond the front beam. Small metal fittings sit in pairs at the inner seams. Look up through the front of the visor to see three rows of eight round downlights. On the right behind the second fan, bands of dark and lime planting wrap the end of a louvred wall.

The [south façade model](../transport-south.js) gives each of the 32 panes a separate edge, with an estimated 54 cm overhang at the front. The fastener dimensions, planting pattern and depth of the wall inside the coach floor are estimates. The planting uses the same generated leaf texture as the garden hedges.

### Later street and roof references

The [transit archive’s 26 October 2025 photographs](https://ctwiki.top/index.php?title=祈福新邨总站) show the different treatments of the two links, a blue shuttle ahead of a red bus, the west-side bus approach, white road hoops and the updated shop hoardings. The vehicle colours and frontages recall this period. The 312 still displays the historical 祈福新邨 destination. [Guangzhou Transport Bureau](https://jtj.gz.gov.cn/zwgg/ywgg/ggjt/gjxldzgg/content/post_11058335.html) announced a terminus change from 24 October 2026. The simulation has no fixed timetable.

[Municipal filing, Figure 3](https://sthjj.gz.gov.cn/attachment/7/7759/7759625/10033382.pdf#page=111) and [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) show the diagonal roof, repeated ribs and paired circular forms. The model treats the circles as eight grilles. It keeps a level roof at the east end where the plan suggests a lower terrace. The roof datum, pier positions, service walls, advertising artwork and the skyline reflected in the glazing remain approximate. No reference photograph ships as a texture.

Run `node --test tests/transport-*.test.mjs` to check the outline, façades, roof details, clearances and route. With a local server open, use `node tests/garden-ride.cjs '#terminal'` and `node tests/buses.cjs` to check the bike and vehicles in Chromium.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.

### Looking across the traffic lanes

The [entrance preset](../index.html#boarding) looks over the white median hoops so both ends of the visor fit into the 3:2 opening photograph’s framing. The dark recess around the two fans, stone joints, slim steel door frames and vertical fins follow the 2022 close-up. Both graphics modes use translucent glass over the entrance.

In [the transit archive’s view along the kerb](https://zswikipic.zbc.wiki/ctwiki/202510/0997eedf9b238.jpg/wiki), a narrow reflection of the English lettering appears below the sign. The game approximates it with a faint inverted strip, while the roofline reflected in the thirteen panels behind the sign moves with the camera. [The view across the lanes](https://zswikipic.zbc.wiki/ctwiki/202510/ad60a7fd85958.jpg/wiki) shows the white hoops and different hoardings installed by October 2025. The simulation combines those details with the earlier open coach floor. Reflections of the adjacent podium and coloured fins on the covered crossing are estimates. The real entrance appears flatter than the model’s sloping approach.

## Waiting beside the south rail

[Look across the boarding lane](../index.html#survey/816.75/-867.45/201/-6/67/1.58). The [October 2025 transit archive](https://ctwiki.top/index.php?title=祈福新邨总站) and [stop rail](../transport-stop.js) locate this waiting area. The three daytime passengers are fictional. Two face one another and the third looks along the bus approach. Burgundy and blue borrow the palette of the supplied crossing photo, which shows a different stop. The group leaves both gaps in the third rail section clear.

The [placement check](../tests/terminal-people.test.mjs) verifies paving height, rail clearance, spacing and conversation angles. The passengers use the existing shared character meshes and daytime visibility rules.
