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

## The painted bend and the pool

[Look south from lane eight](https://teozeng.dev/clifford-ride/#survey/259.55/-457/140/-4/55/5.6). The [school photograph](https://image.jimcdn.com/app/cms/image/transf/none/path/se900770ef25b633a/image/ie6519e334dc7c7f2/version/1789630139/image.jpg) shows a row of stencilled numbers with gaps in the strokes, white dashes in each lane and the outermost 8 on the right as the track bends left towards the sports hall. The transverse stripe sits near the southwest tangent in the model. The older photographs show fewer trees at the wall. The existing rows and the overall oval projection stay in place. [The indoor gym](badminton.md) is inside the vault.

At four texels per metre a 64 mm stripe covered about a quarter of a pixel in the lightweight track texture. Both modes now evaluate distance to the nine lines on the oval in metres in the surface shader, using a 384 × 64 strip for the digits. That retains the painted numbers and dashes on the same draw and the same night lighting as the rest of the field.

[Stand beside the first starting block](https://teozeng.dev/clifford-ride/#survey/343.8/-208.5/33/-4/58/1.72) or [look down from the stand end](https://teozeng.dev/clifford-ride/#survey/388/-265/222/-27/59/18.2). The [near-corner view](https://image.jimcdn.com/app/cms/image/transf/none/path/se900770ef25b633a/image/id483b4e696d9815f/version/1789630139/image.jpg) shows a pale slab on a narrow metal support, a protruding backstroke grip, two curved ladder rails, underwater markings and the window reflections. The [opposite view](https://image.jimcdn.com/app/cms/image/transf/none/path/se900770ef25b633a/image/ic3e5f3991e434a2e/version/1789630139/image.jpg) shows the folded shades, two tall masts with crosspieces, stair aisles and the small covers and cabinets behind the stand. Both show open water above the lane lines.

The model estimates the small fittings, seat heights, numbering sequence, pole fixtures, colours and dimensions. The animated reflection projects the principal elevations into the existing water shader. It approximates the spacing of openings and the slope of the stand. It uses no extra scene render. Compact draws the 50 m pool and replaces the generic closed building on 5779 with the same stepped stand and railings, retaining its map outline. The hall, recreation entrance and pool side wing use the surveyed window layout in both modes. A changed footprint or floor count keeps its default compact shell.

## Recreation Center forecourt

[Face the 体艺综合楼 doors](https://teozeng.dev/clifford-ride/#survey/290/-313.5/43/2/45/1.61) or [look up the ramp](https://teozeng.dev/clifford-ride/#survey/285/-325.4/90/6/61/1.77). The [school entrance photograph](https://image.jimcdn.com/app/cms/image/transf/none/path/se900770ef25b633a/image/i7434e4ec6b7af7a6/version/1789630139/image.jpg) shows the shallow peak over a crest, two lines of dark lettering, narrow white piers, divided door glazing, sloping stair walls and the side ramp on the left. Grated covers lie along the forecourt. A yellow line fronts the white parking divisions. A dark pair of bins and a planted bed with tiered trees stand beyond the stairs.

The model reuses the simplified emblem on the International Building. The camera only shows part of the ramp, so its length, grade, side door, handrail posts, drain spacing, tree heights and far ends of the parking row are estimates. The ramp surface and ride height share the same two elevations. Its return barrier separates the level landing from the descending stairs. The entrance keeps the original nine steps.

Run `node --test tests/academy-site.test.mjs tests/school-sports.test.mjs tests/compact-grounds.test.mjs` to check support under the ramp, door and stair heights, lane stencils, starting blocks, clear paths and the stand replacement.
