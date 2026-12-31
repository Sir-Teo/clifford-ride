# Street review

Use the hashes in the [local game](../index.html). The 104 [walking starts](../ride-starts.js) include 68 streets, two paths in 千色园, a garden walk in 康怡居, six routes at 祈福湖, a villa path, two kindergarten approaches, two school courts, the Yuxian track and covered walk, two Cultural Club gates, two vehicle yards, the Huoli promenade, the Mingdu drive, the Estates School garden approach, the Yuxiu checkpoint, the care residence forecourt, two Spring Garden paths, the Hillside Club forecourt, two Xiaofeng drives, the Haiqing palm bank, two garden walks by 湖景一街, the fire station promenade, the 鸿福路 footbridge approach and the school’s north garage. Each box tracks a comparison on one build. Record the commit, view and direction, source date, visible mismatch and next check in the linked district notes. Keep estimated dimensions separate from observations.

## Starting a walk in any district

On the aerial map, open **Places → Streets**. The six sections cover the gardens and villas, northern entrances, shopping streets, schools and courts, western hills and the lake districts. Use the language switch for Chinese names. The map-only fallback keeps the original list of areas.

For example, start at [the main gate](../index.html#maingate), [Shiguanglu metro exit B](../index.html#metrob), [the Cultural Club](../index.html#culture) or [Kornville](../index.html#kornville). The same destinations work as URL fragments on the standalone file. The game may shift the start slightly to clear a parked car or projecting wall. The pins mark the destinations, so the walker may start on the approach.

To compare the same street from a car, choose **Drive** outdoors or press **F**. Try the [drive on 学院路](../index.html#drive) near Gate 5. Use **W** to accelerate, **A** and **D** to steer, **S** to slow down and reverse, and **Space** to brake. On touch screens use the stick and pedals. Stop and press **F** or choose **Exit car** to continue on foot.

## Check the approaches

With Playwright and Chromium available, launch a local server from the repository root and run the following in another terminal.

```sh
RIDE_URL=http://127.0.0.1:8791/ RIDE_PROOF=dist/views node tests/street-review.cjs
```

The browser checks the menu on a narrow screen, opens each street and area, draws a frame and walks forward for 1.5 seconds. It checks the destination hash, heading for bookmarked rides, distance travelled, and browser and graphics errors in both modes. Set `RIDE_QUALITY=compact` or `RIDE_QUALITY=full` for one mode, or omit `RIDE_PROOF` to skip saving screenshots. The short walk checks the start position. It does not establish that the entire street is free of obstructions.

## Offline comparison gallery

The [gallery builder](../tools/street-gallery.mjs) collects 324 locations. These include 104 walking starts, 12 photo views and 208 landmark views across 16 groups. The landmark groups include 20 [school and street film views](school-bilibili.md). It includes both graphics modes in daylight and at night. Choose **Day** or **Night** to change the lighting. Choose **Compare** and drag the dividing line to inspect the same place. **Open in game** preserves the location and lighting in the adjacent standalone game. Compare opens the full version. The [night view of 祈福湖](../index.html?time=night#lakeview) and [night walk through 千色园](../index.html?time=night#parkride) also work as direct links. Use the arrow keys to move through the gallery, or pick a location by name on a narrow screen.

Under **Xueyuan Road and Lüyi Garden**, follow the [canopy](../index.html#xueyuanentry), [ticket window](../index.html#ticketwindow) and [garage](../index.html#garageexit). Choose **Walk nearby** at the [south bend](../index.html#southbend) or [Gate 5](../index.html#gatefivefront) to start on the pitch or at the pedestrian gate. The [Administration view](../index.html#administration) is between [Upper Elementary](../index.html#upperschool) and [Lower Elementary](../index.html#lowerschool). Open the [galleries](../index.html#arcadeyard) to enter the smaller court. The [SUV](../index.html#suvturn) and [garden gate](../index.html#gateiron) return to the westbound ride at the bend. Compare the [tiled porch](../index.html#ninthlane), [paired entrances](../index.html#pairedporch) and [detached house](../index.html#diamondrail) on 九街.

Under **Clifford School on Bilibili**, compare the [2018 roof and pool](../index.html#roof2018) with the [2019 sports day shelters](../index.html#tents2019). Open the [drone ascent](../index.html#rise2019) in the game and press **Play** or drag the slider. From the [graduation plaza](../index.html#plaza2019), choose **Walk nearby** to head north into 国际楼. Each view links to its timestamp in the film.

Under **Southwest slopes and Lake View**, start on the [tiled lane](../index.html#tilelane), climb through [晓峰园](../index.html#peakdrive) or enter [海晴居](../index.html#fanentry). Compare the [garden walk in 康怡居](../index.html#kyscooters) with the [fifth cross path of the L-shaped block](../index.html#lakecross). On 湖景路, use [the ivy wall](../index.html#ivywall) and [yellow triangles](../index.html#yellowtable) to locate the 18th Street turn. The street in [the original recording](../index.html#pan18) belongs to 绿怡花园.

Under **Lakeside neighbourhoods**, follow the [garage fronts](../index.html#villapaving), [cross path](../index.html#villagap) and [palms](../index.html#villapalms) on 豪景西路. The [gatehouse](../index.html#schoolarch), [slide](../index.html#courtyardplay), [portico](../index.html#lobbydoors), [pool](../index.html#splashpool) and [covered lanes](../index.html#sprintlanes) show the school from five directions. Compare the [entrance](../index.html#lowgardens), [corner balconies](../index.html#lowcorner) and [street](../index.html#lowstreet) on 倚湖路. At 天湖居, choose **Walk nearby** from the [stone sign](../index.html#horizon) to start on [祈福天湖路](../index.html#tianhuroad). Follow the bend south to the fountain, the [drive](../index.html#tianhuentry) and [curved glass](../index.html#tianhubow).

Under **Mingwang and Hongfu Road**, compare [the bridge](../index.html#busbridge), [祈福食街](../index.html#foodstreet), [the school car park](../index.html#schoolgate) and [Wonder Park](../index.html#wonderpark). The two lower views use the [tunnel deck](hongfu-tunnel.md) as their height reference.

Under **Along Hongfu Road**, follow the [bus lanes](../index.html#buslanes) down past the [fans](../index.html#jetfans) and the [fire cabinet](../index.html#hosecabinet). The westbound ride passes [entrance 6](../index.html#foodsix), the [route shelter](../index.html#mallstop) and [parking equipment](../index.html#parkdrive). Compare the [oblique bridge](../index.html#wonderlandii) and [bird sculpture](../index.html#birdcourt) at Mingwang.

Under **Clifford Square and Huoli Garden**, look east through the [planted entrance](../index.html#oldentrance) or [down the aisle](../index.html#southaisle). Compare the [three platform roofs](../index.html#oldroofline) with the [folded pair](../index.html#depotroofs) across 学院路. The [vehicle bays](../index.html#depotbays) face the lane south of the [north parking strip](../index.html#northparking). At Huoli, open the [gate](../index.html#huolientry), [booth](../index.html#butterflygate), [bridge](../index.html#poolcrossing) and [paired elephants](../index.html#stonepair). Use **Walk nearby** to start on the promenade.

Under **Jinshan Avenue West · Signs and lanes**, follow the [north exit](../index.html#jinshanexit) to the [merge](../index.html#jinshanmerge) and [service signs](../index.html#jinshansigns). The [overhead view](../index.html#guangtai) shows the six openings of the neighbouring expressway. The [source notes](jinshan-cut.md) distinguish that road from the rideable tunnel.

Under **Northern landmarks**, start at the [main gate](../index.html#outergate), go to the [metro steps](../index.html#exitb) and [bus terminal](../index.html#boarding), then follow the hotel and 迎福路 west to the [convention centre](../index.html#convention) and [club fountain](../index.html#clubwest). In the game these are in **Places → Photo views**. Choose **Walk nearby** to start on the road beside the site. The location label uses the nearby station entrance and bus platforms in preference to the more distant map centres.

To rebuild from the repository root with Playwright and Chromium installed, run these commands in a shell with `CHROMIUM_PATH` pointing to the browser.

```sh
mkdir -p dist/views/photos
python3 -B tools/standalone.py dist/clifford-offline.html
export RIDE_URL="file://$PWD/dist/clifford-offline.html"
RIDE_PROOF=dist/views node tests/street-review.cjs
for quality in compact full; do
  RIDE_QUALITY="$quality" RIDE_PROOF=dist/views/photos node tests/photo-views.cjs
done
node tools/street-gallery.mjs
node tests/street-gallery.cjs
node tests/gallery-launch.cjs
```

Open `dist/views/index.html`. The URL follows your selection, so a bookmark like `dist/views/index.html#fuyi` reopens the corresponding location. Keep the screenshot folders beside it. The game itself needs only `dist/clifford-offline.html`. The images in the gallery are rendered frames from the build. The original photos and video remain private.

## Compact street checks

The [first pass](https://github.com/Sir-Teo/clifford-ride/commit/ba9def57a15def56433ceb2cc4647b0fcd972e9a) covered four locations at 960 × 540 in compact mode. The hospital, clock and boarding views were also inspected at full detail. The hospital view exposed two roadside trees hiding the large crown. The model now omits those trees. The clock, terminal glass and hospital marker replace missing or generic details. For the next comparison use the same sightline at [full](https://teozeng.dev/clifford-ride/?quality=full#xueyuannorth) and [compact quality](https://teozeng.dev/clifford-ride/?quality=compact#xueyuannorth). Look for disappearing details, floating objects and blocked sightlines as the camera moves.

- [x] **Hospital junction** · [#hospitalgate](https://teozeng.dev/clifford-ride/#hospitalgate) is a fixed view. Compare the flare, emblem, bilingual wall and tower roofs with the [hospital photograph](hospital.md#钟屏岔道-approach). Check that the letters remain legible against the stone.
- [x] **Resort** · Open [#clubclock](https://teozeng.dev/clifford-ride/#clubclock) or start at [#club](https://teozeng.dev/clifford-ride/#club), ride south about 64 m and look left. Compare the [clock hands and ironwork](water-club.md#the-clock-entrance-from-the-lane), then look under the glass for lights and door pulls.
- [x] **Terminal** · Use the fixed [#boarding](https://teozeng.dev/clifford-ride/#boarding) view to compare the [projecting glass edge, fittings and downlights](transport-roof.md#south-entrance-details). Check whether the planting wraps behind the right fan.
- [x] **School crossing** · Ride [#xueyuannorth](https://teozeng.dev/clifford-ride/#xueyuannorth) towards 鸿福路. Compare the striped cone faces and hanging cord with the [December 2022 Baidu street views](school-garage.md#the-crossing-at-鸿福路). Watch the tyres cross the yellow teeth before the zebra.

## Approaches to the hospital and office

The second pass used compact mode. On a simulated mobile screen, the rider cleared the red crossing and the speed table. From the office start, steering left with the bend took the bike under the bridge and past the supports.

- [x] **钟屏岔道** · Ride [#hospitalcrossing](https://teozeng.dev/clifford-ride/#hospitalcrossing) southeast and compare the blue sign stack, yellow guidance strip and nine bars with the [January 2021 panorama](hospital-crossing.md).
- [x] **福怡路** · From [#fuyi](https://teozeng.dev/clifford-ride/#fuyi), pedal south to the [hospital driveways](fuyi.md#speed-table-between-the-hospital-drives). The model shifts the table 3 m south of the December 2022 estimate to clear a dash.
- [x] **迎福路** · Compare [#officelink](https://teozeng.dev/clifford-ride/#officelink) looking west with the [January 2021 soffit views](office.md#under-the-bridge-on-迎福路).
- [x] **West of the bridge** · Compared [the two entrances](office.md#convention-centre-and-crossing) and both halves of the crossing at x = 656.85 m with the January 2021 views. From [the club frontage](../index.html#clubnorth) the crossing now spans the painted centre line. The [western entrance](../index.html#clubwest) shows the four canopy posts and fountain together.
- [x] **Clubhouse lane junction** · Start on [福华路](../index.html#fuhuaride) and continue past the two black and yellow refuges towards the mall bridge. Compare the [signals](../index.html#fuhualights), [club access lane](../index.html#clubturn) and [east zebra](../index.html#yingfueast) with the [street references](fuhua-junction.md).
- [x] **Clifford Suites** · From the [south corner](../index.html#suitessouth), compare the flags and layered planting with the [2022 roadside views](suites-shops.md). The [shop windows](../index.html#suiteswindow) and [entrance on the east](../index.html#suitesdrop) share the refitted footprint.

## Earlier work to revisit by district

The [gate, metro and divider work](https://github.com/Sir-Teo/clifford-ride/commit/8dd9af6285a09f336f1d260cdafe2c75753da8fa) and [18th Street panorama](https://github.com/Sir-Teo/clifford-ride/commit/cb6caf61b0c5ec49d63dfa3749d026f26b3b07f9) predate this batch. For uncertain spacing, compare the [overhead plans](neighbourhood-review.md#overhead-comparison) with the cited imagery before changing the street.

- [x] **Gate approaches** · Checked the [front](../index.html#outergate) and [reverse](../index.html#innergate) in both modes by day and night after the booth and [median changes](gate-approach.md).
- [x] **North entrance** · Checked the [gate readers](../index.html#gatecheck), [exit booths](../index.html#gateexit), [hospital arch](../index.html#hospitalarch) and [fountain](../index.html#hospitalpool). From [福怡路](../index.html#fuyidrive), inspect the [dim sum counter](../index.html#baodao) and [fruit shop](../index.html#fuyimarket) across the road.
- [x] **Metro and hotel** · Reviewed [Exit B](shiguanglu.md), the [terminal crossing and boarding doors](transport-roof.md), the [south hotel entrance](clifford-hotel.md) and the [gold leaf fountain](office.md) in the two lighting conditions and both graphics modes. Checked the switch to riding at the station and terminal with a 320 px viewport.
- [x] **鸿福路** · Rode 1,030 m through [the tunnel](hongfu-tunnel.md) in daylight and rain at night, and 119 m towards the [school bridge and entrance 6](wonderland-food.md). Compared the [Mingwang glass bridge](mingwang.md) and its floral sign from the south and southeast.
- [x] **Clifford Square and 活力花园** · Matched the [old terminal’s west end](oldyard.md) to the two January 2021 street views. Rode [108 m east](../index.html#shelters) and [118 m west](../index.html#depotlane) at the [folded roofs](vehicle-yard.md). Checked the [Huoli crossing](huoli-garden.md) by steering through all nine spans.
- [x] **学院路 and 绿怡花园** · Checked the [garage, flat lane and booth](school-garage.md), [three entrances around the lawn](academy-plaza.md), [No. 2 and the SUV from the turn](garden-traffic.md) and [paired and detached porches on 九街](garden-ninth.md). The [phone comparison](garden-lane.md) retains the view from the terrace.
- [x] **Villa streets** · Checked the [A区 signs and planters](aqu-evidence.md), [B区 canopy and speed bump](bqu-evidence.md), [C区 arches on two different floors](cqu-evidence.md) and [E区 court railings and glazed stairs](equ-evidence.md) by day and night. Rode 548 m from seven starts per graphics mode, including [福祥十街](../index.html#fuxiang10), [福临十一街](../index.html#fulin11) and [福华二十二街](../index.html#fuhua22).
- [x] **East schools and sports** · Rode through both [Cultural Club gates](culture-club.md), past the [kindergarten](elite-kindergarten.md) and the [福宁路 parking lane](funing-road.md), and checked the [毓贤学校 entrance, track and covered walk](yuxian-evidence.md). Moved the 福华二十街 start clear of the diagonal parking and rode 114 m east in each mode.
- [x] **West schools and 晋福路** · At [祈福名都](mingdu-evidence.md) enter via [the right lane](../index.html#mingduentry) and ride 83 m to the cross path. Check the [circular garden](estates-school.md) from [the entrance](../index.html#estatesdrive). At [毓秀小学](yuxiu-evidence.md), ride 96 m up [the slope](../index.html#yuxiuclimb) then inspect [No. 13](../index.html#yuxiupost). Compare [毓正小学](yuzheng-evidence.md) with the [gym](../index.html#yuzhenggym) on the bend and [care home forecourt](../index.html#carelane). Both graphics modes support all six new starts.
- [x] **Western hills** · Ride [七街](../index.html#seventh) and cross the [山泉居 stream](shanquan-evidence.md). Follow [the gate drive](../index.html#moonentry) around the [月明轩 fountain](yueming-evidence.md). The [Hillside Club wing](crescent-club.md) follows the later photos and aerial. From [the oval](../index.html#rainbowoval), check the angled parking and the [迎风阁 entrance](breeze-evidence.md) across the road. The ride test covers the bridge, both fountain approaches, club forecourt and both sides of the parking junction in both modes.
- [x] **Southwest slopes** · Rode 67 m up and 65 m down through the [晓峰园 tower gap](xiaofeng.md), climbed both [康怡雅园 streets](kangyi-villas-evidence.md) and checked the [fan gate and fountains](haiqing-evidence.md), [康怡三街 balconies](kangyi-evidence.md) and [scooter walk](kangyi-infill.md).
- [x] **湖景居** · Rode 627 m from [十二街 to 十八街](hujing-evidence.md) via 湖景路, 285 m along [湖景一街 into the L garden](lake-street.md), 88 m past the [station](fire-station.md) and 38 m along its shelter walk in both modes.
- [x] **Clifford Lake** · Checked the [west fan](lake-walk.md), [view across the water](lake-view.md), two rides around the [plaza pool](lake-plaza.md) and the [jetty](lake-recreation.md). Hold W from [#lakepier](../index.html#lakepier), then press S to reverse from the rail. Compare the cap and fabric peaks with Photo 1.
- [x] **Lake and east shore** · Compared garage widths on [豪景西路](hupan.md), the low row on [倚湖路](yihu-road.md) and the sign and glazed entrance at [天湖居](tianhu.md). Rode from [#hupangap](../index.html#hupangap) to the lane and from [the school gate](lakeside-kindergarten.md) around the slide to the portico in both modes.

## Map stops and automated coverage

The [map approach review](map-approaches.md) follows the bike from all 20 pins and records the six alternate starts and two club approaches. Reproduce the longer turns in 湖景居 and 康怡居 with `RIDE_URL=http://127.0.0.1:8791/ node tests/lakeview-loop.cjs`. It drives five routes in both modes with keyboard events and checks the simulated steering line for collision corrections.

[Map ride](https://teozeng.dev/clifford-ride/?quality=map) projects each [stop](../navigation.js) onto a nearby rideable road. The groups below track a ride up to a recognisable entrance or street in each area.

Both rendering modes passed all 20 start checks on the local build. The shortest forward move was 2.14 m at the lake. An inspection of the 40 starting images showed clear paths ahead at the gate, lake and 千色园 redirects. At stop 6 a parked van appears on the right edge. At 18 a car is close to the shoulder. The approach checks include the turns past these vehicles.

- [x] **0–4** · Clifford Avenue, Clifford Hospital, Clifford School, Main gate, Clifford Lake.
- [x] **5–9** · Lakeview homes, Lakeside towers, Hilltop towers, Mall and towers, Zone A villas.
- [x] **10–14** · Clifford Estates School, “Metro, Line 22”, Clifford Wonderland, Tiled-roof homes, Kangyi homes.
- [x] **15–19** · Zone E villas, Clifford Hotel, Mingdu towers, Hillside towers, Qianse Garden.

For **千色园**, check the [garden path](../index.html#parkride) in both 3D modes. Compare the rabbit and tortoise with the [photo view](../index.html#tortoise). The [brick walk](../index.html#brickride) starts farther south. In the fixed-stop route planner the garden stop lies on the lane east of the [stone plaza](qianse.md).

Run from the repository root. The [street bookmark test](../tests/ride-starts.test.mjs) checks pose data and distance to a rideable road. The route audit compares connectivity before and after junction repairs. The atlas writes a matching CSV with road indices.

```sh
node --test tests/ride-starts.test.mjs
node tools/route_audit.mjs /tmp/ride-routes.html
node tools/ride_atlas.mjs /tmp/rides.html
```

The current export has **380 distinct ordered pairs** (20 × 19) on **93 distinct road indices**. Reverse a [sample trip](route-planner.md#what-to-try-first) to check one-way differences, then explore side streets outside those paths. The [map browser tests](route-planner.md#check-the-current-map) exercise controls. The [older guided runs](route-planner.md#historical-coverage-and-faults-in-the-former-guided-build) measured a previous build. Neither establishes visual accuracy in the current 3D ride.

The [estate index](estate-survey.md) opens local cameras for individual road segments, assembled roofs and original map footprints.
