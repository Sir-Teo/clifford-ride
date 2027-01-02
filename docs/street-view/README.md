# Street view, one to one

The goal is to match every place the street view covers inside the estate. Each stop is compared with its circle, one by one. Nothing in the picture is skipped without a stated reason.

- `stops.csv` lists all 2009 stops with game position, heading, date of the newest picture and area. Positions are good to about 2–3 m.
- `*-edges.jsonl` records the side walk, wall and fence on both sides of the road at each stop.
- `*-sectors.jsonl` lists the objects in each 30° sector, near to far, with what is missing, wrong or extra.
- No street-view pictures are stored here. People, number plates and telephone numbers are never recorded.

## Rules

1. Use the newest picture of a place. 鸿福路 mostly has December 2022, most other streets May 2017.
2. At every stop record the side walk, the walls and the fences first, on both sides. Include width, height, material, colour, joints, stains, kerb and planting. Where the road has no side walk, the game has none.
3. List each sector from near to far: ground, covers and grates, kerb, barrier, pole, sign, planting, wall, building floor by floor, skyline.
4. Build, render the same circle, compare again. A stop closes only after someone has looked at the new circle.
5. Wrong and extra objects count as much as missing ones.
6. Something seen at one stop is built at that stop only.
7. Moving a kerb can drop or double the drains, covers, signs and tactile strips tied to it. Count them before and after.
8. Keep paths walkable and lanes drivable. Share modules and materials. Check download, draw calls and triangles for each batch.

## Progress

Snapshot of 2 January 2027. Closed means closed by the builder. Stops are reopened when a second look finds a difference.

| Part | Stops listed | Closed | Open |
| --- | ---: | ---: | ---: |
| C区 streets | 37 | 25 | 12 |
| 鸿福路 | 18 | 18 | 0 |
| Lake | 20 | 0 | 0 |
| 学院路, 福荫路 and 绿怡南路 | 27 | 16 | 11 |

| Area | Stops |
| --- | ---: |
| aqu-north | 249 |
| aqu-south | 223 |
| north-east | 199 |
| huoli | 153 |
| lake | 133 |
| west-hill | 115 |
| west | 108 |
| avenue | 96 |
| hongfu | 94 |
| fuyi-road | 93 |
| tianhu | 93 |
| fulin | 83 |
| avenue-south | 77 |
| cqu-south | 73 |
| cqu-north | 71 |
| fuhua-road | 62 |
| fuyin | 43 |
| xueyuan | 39 |
| honglu | 5 |

## Found on the second look at the joined streets

These were reopened after comparing seven stops at the meeting of 鸿福路 and 学院路 and five in C区.

- 鸿福路 corner: villa kerb, fence and boards stood several metres too far east and north.
- 鸿福路 corner: garage wall too tall, long and near. The real one has a deck parapet over a short recessed wall, a colonnade almost at the corner and a brick apron.
- Island: striped kerb, white railings, bicycles, stone bollards and brick forecourt at the restaurant. No scooters.
- One clipped hedge about 2 m high in place of round bushes, and a worn low hedge with tall tiled piers at the villas.
- C区: curved gable corners, white mosaic, the traffic island near (600, −526), closed street ends with trees, rusty fences and awnings, overgrown shrubs, shop forecourt, covers and grates.
- Trees everywhere: small leaves, gaps of sky, olive tone, uneven trunks. True date, fan and royal palms at their own sites.

## Known leftovers elsewhere

- Dining hall floor too bright by the windows and too even.
- Worn parking lines near 二十五街 and covered scooters near (418, −207).
- 环湖西路 grove floor too bright. Pale pad near (370, −90).
- 倚湖湾 covered pitch position is unconfirmed. Courts may have been repainted in 2026.
- Gate 4 pier number.
- Ground at 千色园 is blurred. A small building near (402, 5 to 18) is missing.
- Night porch light too yellow. Outside is overexposed from the school door at night.
- Car cabins go dark at a distance.
- Gap in the villa tree row at z −376 to −367.
- Specks of sky beside crowns in small frames. Leaves close to the camera can block the view.

## C区 streets

Closed stops keep differences that have a stated reason. Open items are still to build.

### Open

