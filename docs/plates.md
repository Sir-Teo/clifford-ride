# Passenger car plates in Guangzhou

Look for 粤A at either end of a parked car. On the packed cars, blue plates carry five more characters in white. Green plates carry six in dark lettering. Both ends of a car use the same tile. A rounded border and four shaded fixings frame each plate. The lettering uses the browser’s actual glyph bounds so that different fonts fit the available spaces.

## What the sources establish

- [Panyu District’s July 2026 notice](https://www.panyu.gov.cn/gzhd/rxfw/zsk/cg/content/post_10871687.html) documents Guangzhou’s 粤A prefix and allocations beginning with P for small battery-electric cars and H for other small new-energy cars.
- [The traffic police’s explanation of green plates](https://www.huaihua.gov.cn/sjjd/c100647/201804/1eda16fe7e024520ad3b4a0d2c3e47c9.shtml) describes the six-character serial, green gradient, 480 × 140 mm panel and earlier D and F series. The four initial letters provide variety in the game. Moving cars with green plates use an [electric motor sound](traffic-sound.md). The game has no separate powertrain physics.
- [The published plate specification](https://custom.huzhou.gov.cn/DFS/hzjj/updata/20130603/20130603092923587.pdf#page=6) describes a 440 × 140 mm blue passenger plate with white lettering and border. Its serial rules exclude I and O. The game deliberately keeps one of these letters in every generated serial.

## What the game approximates

[The plate painter](../fittings.js) generates 48 blue and 16 green designs once in a shared 1024 × 1024 canvas. The 4 × 16 arrangement matches [the vehicle material](../car-paint.js). Electric bodies always take a green design, and one in sixteen of the others does. That puts [about a third of the fleet](vehicles.md) on green plates. Multiple cars can share a tile. No registration numbers were taken from photographs or vehicle records. The leaf on green plates is an invented separator.

All sixteen packed panels are centred on the vehicles. The vertex shader leaves the blue panels at 440 × 140 mm and extends the green ones by 20 mm on each side to 480 × 140 mm. The simple fallback cars and buses use separate artwork.

With the game server running, use `node tests/plates.cjs` to test the atlas in Chromium. The test checks repeatability, all 64 distinct serials, the fictional marker, colour families and lettering clearance. It then measures the rendered widths of both colours at both ends of all eight cars. For a visual check, compare both ends of a packed car at close range.
