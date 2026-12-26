# Clifford School athletics deck and garage

The school’s northern running track stands above an underground garage. The [20 May 2019 南方都市报 report, hosted by 羊城派](https://ycpai.ycwb.com/ycppad/content/2019-05/20/content_405770.html) describes four underground parking levels and one above-ground level. It quotes the posted approval for 2,598 motor vehicle spaces. Its [construction photograph](https://ycpai.ycwb.com/ycppad/pic/2019-05/20/67b14366-0952-4ff6-8f07-7c4ccd3b51ff.jpg.2) shows long ventilation openings, horizontal grilles, pale tiled framing and projecting piers. The [municipal environmental assessment, PDF page 111](https://sthjj.gz.gov.cn/attachment/7/7759/7759625/10033382.pdf#page=111) places the track directly across 学院路 from 绿怡花园, south of 鸿福路.

The ride keeps the existing track footprint. [The garage model](../school-garage.js) sets the playing surface approximately 4.7 m above the carriageway at the western frontage. The running lanes, striped pitch, goals, bleachers, scoreboard and floodlights share this level. The school side of the deck has pale soffits, dark retaining walls, blade grilles and two covered vehicle openings. Nearby trees and shrubs are retained outside the footprint and driveways.

The deck height, absolute positions and widths of the openings, scoreboard proportions, colours, signage, columns and railings are visual estimates informed by street photographs. No surveyed garage plan was available. The visible ramps crest under the canopies and lead to barrier arms. Underground floors and vehicle circulation are outside the playable area.

## Cross-checking access on 学院路

Baidu Maps distinguishes a [two-way opening](https://map.baidu.com/mobile/webapp/place/detail/qt=ninf&uid=4555ed4bbad1b07cbb17e70f/) at the [west gate](https://map.baidu.com/mobile/webapp/place/detail/qt=ninf&uid=c61fb210d034c74114c8f619/) and a separate [outbound opening](https://map.baidu.com/mobile/webapp/place/detail/qt=ninf&uid=7218dda2dcff8008d92f2832/) approximately 104 m to the north. This is the difference between the two public map markers, adjusted for projection scale at the local latitude. The model splits the former single opening accordingly. The [estate east gate](https://map.baidu.com/mobile/webapp/place/detail/qt=ninf&uid=7ea7576110a0a0a5220262fb/) is roughly 34 m farther south than the two-way opening. We use the mapped connection to 学院路 near 十六街 as a tentative anchor for that gate. Shifting this anchor moves both openings.

These are public place markers. They do not establish the position of any individual residence. No Baidu panoramas or tiles are included.

Run `node --test tests/school-garage.test.mjs` to check the deck clearance, ramp surface, collision boundary, bilingual signs and plant filter.

## Gymnasium facing the track

The north elevation of the existing four-storey gymnasium (footprint 5773) follows the field photographs. Nine glazed bays sit between projecting pale pilasters. Recessed spandrel panels separate the blue-green windows on successive floors. A stepped cornice shelters the bilingual gym sign, with paired louvred service flues above. The depth of the reveals, mullion spacing and flue dimensions are estimates. The original footprint, roof vault and neighbouring teaching block remain in place.

## Southern school wing and C区

[The campus layout](../campus-layout.js) follows a visual comparison with [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08cc918a9f) at zoom 17. The school’s southwest wing (766) wraps around two small open courts with a connecting wing between them. The original map supplies the outer edges and floor count. Each court has a 20 cm seam to the west wall so the roof, walls and collision geometry can use one polygon. Twelve existing trees and shrubs move clear of the gym apron, covered court and theatre entrance.

East of the school, all 640 C区 terrace plots line up with the sixteen paired rows visible from above. A continuous reddish roof band runs across the north pair and continues down the eastern group for another four pairs. The model uses tiled roofs on those 112 homes and flat roofs elsewhere, changing 84 of the previous roof choices. Individual finishes, roof slopes, plant positions and courtyard dimensions are estimates. The map export stays unchanged and the ride contains no aerial tiles.

Run `node --test tests/campus-layout.test.mjs` to check the open courts, terrace lots and vegetation clearances.