- EASTGABLE door window and blue plate differ: open (09004800121705021545261839B)
- APRON footway grey instead of cobbles: open (09004800121705021545402109B)
- YIELD give way triangle: open (09004800121705021612367089B, 09004800121705021615097049B, 09004800121705021626267999B)
- BALES service banners and dark trees thin: open (09004800121705021612367089B)
- FRONT3 bare garden with a tiled door in place of a closed shrub garden: open (09004800121705021612367089B)
- STRIP grey strip reads as a side walk: open (9 stops)
- NORTHWALK cement footway north of the hedge: open (09004800121705021612367089B)
- GARDENPARASOL striped garden parasol: open (09004800121705021612367089B)
- FENCE3 orange boards for a spear rail: open (09004800121705021612367089B)
- YARD3 pale tiled yard up to the corner: open (09004800121705021612367089B)
- GATE3 black scroll gate at the corner: open (09004800121705021612367089B)
- COVERS two covers with pale rings and a grate: open (09004800121705021615097049B)
- FRONT6 tiled door where the end house has none: open (09004800121705021615097049B)
- JARSHELF jars on a fence shelf: open (09004800121705021615097049B)
- BANK6 low shrubs: open (09004800121705021615097049B)
- SHELF6 plank shelf with stone jars: open (09004800121705021615097049B)
- YARD6 tiled yard to the corner: open (09004800121705021615097049B)
- TRIKE tricycle with a cloth canopy: open (09004800121705021623552449B)
- PICKET white picket fence: open (09004800121705021623552449B)
- CANES canes over the fence: open (09004800121705021623552449B)
- GATE7 white scroll gate: open (09004800121705021623552449B)
- BANK7 low hedge for a two metre bank: open (09004800121705021623552449B)
- FLEUR fleur ornament in the rail: open (09004800121705021619292299B, 09004800121705021633342369B)
- SCOOTERS scooter by the porch: open (09004800121705021619292299B)
- SCOOTERS bikes at the kerb: open (09004800121705021631222489B)
- CLAD stone and brick cladding: open (09004800121705021631222489B)
- BAMBOO bamboo along 福临四街: open (09004800121705021626267999B, 09004800121705021626397669B)
- TURN bare soil in the turn: open (09004800121705021626267999B)
- COVERCAR car under a silver cover: open (09004800121705021626267999B, 09004800121705021641012069B)
- SHEETS coloured sheet behind the rail: open (09004800121705021626267999B)
- ALLEYGATE gates at both alley mouths: open (09004800121705021626397669B)
- BALUSTRADE white balusters before the first garden: open (09004800121705021626397669B)
- GRATES two grates at the kerb: open (09004800121705021638412749B)
- LOSTTILES lost tiles low on the wall: open (09004800121705021638412749B)
- BINS11 blue and grey bin at the corner: open (09004800121705021638412749B)
- SCOOTERS scooters at the kerb: open (09004800121705021633342369B)
- GABLE13 hooded condenser and window on the gable: open (09004800121705021641012069B)
- LAMP13 globe lamp and bins at the hedge: open (09004800121705021641012069B)
- HEDGE13 hedge broken in the middle: open (09004800121705021641012069B)

### Kept, with reason

