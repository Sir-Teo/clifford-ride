# Mapping, sources and credits

[Play Qifu](https://teozeng.dev/clifford-ride/) · [Documentation](README.md)

## What is real

- OpenStreetMap supplied streets, names, water features and 1,913 of the exported building records. Local generators supplied 3,872 more. The game regularly estimates floor counts.
- By eye from aerial pictures, good to a few metres: terraces in Zones A, B, C, E and 湖景居, villas, 海晴居 and 山泉居 blocks,
  祈福新村学校, tracks, courts, pools. Clifford Lake's shore, islands and woods, the outlines and courtyards of both schools,
  road widths, the roundabout, the avenue's palms and parking rows. Outlines in 青怡居, 康怡居, 绿怡居, the school and the hospital are moved 3 to 7 m to match.
- After photographs of each zone (looked at on a property site, not copied): white walls, arches in zones A to E, bowed
  balconies and green glass in the later zones, garden walls with hedges, pale concrete lanes, building years.
- Towers after photographs: green bay windows stacked up the corners, bowed balconies, peach or stone lower floors, an open
  frame on the roof. The original project cites sales records for floor estimates (天湖居 17, 迎风阁 18 and 31, 倚云居 31, 倚湖湾 30). Which wall has which
  window, and the towers' exact outlines, are not surveyed.
- 青怡居 (5 floors), 康怡居 and 蝶舞轩 (6) are the original game estimates. 蝶舞轩's corner bays, tiled eaves, gables and wall butterflies follow photographs.
- Zones A to E have three window layouts and the later low zones two. Mosaic, steel double gates and dark glass follow photographs; which row
  gets which layout is made up. Phones keep one layout per zone to save memory. Zone cards quote build years and home counts from fang.com.
- Stair towers, rooms built out over the gardens and roof edge heights on the low houses are made up. The pilasters follow a photograph of 绿怡居.
- The small white wall tiles follow photos of 祈福新村C区. A区, B区, C区 and parts of E区 share the 40 mm mosaic in `abc-mosaic.js`. Some other walls use the estimated 47 mm pattern in `world.js`.
- The [two shop buildings on 福怡路](fuyi.md) follow mapped footprints. The 39 storefronts illustrate a mix of tenants from listings of different dates. The precise units, frontages, displays and awnings are estimates.
- Generic shops elsewhere use an interior drawn behind the glass in the shader (`shopRoom` in world.js).
- Neighbours at the garden gates (`GATES` in landmarks.js) are made up.
- Garden fences, gates, house numbers, couplets, letterboxes, canopies, washing and parasols are made up; numbers count along each row.
- Garden zones: the channel, lagoon and wave court of 海晴居, the pool of 康怡居 and the basins of 蝶舞轩 have outlines from
  aerial pictures. The shell sign, picket fence, butterflies and stone screens follow photographs; where exactly they stand is a guess.
- The [main gate](gate-tower.md), Clifford School gate, hospital, hotel, traffic centre, [metro exits](shiguanglu.md), [312 coach](buses.md) and lake pier follow photographs.
- 祈福名都, 缤纷汇 and 名望天下 towers have dark window bands and white floors, after photographs of 祈福名都.
- Owners' changes (paint, tiled ground floors, awnings, glazed balconies, roof sheds, pergolas, solar heaters) are the kinds of
  thing seen in photographs or common in the region; which house has which is made up.
- Shopfront names round 祈福缤纷世界 are tenants named in a 2017 trade listing and in restaurant pages; some may have closed, and which
  unit each has is made up. Shop names elsewhere are plain trade words (fruit, pharmacy, hair), apart from a few mapped restaurants.
- Imagined: the exact windows of any one house, the rooms behind them, small shops and their insides, plants, cars,
  scooters, people, laundry, crossings, manholes, benches and bins, exact sign lettering, some storey counts.

## Evidence by topic

The local [street and building index](estate-survey.md) opens on the 278 roads and paths and 4,662 roof groups wholly inside 祈福新邨. The whole map includes 1,115 roads and paths and 5,409 roof groups.

See [city research, map updates and checks](city-methods.md) for the New York and Boston comparisons, source links, limitations and test commands.

- For future aerial checks, start with [中山珠海Andy仔房產 on Bilibili](https://space.bilibili.com/1601899458). The [video reference index](bilibili-references.md) links to useful timestamps and explains what the previews show.
- [青怡居, 绿怡居 and 翠怡居](qinglu-model.md) cover 588 entrance models across 662 exported outlines. The [photographs and sales records](qinglu-evidence.md) explain the paired northern blocks and the four- and five-storey rows.
- [The 160 walk-ups](diewu-model.md) include the five building plans in 蝶舞轩 and 康怡居. Select **Kangyi homes** in **Places** to explore the neighbourhood. The [photo and sales review](diewu-evidence.md) explains the six-storey estimate.
- [Clifford Wonderland](wonderland-model.md) covers the 24 towers, commercial floors, covered bridges and the nine illuminated flowers on the north plaza. [Evidence and photographs](wonderland-evidence.md) explain the height assumptions.
- [Distant hills](ridges.md) describes the elevation, land cover and building heights beyond the playable streets.
- [Tower elevations](tower-elevations.md) describes 95 numbered entrances, the mall roof and the [lakeside photographs](lakeside-evidence.md). [Clifford Hotel](clifford-hotel.md) documents the rebuilt façade and east approach.
- [Hospital and tower references](qifu-references.md) compare four buildings with a 2017 site plan and explain the five stepped roofs at 祈福名望天下. The runtime applies those corrections separately from the original export.
- [Terrace entrances](terrace-doors.md) explains how 3,254 gardens line up with front doors, how room lights vary and how roof additions are checked. [Window fittings](window-fittings.md) covers the planted grilles and air conditioners.

- [Development notes](development.md) cover the changes, repeatable checks and open questions.
- [Building sources](footprint-sources.md) explains the origins of all 5,785 game footprints. Run `python3 -B tools/building_review.py review.html` for a map and two CSVs. [Floor review](floor-review.md) covers 186 conflicts in the export and a separate runtime change to 148 northern records.
- [Shiguanglu](shiguanglu.md) documents the three metro entrances, the underground station and the bus sign.
- [Street lighting](street-lighting.md) covers the two NYC references and the lamp placement check. [Street signs](street-signs.md) and [curb drains](drains.md) explain the Guangzhou examples and what was inferred.
- [Summer rain](showers.md) covers local weather records, wet-weather traffic, reflections and rain sound.
- [Pedestrian crossings](pedestrian-crossings.md) covers the 122 usable paths and yielding behaviour. [Crossing paint](zebra-paint.md) explains how the stripes follow the road surface.
- [Traffic and brake lights](traffic.md) explains when drivers yield and compares historical vehicle contact measurements. [Metro glazing](street-detail.md) covers the contrast markings on 30 panes.
- [Scooter riders](scooter-riders.md) covers seated poses and local references. See also [wheels](scooter-wheels.md), [lamps](scooter-lamps.md) and [mirrors and plates](scooter-trim.md).
- [Passing traffic](traffic-sound.md) covers stereo sound and bus research. [Parked cars](parking-pose.md) explains how tyres follow sloping streets and raised bays.
- [Moving headlights](traffic-lighting.md), [wheel motion](wheels.md), [Guangzhou plates](plates.md) and [bus details](buses.md) cover the vehicle models and lighting checks.
- [Speed humps](speed-humps.md) and [tactile paving](tactile.md) cover street geometry and Chinese design references. [Walking animation](walking.md) describes the gait data.
- [Rendering measurements](render-submissions.md) compare nine matched street views and the aerial map on both viewport sizes.
- [Road audit](cruise-islands.md) traces the repaired loops and the remaining disconnected roads.
- [Place sources](place-facts.md) cover the bilingual discovery cards.

## Models by other people

- Cars: "Generic passenger car pack" by comrade1280, CC BY 4.0, https://sketchfab.com/3d-models/generic-passenger-car-pack-20f9af9b8a404d5cb022ac6fe87f21f5 .
  Changed: eight of the cars used, turned and scaled, repainted, plates added, simplified versions made.
- Scooter: "MOPED Derbi DS-50 Scooter" by Scanamatics (jake.martinez), CC BY 4.0, https://sketchfab.com/3d-models/moped-derbi-ds-50-scooter-5e3ba0954ffc4a8f853c86cb7fdaa91b .
  Scaled, simplified and repainted. Removed an emblem and added mirrors, fictional plates, running and brake lights and rebuilt moving wheels.
- People: Microsoft Rocketbox avatar library, Copyright (c) 2020 Microsoft, MIT, licence text in `models/ROCKETBOX-LICENSE.txt`. Changed: simplified, textures resized and merged, movements baked, seated poses fitted to the scooter.

## Map, elevation and textures

Map data © OpenStreetMap contributors, ODbL. Elevation from Mapzen Terrain Tiles, with SRTM and GMTED2010 data courtesy of the U.S. Geological Survey. Distant building groups use resampled European Commission Joint Research Centre [GHS-BUILT-H](https://registry.opendata.aws/ghs-built-h/) data for 2018 (CC BY 4.0). Land cover derived from © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Textures and skies: Poly Haven, CC0. three.js: MIT.

The `tex/` directory contains photographed surfaces and skies from Poly Haven (CC0). Morning rides use Sunflowers and sunset rides use Wasteland Clouds. The two school panoramas use [Rocky Ridge](https://polyhaven.com/a/rocky_ridge_puresky) by Greg Zaal and Jarod Guest.
