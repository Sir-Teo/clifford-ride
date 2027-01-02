# Qifu · 祈福新邨

[**Play Clifford Ride**](https://teozeng.dev/clifford-ride/) · [Start driving](https://teozeng.dev/clifford-ride/#drive) · [Walk into school](https://teozeng.dev/clifford-ride/#campus/upper) · [Visit the lake](https://teozeng.dev/clifford-ride/#lakewalk)

Explore Clifford Estates in Panyu, Guangzhou on foot or by car. The game opens on a map of the whole estate. Start anywhere on it. Walk through the school gates, follow the covered corridors into the classrooms or pick up a car and explore the neighborhood.

[![Tree-lined street in 海晴居 in Clifford Ride](media/haiqing.jpg)](https://teozeng.dev/clifford-ride/#bike/-622.4/251.64/1.57)

## Start riding

Tap the map where you want to start and press **Start**. **Start** alone begins at the school, or where you began last time. The faces above it choose who you are.

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Walk and look | WASD to move, drag or arrow keys to look | Left stick to move, drag on the right to look |
| Run and jump | Hold Shift, press Space | Hold the double arrow or tap it to keep running, tap the arrow to jump |
| Enter a nearby car | Click the car or face it and press F | Tap the car or Get in |
| Drive | W to accelerate, S to brake or reverse, A/D to steer, Space for the handbrake, H for the horn | Steer on the left, pedals on the right |
| Park and step out | F | Get out |
| Map and menu | M or Escape | Tap the small map or the menu button |
| See from above | V | Map, then See from above |

You can take over a passing passenger car. It keeps its speed. See the [vehicle guide](docs/car-entry.md) for the full list.

The 3D game needs WebGL 2. Try [compact graphics](https://teozeng.dev/clifford-ride/?quality=compact) on slower devices.

## Explore the estate

- [School guide](docs/school-guide.md) covers the kindergarten, classrooms, sports grounds and [anniversary courtyard](https://teozeng.dev/clifford-ride/#school/atrium/8).
- [Estate guide](docs/estate-guide.md) collects walks and drives by neighborhood.
- [Controls and graphics](docs/player-guide.md) explains camera controls, bookmarks and performance settings.
- [Documentation index](docs/README.md) links to research, reconstruction notes and development tools.

## Run locally

From the repository root, start a static file server and open [localhost](http://127.0.0.1:8791/). No build step is required.

```sh
python3 -m http.server 8791 --bind 127.0.0.1
```

To make a single HTML file for offline play, run the following in a second terminal.

```sh
mkdir -p dist
python3 -B tools/standalone.py dist/clifford-offline.html
```

See the [development guide](docs/contributing.md) for tests, asset updates and deployment.

## Credits

The game combines mapped streets with details reconstructed from photographs and video. Some layouts and dimensions are estimates. See [mapping, sources and credits](docs/model-notes.md) for accuracy limits, asset modifications and licenses.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL). Terrain comes from Mapzen Terrain Tiles. Textures and skies come from Poly Haven (CC0). The renderer uses [three.js](lib/three-LICENSE.txt).

The [Derbi scooter](https://sketchfab.com/3d-models/moped-derbi-ds-50-scooter-5e3ba0954ffc4a8f853c86cb7fdaa91b) by Scanamatics is adapted under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). People are built from [MakeHuman](models/folk/MAKEHUMAN-LICENSE.txt) (CC0). Their movements come from [Microsoft Rocketbox](models/ROCKETBOX-LICENSE.txt) (MIT) and the [100STYLE dataset](https://doi.org/10.5281/zenodo.8127870) by Mason, Starke and Komura, adapted under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