- HOARDING passing works fence, left out: reason: passing works fence of 2017 (09004800121705021545196919B)
- COLUMNS too plain and matt: reason: form and colour match, the gloss needs its own material (09004800121705021545196919B)
- EASTTREES round trees where royal palms stand: reason: trees belong to street-look (09004800121705021545196919B, 09004800121705021545261839B)
- CONES striped cones: reason: loose cones moved by the guards, and they would stand in the lanes the game drives (09004800121705021545196919B, 09004800121705021545261839B)
- ROADTONE lanes too blue: reason: lane tone is one material for all roads of the estate (09004800121705021545196919B)
- PALMS three trees for twelve: reason: trees belong to street-look (09004800121705021545196919B, 09004800121705021545261839B, 09004800121705021545312359B)
- FANPALM royal palms on the island: reason: trees belong to street-look (09004800121705021545312359B, 09004800121705021545346779B)
- CORNERTREE trees over the mouth: reason: trunks stand in the verge and hedge at the corners, crown spread belongs to street-look (7 stops)
- DATEPALMS royal palms in place of date palms: reason: trees belong to street-look (4 stops)
- SHOPGLASS fronts all alike: reason: private shop fronts and signs, kept general (09004800121705021545506489B, 09004800121705021545546639B)
- SIGN5 side of the street: reason: post stands at the kerb, clear of the walking line (09004800121705021545506489B)
- LAMP black lamp with box head: reason: one lamp model serves every road of the estate (09004800121705021546188619B, 09004800121705021546265919B)
- EASTPLATE no green plate: reason: blue plate comes from a later photo, docs/cqu-corners.md; the disc beside it is built (09004800121705021546226939B)
- EASTPLATE blue plate for the arrow: reason: blue plate comes from a later photo, docs/cqu-corners.md; the disc beside it is built (09004800121705021546304049B)
- HYDRANT red hydrant not in this view: reason: seen from other stops on the same corner, docs/cqu-corners.md (09004800121705021616127749B, 09004800121705021632217249B, 09004800121705021639199739B)
- BOOTH14 booth with parasol across 福荫路: reason: stands across 福荫路, which belongs to sv-school (09004800121705021640068049B)
- ROADTONE lane two tones with a line between: reason: lane tone is one material for all roads of the estate (09004800121705021612367089B)
- PALMS royal palms for date palms: reason: trees belong to street-look (09004800121705021615097049B)


## 鸿福路

Closed stops keep differences that have a stated reason. Open items are still to build.

### Open

- GATEHOUSE flat roof and window proportions: open: the gatehouse of 活力花园 lies west of x 50, next batch (09004800122212280902537246P)
- SHAFT glass lift tower, real shows an open stair: reason: open stair of 2022 is in; the lift beside it comes from later pictures (09004800122212280952262516P)

### Kept, with reason

- SKYLIGHT towers darker than in the picture: reason: tower render colour is set for the whole estate, not for this road (5 stops)
- ROAD tone too dark and blue: reason: warm grey in sun on the full page; under cloud shade the shared road light still turns it bluer than the picture (18 stops)
- HOUSES render grey, real cream with stains: reason: house render is white for the whole of 绿怡居; the picture shows stained cream; needs the facade pass (4 stops)
- BLACKWHITE curtains bright in the windows: reason: curtains belong to the shared house windows (09004800122212280902537246P)
- RAVENALA leaves too thin and dull: reason: fans stand in one plane on a trunk now; the torn blades stay simpler than the plant in the picture (4 stops)
- HUT orange hut stands in the open, real is hidden by shrubs: reason: red-roofed play pavilion of 千色园; the picture shows it too, dim behind the gate (09004800122212280902583346P)
- ENDWALL pipes, boxed air units and green gate: reason: boxed air units and green gate are in; the drain pipes and the blank upper wall need the facade pass (09004800122212280902583346P, 09004800122212280903010386P, 09004800122212280844150726P)
- SCREEN striped panel, real is a picture screen: reason: advert pictures are left as plain blocks of colour (09004800122212280844114786P)
- WHITEPOLE2 pole too clean: reason: dirt on one pole not drawn (09004800122212280903141806P)
- BRICKLANE white bay lines and parked cars: reason: brick lane and parked cars are in up to the corner; the part along 学院路 belongs to that pass (09004800122212280828377206P, 09004800122212280844044196P)
- GRASS lawn and bushes where the brick lane runs: reason: lawn north of the podium lies on 学院路 and belongs to that pass (09004800122212280828377206P, 09004800122212280844044196P)
- FACADE mall walls red and flat, real brick and stone: reason: brick and stone of 2022 are in; the podium stays 16 m high against 10 to 12 m in the picture, the building needs its own pass (5 stops)
- BLOCKSN2 linked blocks along the forecourt: reason: the linked row is in, 1.4 m nearer the kerb than in the picture, because game traffic keeps to the outer half of the lane (09004800122212280829592526P, 09004800122212280830549996P)
- BRIDGE piers single, rim plain: reason: paired piers, soffit and plate are in; the truss reads whiter in sun than the taupe in the picture (09004800122212280829592526P, 09004800122212280830027116P, 09004800122212280952234706P)
- SHOPS2 shops and signs of 2022: reason: shop signs of 2022 are in on the ground floor; upper windows stay closed where the picture has open terraces (09004800122212280952234706P, 09004800122212280952262516P)
- CORNICE red pergola above the brick: reason: pergola cornice waits for the lower podium (09004800122212280952234706P)
- ROUNDSIGN round plate on a post: reason: plate and post are in; its face lies on the picture seam, symbol inferred (09004800122212280952262516P)


