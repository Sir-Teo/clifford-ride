# Clifford School outdoor sports, 学院路

[School sports](../school-sports.js) places the track, football pitch and eastern courts on a shared level above the [garage](school-garage.md). From 学院路 the nearest features are the dark back of the scoreboard and the west floodlight poles. Looking north from the gym shows the two large goals, the striped pitch and the separate rows of courts on the right.

## Evidence and estimates

- [Clifford International School’s campus page](https://cliffordschool.org/about-us/our-campus/) specifies an eight-lane 400 m track and a 9 × 5 m digital board. The model uses these dimensions for the inner measuring line and the visible screen. The 93 × 173 m game oval fixes the straight length at 80 m. Assuming measurement 30 cm from the inside kerb gives an estimated lane width of 1.075 m. The screen faces east and remains dark.
- The [school’s field photograph](https://cliffordschool.org/wp-content/uploads/2023/05/campus-soccer-field-clifford-international-school-guangzhou-panyu-china-scaled.jpg) shows the transverse turf stripes, white goal netting, red track, rows of tall floodlights and green courts with terracotta keys. The southeast view supplied for this reconstruction shows a pair of smaller goals on each touchline, the west display and two rows of five lamps on the dark towers. The visible fixtures combine evidence from different dates.
- The existing 64 × 105 m pitch and its centre stay fixed. The penalty areas, corner arcs and net frames use typical football dimensions. The smaller frames, pole heights, lights, stand breaks, court edging and supporting wall are visual estimates. The eastern courts appear level with the track in the field photograph. The extra slab represents that surface and makes no assumption about the interior below it.
- [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) and the game’s mapped sports outlines agree on the rows east of the track and south of the covered strip. Area records 73–83 give two volleyball courts, eight basketball courts and one tennis court on the east side. Records 67–72 give three longer and three shorter basketball rectangles to the south. The campus page lists ten outdoor basketball courts. The eleven full-length marked rectangles in the map could include another use or a different date. The model follows the visible markings, with a single basket on each short court. The individual fittings and their present use remain uncertain.

The [学院路 street view](https://map.baidu.com/@12616811.2,2611933.44,19z#panoid=09004800122212280820411236P&panotype=street&heading=178.54&pitch=0&l=19&tn=B_NORMAL_MAP) and the supplied portrait from the [balcony](../index.html#garden) also show a dark ring of lights above the north end of the garage. The mast stands beside the road. Its position and height are estimated from the view against the tower. Eight outward-facing lamps share the sports lights’ night material. Lamp count and support details are approximate.

The western lights in the end-on field photograph rise about half the apparent distance from the pitch axis to the mast line. The model puts the lamp groups around 24.5 m above the deck. The three west masts sit between the deck edge and the top riser of the stand. The northern one lines up with the large foreground mast in the oblique photo. The two smaller rows of courts keep their own low lights.

## Integration and checks

The builder returns the three existing sports records it replaces. The landmark loop skips only those records to avoid duplicate surfaces, goals and hoops. A change in the expected court coordinates, sports types or legacy patch bounds leaves the generic loop active. The raised extension retains the original east rail as a divider. Court netting and goals share one repeating cutout texture. The pole arrays and smaller court lights use one night material. No photographic material ships with the model.

Run `node --test tests/school-sports.test.mjs tests/school-garage.test.mjs` for the map checks, surface levels, 400 m measuring line, fixture counts, pole spacing, support clearances and garage ramps.

## Two aerial views

[Look across the running track](https://teozeng.dev/clifford-ride/#schoolfield) or [turn south along 学院路](https://teozeng.dev/clifford-ride/#schoolside). These two angles match the supplied photographs most closely in a 4∶3 window. The [higher view](https://teozeng.dev/clifford-ride/#track) shows the track and the court markings in plan.

The camera fit keeps the near canopy, goal frames and first rows of villas in view. At 1280 × 960 the pitch centre projects within 4 pixels of the photograph. The two full-size goals differ by about 21 and 7 pixels. The scoreboard centre is 7.47 m above the deck. In the field view its projection is about 34 pixels right and 2 pixels high. In the view down the avenue the same centre falls within 7 pixels of its position in the photograph. Moving the board east to close the first gap would widen the second. Neither camera is a surveyed position. The turf colours, court paint and sunlight approximate the photographs. See the [projection checks](../tests/xueyuan-grade.test.mjs).


## Afternoon light

The field and avenue views look out toward [倚湖湾](yihu-crowns.md). The supplied photographs show a high veil of cloud above the hills, with a clear band over the rooflines. Both views use the upper hemisphere of [Rocky Ridge (Pure Sky)](https://polyhaven.com/a/rocky_ridge_puresky) by Greg Zaal and Jarod Guest, published by Poly Haven under CC0. The clouds are illustrative. The original low sun is blended out. One light at an estimated azimuth of 283° and elevation of 31° drives the sky, shadows and reflections.

A fixed shadow depth bias of 0.0004 across 5,199 metres displaced the depth comparison by 2.08 m. [The new setting](../daylight.js) scales with each shadow texel. The field view now uses about 0.127 m at 4096 pixels and 0.254 m at 2048 pixels. The narrow street view keeps the previous settings. When switching from the balcony to the bike, the projection also updates when only the far clipping plane changes.

The [28 trees beside the courts](../tests/schoolfield-trees.test.mjs) keep their existing trunk positions. The crowns now spread over the intervals between them. Their proportions and the [trees along the service lane](garden-lane.md#how-the-trees-change-on-the-ride) are estimates. The camera blends out the light reflected by school walls as it rises. At a distance, bright eaves lose contrast and the colours of the [valley](ridges.md) fade toward the surrounding air.
