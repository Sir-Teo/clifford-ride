# Villa streets on phones and in compact mode

The compact setting now follows the same site plans as the full scene on the seven rides below. The [frontage matcher](../compact-frontages.js) checks each outline to the centimetre precision of the export. A changed outline keeps its generic walls until the two plans coincide. The detailed houses on 十八街 remain separate.

| Start | What to look for | Evidence and limits |
| --- | --- | --- |
| `?quality=compact#aqu` | The two generations of street signs, glass blocks beside paired gates, and mirrored arches | [福祥 streets](aqu-evidence.md) and [north and south roof surveys](../terrace-roofs.js) |
| `#bqu` | Breaks between houses and longer terraces, with the older green sign on 福临十一街 | [B区 gallery, aerial and floor plans](bqu-evidence.md) |
| `#cqu` | Paired upper arches north of the southern five strips. Those last strips have the arch one floor lower. Pitched roof repairs and coloured covers interrupt the clay and concrete. | [Photographs of 十一街 and 二十二街](cqu-evidence.md) and [terrace survey](cqu-terraces.md) |
| `#equ` | Individual steps meet the entrances on the slope. Trees stand clear of the short driveways, with lower iron fences beside the stair openings. | [E区 and 翠湖居](equ-evidence.md) |
| `#ride9` | The single gates of the detached villas face paired gates across the street. | [Bilibili preview and overhead comparison](garden-terraces.md) |
| `#hujing` | Smoked garden screens and separate gates at each shared stair. Roof patches have measured extents. | [Lake View](hujing-evidence.md) and [survey of 732 roof halves](hujing-survey.md) |
| `#haojing` | The paired red rings under the bike continue along the street. Garage ramps rise beside separate steps. Bowed balcony fronts on the east face the straighter terraces on the west. | [Kfang photographs and Andy’s aerial](hupan.md) |

Gate ornament, glazing, awning frequency, planting and vehicle choices are illustrative. The compact version renders the ironwork as holes in textured panels and uses flat patches for rooftop covers. A high oblique view can reveal the simplified backs, and some clearances and landings differ from the full reconstruction. No new source photographs or map tiles are distributed.

Eleven [villa street views](../photo-views.js) pair the signs, awnings, arches and glazed stairwells with nearby ride starts. The A区 globe and B区 gate downlight illuminate the pavement. Along the other villa rows, lit jambs contribute to the same ground lighting map. Their switch patterns and light levels are estimates.

## How to check

Run `node --test tests/compact-blocks.test.mjs tests/compact-frontages.test.mjs tests/compact-hupan.test.mjs`. The second test file runs the complete exported map with the fitted sites. The building batches stay below 350,000 vertices and 3 MiB of base texture data, including 2,935 gate panels and 78 garages. The two additional [福临十一街 entrances](bqu-evidence.md) use the full ironwork. The other gates and garage doors occupy the upper quarter of the existing home texture. [Paved approaches and plantings](../compact-streets.js) use the street and vehicle systems separately, including the existing 512 × 512 patterned road texture on 豪景西路. These limits cover building batches only.

## The two sides of 豪景西路

On the first stretch of the northbound ride the left-hand entrances have straight heads over the doors. The 32 broader homes on the right have separate shallow arches above their garage and entrance. Follow the pale step edges up to the tiled landings and look for the dark transoms and small wall lanterns. The upper rooms use the same straight glazed panels as the compact apartments.

The [Kfang street photo](https://image.kfangcdn.com/prod/garden/97f1b313b7854d488922af4614ede1ca.jpg-f800x600w) and [roof-group survey](hupan.md) informed the street proportions and repeated driveways. The [compact porticos](../compact-hupan.js) take their arch profiles, amber lights and occasional sloping hoods from the full model's [eastern](../hupan-east.js) and [western](../hupan-west.js) entrances. Details vary illustratively across the row. Individual renovations, tile finishes, the number of steps and the width of each reveal are estimates. Six straight segments describe each arch. The surrounds and stair edges share an existing solid material. Each pair of lantern panes uses the home window material.

## After dusk

Look for the [globe beside the two 福祥八街 signs](../aqu-corner.js) and the small amber panels beside the steps on 豪景西路. Some houses leave one gate light on. The two lanterns on each 湖景居 gate switch together. The shapes draw on the existing [B区 post lamps](../bqu-gardens.js) and [湖景居 wall lights](../hujing-gardens.js). The distribution of fixtures across these streets, the E区 porch lights, which houses light up and their brightness are illustrative. We have no house-by-house night survey.

The [lanterns](../compact-lanterns.js) use the existing villa window textures and follow the same fade from daylight through dusk to night. The light pattern stays fixed when revisiting a street. The glow is confined to the fixtures and nearby trim painted on the same panel. It casts no additional shadows.
