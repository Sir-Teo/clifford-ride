# An uphill garden walk

Open [the uphill view](../index.html#hedgewalk) in compact or full mode. A 3:4 portrait window gives the closest framing.

The supplied photograph `2-Photo-2.jpg` shows a narrow path climbing alongside parked cars. A yellow-green clipped hedge over red and green leaves screens the road. The garden side has fine grass, broad clumps of arching leaves, short crosswise hedges, pale walls and globes on dark brackets. The model also picks up the striped posts at breaks in the hedge and scattered leaves on the paving. The geometry and leaf texture are generated locally. The photograph stays outside the build.

The address remains unconfirmed. The south verge of 绿怡十七街 is an illustrative placement chosen for its grade, tree cover and space between the street and homes. Along this stretch the game terrain rises about 2.2 m in 39 m. The 68 cm path, 25 cm paving pitch, parking positions and gate details are visual estimates. The two render profiles share the footway, planting, cars and gate. The façades, tree shapes and light differ from the photograph.

The 959 × 1280 reference shows the near path to the right of centre, with the two globe centres near (713, 615) and (674, 634). The viewpoint is 1.52 m above the flags, about 8 cm towards the parked cars from the path centre. The model leaves an opening in the canopy above the opposite arch by placing five lower trees on the far verge. The lamp heights and outreach, paving pitch and tree sizes are estimated from the portrait framing. A local 256 × 256 cutout texture adds curled grass tips and small groups of leaves around the near fork and clipped hedge.

Run `node --test tests/hedge-walk.test.mjs` to check the projected path and lamps at the reference aspect ratio, slope, clearances, geometry budget and response to changes in the road data.

The clipped crown and sides have separate surface coordinates. A small shared leaf texture supplies the pale central rib and the finer curved veins. Side shoots break up the hedge above the lower red-green planting. The wall-side sedges spread and curl at different angles. Their colours, spacing and shape are inferred from Photo 2.

The two bracket lamps cast light onto the tiled posts, flags and leaves within six metres of the side passage. Light levels are inferred from the daylight photo. The clipped hedge uses its own textured material, separate from the low leaves under the lamps in 千色园.

Across the parked cars, Photo 2 shows a red tiled gable and a pale arch. The model uses a pair of pitched tile fields, a curved masonry opening and side grilles. The arch straddles the existing approach to the walk-up. Its two piers leave a clear gap of just over two metres. The slim outreach lamp farther uphill and the triangular yellow panel give the slope two more points of reference. The symbol on the panel is unclear, so the panel has no inscription. The gate dimensions, infill, exact positions and lamp output are estimates.

The near trunk partly screens a two-part slatted shutter. Dark and red bands distinguish the two hedge markers. Extra leaf clusters follow the tops and ends of the short crosswise hedges, and pale leaves interrupt the deeper green clumps near the trunk. These details share the existing materials in both modes.

The near car in Photo 2 has a low silver roof and a headlamp that sweeps back towards the wheel arch. The model uses the existing hatchback for those shapes and a low, dark coupé behind it. The next two cars face uphill. The five vehicles share the normal tyre placement and collision logic. The makes, body styles and finishes are approximate, particularly the dark glazing on the near car.

The near stem now bends towards the path before it branches. A tapered bark mesh, shaded upper limbs and hanging broad leaves put the tree foot near (845, 895) in the portrait. The leaf patterns and bark are generated from four small spray designs and a grain texture. The trunk shape, species and planting depth remain estimates. Fine sedges border the paving and short dark shoots break up the clipped hedge. Individual flags have worn edges, recessed seams and streaks where soil collects. The cross hedges leave at least 62 cm each side of the photo line for the game’s bicycle collision envelope.

The closest hatchback has silver mirror caps, dark wipers and a view-dependent sky reflection over the curved windscreen at near range. Its trim follows the local grade. The reflection approximates the pale sky and dark leaf edges visible in the photograph. It does not capture the actual surrounding buildings.

The [绿怡十七街 street survey](cuiyi-seventeen.md) keeps the photograph's location approximate. The two foreground cars, path, lamps and camera retain the supplied framing. The last two cars in the illustrative row now stand farther uphill to leave the shared entrance clear, and a tree has moved off the steps. The riding line passes to the north of all five cars. The opposing arch and pole move back with the kerb. Street imagery guides the neighbouring buildings and angled parking farther east.
