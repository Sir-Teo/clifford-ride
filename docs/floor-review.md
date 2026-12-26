# Which floor counts should change?

The table compares the original game export with its pinned map sources. It records 186 disagreements. A separate [runtime change in 翠怡居](qinglu-model.md#joining-the-northern-pairs) joins 148 matching four-storey records into 74 estimated five-storey blocks. Both source counts stay at four in the export comparison.

For the remaining groups, look for a source that identifies the block and specifies its above-ground storeys. The most useful next check is **天湖居**. An independent description identifies a set of 12 towers, the same number as the disputed footprints, and gives each one more floor than the game. The description is secondary evidence. It does not supply a numbered plan.

## Review the evidence by location

| Review group | Exported records | Game export | OpenStreetMap | What the other evidence says |
| --- | ---: | ---: | ---: | --- |
| North of 蝶舞七街 | 68 | 6 | 4 | A photo shows six levels in one stack. Lianjia lists 68 buildings averaging 24 homes each. |
| South of 蝶舞七街 | 92 | 6 | 4 | The transactions support six storeys. Portals report 89–90 buildings. No verified schedule was found. |
| 倚湖湾 | 14 | 30 | 33 | A September 2017 property guide supports 33. A separate phase includes low-rise housing. |
| 天湖居 | 12 | 17 | 18 | The same guide reports 12 towers of 18 floors. Individual listings report 17. Check the treatment of the ground floor and roof. |

The [2017 guide by 广州买楼](https://www.sohu.com/a/193641579_692817) covers all three game zones. It is one source across the table. The earlier [listing comparison](building-evidence.md#what-a-second-source-changes) gives contrary examples. Listings can report marketed floors, repeat upstream data or omit non-residential levels. OpenStreetMap's [level convention](https://wiki.openstreetmap.org/wiki/Key:building:levels) counts above-ground storeys and treats roof levels separately. None of those numbers is a directly measured height.

## Why the two street filters matter

The [Guangzhou Gazette, May 2025, PY0108, page 24](https://www.gz.gov.cn/attachment/7/7950/7950443/10611451.pdf#page=24) lists 康怡居 and 蝶舞轩 separately. Game zone 7 covers both. The 2017 guide describes the groups as neighbours and assigns street seven to both ranges. It describes six floors with four units per landing. [A historical transaction list](https://gz.esf.fang.com/chengjiao-a078-b07467/h37-i35/) also contains six-floor examples for 康怡居, without a link to individual game outlines. The evidence supports targeted review of the four-level tags.

A [review of sixteen exterior views, sales records and building totals](diewu-evidence.md) supports six as the typical floor count in both groups. The [game façade model](diewu-model.md) uses this estimate for all 160. None of these sources maps all the individual outlines to an approved plan.

The [map tool](../tools/building_review.py) finds the single exported 蝶舞七街 street, then compares **every** exterior vertex of each disputed ring against the street’s full north–south extent. Local Z increases southward. The 68 northern outlines lie wholly north of Z 402.2 m, including new match 1062. The 92 southern outlines lie wholly south of Z 402.6 m. The export's named 蝶舞八街, 蝶舞九街 and 蝶舞十街 are north. Several 康怡 streets are south. The dashed street and the CSV column `review_filter` show a geographic partition for checking the map. It has no legal boundary status. A future footprint overlapping that band requires review.

## Separate the high-rise phases

A [December 2011 report on 倚湖湾 Phase II](https://m.fang.com/news/gz/0_6632138.html) describes seven five-storey buildings and distinguishes the lakeside first phase. A five-storey advertisement alone cannot settle the height of a tower. The [February 2006 launch report](https://finance.sina.com.cn/roll/20060210/1158544708.shtml) is useful for dating the development. A [provincial environmental report, page 190](https://gdee.gd.gov.cn/attachment/0/358/358795/2339742.pdf#page=190) identifies roofs at 倚湖湾 1 and 16. Neither reference supplies an approved count for these 14 outlines.

The local OSM snapshot names 倚湖湾 blocks 1–3, 5–13 and 15–16, and 天湖居 blocks 1–3 and 5–13. Numbering skips entries. The highest number is a poor estimate of how many buildings exist. Changesets [171611938](https://www.openstreetmap.org/changeset/171611938) and [171612215](https://www.openstreetmap.org/changeset/171612215) are useful starting points for the individual way histories. Shared edits make correlated errors possible.

## Verification workflow

1. Start with the [Guangzhou presale permit search](https://zfcj.gz.gov.cn/zfcj/sjcx/yszcxQuery/index.html). The portal describes a transition on 1 July 2005. Search the 2003 and 2006 developments separately. Use the developer, approved project address and case number to locate the right phase in the [planning archive](https://ghzyj.gz.gov.cn/ywpd/cxgh/ghxkgsgb/phgbnew/gbt/index.html).
2. Match a numbered outline and its neighbours to an approved site plan. Retain the source URL, issue date, document number, block, phase, exterior shape, podium, basement, roof and counted above-ground floors. Check rights before reproducing any plans. A [municipal archive notice](https://ghzyj.gz.gov.cn/xwzx/tzgg/content/post_9011182.html) describes an application route for planning decisions. No application was submitted.
3. Compare rows in the full export with the floor rule that generated them. Review one block at a time. If verified, update that rule with an explicit source and regression test, then compare sightlines, shadows and collision geometry.
4. Keep conflicting or unidentifiable blocks in the review list. A machine-estimated height such as [GlobalBuildingAtlas](https://essd.copernicus.org/articles/17/6647/2025/) can help rank outliers. Its [height and LoD1 data have noncommercial terms](https://github.com/zhu-xlab/GlobalBuildingAtlas#license-notice) distinct from the polygon products. None of those data were imported.

Run `python3 -B tools/building_review.py review.html` to inspect the records. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