## 学院路, 福荫路 and 绿怡南路

Closed stops keep differences that have a stated reason. Open items are still to build.

### Open

- slip lane with banyan in a white tiled planter: open (09004800122212280820370606P)
- pavement and tubular rail before the garage wall: open (09004800122212280820370606P)
- garage mouth and front 7-11 m too near: open (09004800122212280820370606P)
- slip lane, banyan planter: open (09004800122212280820546096P)
- garage mouth too near: open (09004800122212280820546096P)
- slip lane with the banyan in a tiled planter, pavement rail: open (one plan with the corner of 鸿福路, branch sv-hongfu) (09004800122212280820430466P, 09004800122212280820488436P)
- garage mouth and front 7-11 m too near, plain parapet: open (same plan) (09004800122212280820430466P, 09004800122212280820488436P)
- two round red signs, real one: open (09004800122212280820488436P)
- bus yard stands 3.2 m above the road behind a grey wall; real 1.0-1.6 m, buses seen through the bars: open (needs a cut in the terrain and ramps to the classrooms) (4 stops)
- portico and fence of the main gate about 6 m too near: open (moves the lodges, drive gates and forecourt; own job) (09004800011705030930535759B, 09004800011705030930566149B, 09004800011705030931005239B)

### Kept, with reason

- joins the corner of 鸿福路: reason (needs one plan with branch sv-hongfu) (09004800122212280820370606P, 09004800122212280820546096P)
- crowns and species of the street trees: reason (belongs to branch street-look) (25 stops)
- upper walls and windows of the villas: reason (facades of the terraces are not part of this branch) (25 stops)
- shaded concrete bluer than in the circle: reason (comes from the sky light of the whole map, the slab tint itself is warm) (25 stops)
- garage where the circle shows the playing field: reason (garage is newer than the 2017 circle, seen in the films) (6 stops)
- layered clipped hedges and palms of the gardens beyond the lane: reason (C区 front gardens belong to branch polish-streets) (09004800011705030929547629B)
- board stands 4 m east and 6 m north of its real place: reason (keeps the bus path free) (09004800011705030930003149B)
- AC on the side wall of the house: reason (part of the terrace facades) (09004800011705030930037099B)
- scaffold with green net: reason (temporary) (09004800011705030930083159B)
- scaffold: reason (temporary) (09004800011705030930117549B)
- cones at the hump stand 1 m nearer the lane: reason (keeps the mouth of 十六街 free) (09004800011705030930158549B)
- recreation centre warmer white than in the circle: reason (painted after the films) (09004800011705030930213189B)
- three small firs at the front of the recreation centre: reason (stand in the newer films) (09004800011705030930262229B)
- orange car and scooter: reason (was only passing) (09004800011705030930302279B)
- steel folding gate across the whole mouth: reason (newer gate and guard hut follow the films) (09004800011705030930345119B)
- gate and guard hut: reason (newer, from the films) (09004800011705030930372579B)
- lodges differ from the columned pavilions of 2017: reason (newer lodges follow the films) (09004800011705030930535759B, 09004800011705030930566149B, 09004800011705030931005239B)
- red banner on the portico: reason (event banner) (09004800011705030930566149B, 09004800011705030931005239B)
- blue van, black and white cars at the kerb: reason (were waiting at the gate) (09004800011705030931005239B)
- red car turning out: reason (was only passing) (09004800011705030931077029B)
- white box truck: reason (was unloading) (09004800011705030931077029B, 09004800011705030931122019B)
- teaching block behind the fence nearer and taller: reason (follows the films) (09004800011705030931077029B)
- red court behind the bars, game has the newer terrace wall: reason (follows the films) (09004800011705030931122019B, 09004800011705030931152589B)
- silver car: reason (was only passing) (09004800011705030931212389B)
- one conifer among the street trees: reason (belongs to branch street-look) (09004800011705030931242369B)

