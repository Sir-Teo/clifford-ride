# The four-storey building beside the fire station

From the road south of 晓峰园, look south past the trees. The [hall east of the fire station](../index.html#survey/-380/844/180/6/60/2.15) has five dark door bays facing 湖景一街 and three rows of windows above them. The short flight of steps and the sloping walk to its east reach the same landing.

## What the records establish

- [OpenStreetMap way 1281957999](https://www.openstreetmap.org/way/1281957999) supplies a 37.8 × 20.5 m outline. Its only tag in the source snapshot was `building=yes`. The six levels of apartments previously shown here came from the general building generator.
- [Guangzhou's 2023 library directory](https://wglj.gz.gov.cn/ggfw/whl/whcgylb/content/post_8901892.html) places 祈福社区分馆 on the second floor of the neighbourhood committee building next to the fire station. The [city's March 2023 dining directory, row 786](https://www.gzns.gov.cn/mzxx/content/mpost_8949772.html) also places the community dining room beside 晓峰园消防站. The [local cycling account](https://www.ciaonihon.com/338534/) describes a service centre immediately after the station on the way east.
- [Nanfang Daily](https://news.southcn.com/node_ac2b0b62a4/e20ff9ed63.shtml) describes just over 1,500 m² of space for the community facilities, including the library and dining room. The earlier two-level estimate matched that area to the full footprint. The report gives combined programme space and does not establish the full building height.
- The [Zhongcun directory](https://www.panyu.gov.cn/jgzy/zzfjdbsc/fzqrmzfzcjdbsc/kscj/) lists a different street number from the 2023 library directory. The exact match between the service centre and the outline remains an inference. The lettering on the two small blue plaques is unresolved.

## 3 May 2017 street views

The [west view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705031017332339B&from=PC) shows the narrow lane dividing this building from the fenced fire station. At its left, two [blue plaques](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705031017332339B&from=PC) sit beside the west door. The [middle view](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705031017362239B&from=PC) shows dark door openings under a projecting charcoal grid. The [tile above](https://mapsv0.bdimg.com/?qt=pdata&pos=2_15&z=5&sid=09004800011705031017362239B&from=PC) shows a further two rows of casements and louvres up to the roof. The [east angle](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705031017383349B&from=PC) resolves the three thin bands of glazing where the grid ends. The imagery establishes the 2017 elevation. Current occupancy and alterations are unverified.

These camera positions correspond to Baidu projected coordinates (12616096.50, 2610435.05), (12616117.66, 2610434.34) and (12616134.47, 2610434.36). The game follows the four mapped corners. The ordering of the lane, station fence, windows and end wall identifies the building. Camera coordinates are not used as game metres.

## Reconstruction

Both graphics profiles now show the same exterior. The earlier centre canopy and two standalone piers were removed. The 14.89 m height above the landing, window spacing, less visible sides and rear, stair count and lateral ramp are estimates. The level landing, seven steps and side ramp retain the previous walkable approach. The exact match between these facilities and the community building is still uncertain.

Run `node --test tests/service-hall.test.mjs tests/compact-grounds.test.mjs tests/station-ride.test.mjs` to check the source guard, model and compact replacement. Run `node tests/service-hall-walk.cjs` with and without `WEBKIT=1` to follow the 65.56 m route over the landing and down the ramp. The two profiles each use 2,846 source triangles for the fitted hall and approach. No new textures are loaded.
