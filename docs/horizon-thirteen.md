# 天湖居 · The two steps beside 13座

From [the seats outside 13座](../index.html#survey/1354.3/239.35/230/-6/70/2.12), pass the yellow hedge and turn right beside [the gold scooter](../index.html#survey/1350.3/243.15/234/2/78/2.67). Two low steps lead onto [the wide garden walk](../index.html#survey/1348.92/229.64/206/-6/68/2.44) between the tower and the atrium.

## What is visible

Baidu photographed the court on **2 May 2017**. The road is 祈福天湖一街, between the [two booths](horizon-bend.md).

* [Looking across the court](https://map.baidu.com/@12618008.83,2611097.51,19z#panoid=09004800121705021703227499B&panotype=street&heading=235), three pale pipes run up the white wall beside a narrow window. The next panel has a horizontal grille with a wider green window beyond it. A red standpipe, a bright yellow-green hedge, stones and rows of small clipped trees frame the paving. The purpose of the pipes is unknown.
* [Looking back past a stone pier](https://map.baidu.com/@12618013.06,2611092.53,19z#panoid=09004800121705021703213059B&panotype=street&heading=247), a gold scooter is parked on the lower paving. The two pale steps and the stones at their ends are visible to its right. The main garden path continues beyond them.
* [From the atrium](https://map.baidu.com/@12618000.28,2611106.76,19z#panoid=09004800121705021703252659B&panotype=street&heading=226), the steel posts mark the opening onto that path. [Looking towards the two lobby doors](https://map.baidu.com/@12618019.85,2611085.54,19z#panoid=09004800121705021703193249B&panotype=street&heading=228) establishes how the stone pillars and white upper courses turn the corner.

## Fit and limits

On building 1147 the arcade, grille wall and narrow window stack follow edges 10, 11 and 0. They meet the existing entrance on edge 9. The [other side](horizon-fork.md) faces 12座. The full ring is 26.17 m inside 祈福新邨 and 11.47 m inside 天湖居. Including the wall projections leaves 25.21 m and 10.49 m respectively. The garden fits both boundaries with 25.61 m and 10.27 m to spare.

The new paving joins the seated area to the existing path at station 704.46 m on road 241. The 2.59 m opening cuts through four paving divisions along its edge. Each step rises 111 mm. These dimensions, sill heights, upper window repeats, the garden light, plant species and the scooter model and position are estimates. No additional road or public route was inferred.

## Checks

[Garden tests](../tests/horizon-thirteen.test.mjs) check both tyre contacts, rider height across the paving and both rises, and the four gaps between the five steel posts. [Wall tests](../tests/horizon-returns.test.mjs) check the custom panels in both graphics profiles. Compact graphics retain the three separate pipes and the projecting lower slats, with a shared texture for the thinner rows above them.

Both profiles were checked at 715 × 402 pixels. With moving traffic disabled, all 12 bicycle rides over the new branch passed in both directions combined. Both five-post paths retained all four gaps in both directions, with 32 passes and no sideways deflection. Roads 240 and 241 passed in both directions in both modes without retries.

Map geometry © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Photographs remain with Baidu.

## At the garden path mouth

[Look back from 13座 towards the five posts](../index.html#survey/1351.8/236.1/312/-17/69/1.64). In the [2 May 2017 close view](https://mapsv0.bdimg.com/?qt=pdata&sid=09004800121705021703227499B&pos=2_5&z=4), the post nearest the seating court leans toward two in-line grates. [One camera farther along](https://mapsv0.bdimg.com/?qt=pdata&sid=09004800121705021703213059B&pos=1_2&z=3) confirms the lean at the same end of the row. The view does not establish its current condition.

The [path model](../horizon-paths.js) offsets the top of this post by an estimated 166 mm toward the court and keeps its base fixed. The grates fit the outer paving strip using the existing drain material. Their dimensions are estimates. The open eight-sided shaft and two grates together use 12 fewer triangles than the original capped shaft. The separate top cap remains in place.

[Geometry checks](../tests/horizon-paths.test.mjs) compare the ten post bases with their caps and the grates with the path level. In Chromium and touch WebKit the same walker passed through each of the four openings in both directions, covering 148.47 m per profile with a maximum step of 5.54 cm and no WebGL errors. Each check started on the apron at its own opening.
