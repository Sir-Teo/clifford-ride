# Guangzhou street names at junctions

The [street signs](../street-signs.js) use Guangzhou’s blue ground and white lettering on both east–west and north–south streets. [Nansha District Civil Affairs](https://www.gzns.gov.cn/zfxxgkml/gzsnsqmzj/zwdt/content/post_11027135.html) explains the citywide sign guidance. Its [photographs](https://www.gzns.gov.cn/img/1/1697/1697577/11027135.png) show Chinese names, a second line in uppercase pinyin and a compass point in Chinese and Latin letters at either end. These are examples from another Guangzhou district. The placement, dimensions, colour values and post profiles in Panyu are illustrative.

All 439 posts retain the game’s junction placement rules. Each plate runs parallel to the local street segment. The two faces swap compass ends so that west stays west when the rider crosses the street. Curved streets use the closest cardinal axis at the post. Each post shares one instanced metal profile. The two faces use one canvas per street name and orientation. Only nearby plates are built.

The exported name is always primary. The second line uses hand-entered Mandarin readings and separates street types such as LU, JIE and DADAO. Numbered rows use digits following [the national geographical name spelling rules, item 7](https://www.moe.gov.cn/ewebeditor/uploadfile/2015/01/12/20150112161950748.pdf). The readings are game transcriptions, not a survey of individual Roman spellings. 409 plates include a reading. For the remaining 30, including a route code with a parenthesised name, the game keeps the map text alone.

Run `node --test tests/street-signs.test.mjs` to check road alignment, both texture faces, readings and clearance of the posts.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
