# Scooter mirrors and rear registration

The near scooter scan has one mirror on the positive X side. Its lowest vertex sits at 1.182 m, above the handlebars and headlight assembly, which end at 1.116 m. The entire gap is empty. [The trim](../scooter-trim.js) adds two round mirrors to the bars, enclosing the existing scanned mirror in a matching housing. Each stalk has a tapered foot, hex nut, bent metal stem and rubber socket. The glass uses a light sky and dark ground gradient. It does not render an extra view of the city.

The scan also has a readable foreign registration. The replacement panel follows the rear mudguard's slope and covers the lettering. It sits below the brake lamp. Both mirrors and the panel share one mesh and one material per instanced group. The simple fallback scooter has different dimensions and skips these additions.

## Plate evidence

[Guangzhou’s municipal gazette, 2025 issue 20](https://www.gz.gov.cn/attachment/7/7847/7847797/10362740.pdf#page=4) specifies black lettering on white for personal e-bikes and black on yellow for special registrations. [Local reporting on the start of registration in 2021](https://huacheng.gz-cmc.com/pages/2021/11/03/5efec3fbf3df4c64a8bf04e24f2c3652.html) describes a white personal plate with 广州市 and a six-digit number.

The game uses the personal plate colours. The two-line layout, fixings and dimensions are artistic choices to fit the scan. All 16 serials are invented and deliberately use the letter I in the third position. Plates can repeat. The underlying model is a visual stand-in for local electric two-wheelers.

## Checks

With the development server running, run `node tests/scooter-trim.cjs`. Set `RIDE_URL` for a server other than `http://127.0.0.1:8791/` and `CHROMIUM_PATH` to select a local Chromium executable.

The test renders only the scooter. It checks for gaps in both stalks, compares the plate with and without the underlying scan, and checks that registration artwork stays put when the visible instance list changes. Parked plates use world position and moving plates use the stable `scooterID` attribute. The test also verifies that body paint leaves the trim unchanged.
