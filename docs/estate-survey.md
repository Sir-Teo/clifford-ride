# Street and building index

The [local estate index](../dist/estate/index.html) links the source map, the game geometry and the standalone ride. The generated files stay on the local machine. Open a layer, enter a record number or name, then choose **Street view** or **Overhead**. The road layer offers the two camera directions independently of whether riding that way is legal. The game itself still applies its usual ride rules.

## Local survey coverage

The review covered 19,493 distinct Baidu panorama previews from the survey area, using contact sheets and selected larger perspective views. This count covers the collected camera IDs. It does not establish complete coverage of Baidu, every direction, or the current state of each property.

| Game or source records | Total | At least one nearby reviewed camera | No nearby camera |
| --- | ---: | ---: | ---: |
| Roads and paths | 1,115 | 879 | 236 |
| Scene roofs | 5,370 | 4,287 | 1,083 |
| Source footprints | 5,785 | 4,219 | 1,566 |

The road threshold is 14 m and the footprint threshold is 45 m. A nearby camera can look away or be behind a wall. The local index uses the game’s own street views for 5,138 roof groups and overhead views for the other 232. The two-dimensional map has a separate set of 5,511 selectable outlines, including individual units and shop fronts that can share a roof.

## Rebuild

Use Node, Python with NumPy and Shapely 2.0.7, and the project data. All commands run from the project root.

```sh
node tools/compact-map.mjs --check
python3 -B tools/standalone.py dist/clifford-offline.html
python3 -B tools/estate_survey.py
node --test tests/survey-camera.test.mjs
node tests/estate-index.cjs
```

### Render the previews

With the game available from an HTTP server at the project root, run the following after generating the index. Supply the same optional references directory in both index builds. The second build checks the identities and camera poses of all the rendered files and enables the preview controls. It leaves source records without a matching roof unillustrated.

```sh
RIDE_URL=http://127.0.0.1:8792/ QUALITY=compact node tools/estate-frames.cjs
RIDE_URL=http://127.0.0.1:8792/ QUALITY=full node tools/estate-frames.cjs
python3 -B tools/estate_survey.py
node tests/estate-index.cjs
```

Each run renders 5,370 roof views and 2,230 road directions through the actual WebGL scene, including overhead angles when the street is too narrow to see the facade. The runner checks the camera position and WebGL state. It saves each JPEG with its own entry in the local frame log. A repeat run resumes missing frames and refreshes changed angles. Set `SELECT='.'` to redraw everything after a scenery change, or use a pattern such as `SELECT='^(r580|v580|b5355)$'` for individual records. The street views are game renders. The nearby Baidu links open the external panoramas separately.

The browser check uses Playwright with Chrome. To include local street references, pass `--references DIRECTORY`. The directory contains a `locations.json` object keyed by Baidu panorama ID, with the provider coordinates `X` and `Y`, estimated game position `x` and `z`, and optional street name `n`. The second input, `reviewed.txt`, lists the IDs inspected. The index only includes links for IDs present in both files. No source photographs, street tiles or external requests are needed to build or open the index. Opening a Baidu link uses the internet.

## How to interpret the records

* **Roads** follow the 1,115 centre lines after preparation in the game. They include paths, access roads and the surrounding streets. Each line is divided into equal intervals at most eight metres long. The reference count is the number of interval midpoints within 14 m of a reviewed camera. A nearby parallel road can contribute a hit.
* **Scene roofs** follow the 5,355 assembled outlines in the [compact export](../tools/compact-map.mjs), the [convenience store](qianse-mart.md) and [14 western commercial roof groups](west-park.md). The camera search checks points along streets at intervals of ten metres or less. It rejects points less than 3.65 m from the selected outline or less than 1.4 m from an intervening wall and tests lines to each roof centre against surrounding footprints. The overhead angle remains available where no clear line was found. These are two-dimensional estimates. Trees, vehicles, heights, bridges and roof overhangs affect the actual picture.
* **Source footprints** include all 5,785 [original records](footprint-sources.md). Intersections above 0.25 m² link them to the assembled roofs. Intersections are geometric, so a source ring can overlap several new roofs and one roof can span several original units. The 69 original rings without a surviving overlap correspond to four metro records, 35 湖景居, seven A区, four C区, twelve E区, one 月明轩 and six 康怡雅园 records in the district replacement sets.
* **Street references** use approximate registration. A camera within 45 m of a footprint can face a different building or be on another street. The address and the number of floors are only as reliable as the evidence for that site. The camera links allow comparisons at street level.

The local exports include `roads.csv`, `roofs.csv` and `footprints.csv`. Source IDs follow the pinned game dataset. Roof IDs can change when models are added. The local camera fragment stores the eye position, clockwise bearing from north, vertical angle, vertical field of view and height above the terrain. For example, [the shop at 千色园](../index.html#survey/98.7/-292/112/-3/57/2.42) is visible across 绿怡东路.
