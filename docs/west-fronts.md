# The road west of 祈福新邨学校

[Start on the access road](https://teozeng.dev/clifford-ride/#estates). Heading north, the school is on your right. The low red roofs, long white block and diagonal roof are on your left. The [school plan](https://teozeng.dev/clifford-ride/layout.html#estates) shows all five outlines. The [district plan](https://teozeng.dev/clifford-ride/layout.html#estate) continues farther west to the [hall beside the two basins](west-works.md) and the [building with the western parking apron](west-yard.md).

## Working from the images

The north–south line of roofs follows the road between 晋福路 and 绿怡南路 in [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9). The capture date is unknown. In ride coordinates x increases east and z increases south. Coordinates below are estimates in metres.

| Roof | Approximate extent | Interpreted details |
| --- | --- | --- |
| Diagonal | x −860 to −814, z −108 to −71 | The pale seams run across the short axis. An angled façade faces a paved forecourt. The model assumes one tall level. |
| Long white building | x −835 to −811, z −68 to −3 | Two raised end covers, a parapet and a parking strip along the road. Nine levels including the plinth are an estimate. |
| Reddish T | x −841 to −809, z 16 to 60 | The stem continues south from the wider northern volume. Five levels are provisional. |
| Dark rectangle | x −819 to −809, z 34 to 60 | A narrow gap separates the outline from the stem of the T. It is modelled as a low flat roof. |
| Southern strip | x −834 to −809, z 62 to 73 | A shallow, three-storey return set back from the pavement. The apparent southern edge is less distinct in the tree shadow. |

The [January 2019 photograph](https://k.sinaimg.cn/n/translate/600/w800h600/20190124/x7WN-hsccyrs4242123.jpg/w700d1q75cms.jpg) looks along the line of the basins towards a white façade. The hall on the right helps orient the view. The model places five broad stacks of galleries on the west face of the long building. The grey base, paired vertical strips, white sills, enclosed and open balconies and clusters of condensers follow that photograph. The image cuts off the roof. The entrance, windows on the road side, retaining wall height, parking positions and most other elevations are inferred.

A [kindergarten profile](https://www.gtcfla.edu.cn/xqjyxy/info/1987/1761.htm) describes 10,533 m² of grounds on 晋福路. The nearby location pin alone cannot identify the building under the diagonal roof. All five outlines remain unnamed, and the original map pin is unchanged.

The [overlay](../west.js) checks the two earlier footprint records and three adjacent roads. It supplies the same rings to terrain preparation, the route planner and the 3D scene. Run `node --test tests/west*.test.mjs` to check the seven buildings, road clearances, paving and approach steps.

## Facing the school

On the [school road](https://teozeng.dev/clifford-ride/#estates), the low building on the left starts above a grey plinth. The stairs and their handrails follow the rise from the sloping pavement to a covered doorway. Continuing north brings the paved side yard, then the long building and a second raised entrance. The compact ride now shares all five of these outlines, their steps and paving, the [two basins](west-works.md) and the [west yard](west-yard.md) with the full ride.

The [school photograph](https://sh.xuetx.com.cn/uploads/images/20240523/a1f8098e6fa8fd543ae392a446e84c26.jpg) shows bright window dividers, darker upper panes, thin vertical lines below them, white projecting piers and several outdoor air conditioning units together. The model interprets the fine vertical lines as grilles and extends these details from the General Building to the [three teaching wings](estates-wings.md) on the right. The [2019 view across the basins](https://k.sinaimg.cn/n/translate/600/w800h600/20190124/x7WN-hsccyrs4242123.jpg/w700d1q75cms.jpg) shows grouped condensers and variation in glazing on the opposite face of the tall white building. Neither view records the full street. The [pipework, vents, handrails and equipment positions](../estates-trim.js) here are estimates.

The [window treatment](../estates-glass.js) varies the tints and blind heights by bay. The two quality modes share one pattern of lit rooms after dusk. Lighting and blind positions are illustrative. The grilles fade at a distance to avoid shimmering.

Run `node --test tests/estates-access.test.mjs tests/compact-grounds.test.mjs` to check the seven compact replacements, window placement and clearance above the stair treads.
