# Clifford Hospital · 一号楼 north entrance and side walls

The [hospital's 2024 visitor guide](https://www.clifford-hospital.org/news/index_13197.html)
and [site diagram](https://www.clifford-hospital.org/vancheerfile/Images/2024/7/20240729114128103.jpg)
place No. 1 west of No. 2, with its curved public entrance facing north.
The [2017 environmental filing, printed page 3](https://gdee.gd.gov.cn/attachment/0/359/359231/2953868.pdf#page=8)
describes a 19-storey, 78 m tower and four-storey, 20 m wings.
The renderer uses the existing campus signatures and elevation profiles for
records 920 and 921. It keeps both footprint rings, terrain and mapped drive.
The west elevation now also faces the approach on 福怡路.

## Photographic interpretation

* The [two-tower view](https://www.clifford-hospital.org/vancheerfile/images/2022/7/2022070100089599.jpg)
  shows cream walls, a high blue-green segmental fanlight between capped
  piers, repeated arched openings, dark ward windows and a stepped roofline.
  The render follows the chords of the podium, then the shallower curve of
  the tower. A raised centre and red coping frame the bilingual name.
* The [wide exterior](https://www.clifford-hospital.org/vancheerfile/images/2022/6/20220628235722242.jpg)
  shows smaller square punched windows at the ends. Its apparent retouching
  limits its usefulness for measuring individual openings.
* The [night approach to No. 2](https://www.clifford-hospital.org/vancheerfile/images/2022/6/20220629230512112.jpg)
  shows the turquoise emblem and vertical illuminated characters on the
  older tower on the right. The arched return below is modelled along the
  long east wall of No. 1. The November 2019 street views establish [a glazed link](hospital-link.md)
  across the service drive. The exact bay count and internal connections
  are uncertain.

The canopy span, lighting, glazing divisions, stone courses, door leaves,
logo artwork and sign sizes are visual estimates. In particular the
driveway passes about 0.3–0.4 m from the curved wall. The entrance uses a
shallow threshold and a canopy across the drive with two supports on the
garden side. The prominent steps photographed at No. 2 are specific to
that entrance. No trees or parked vehicles from the current export fall
inside the No. 1 canopy clearance mask.

## Checks

Run `node --test tests/hospital-west.test.mjs` to check fixture placement,
road clearance, lighting seeds, orientation of the public lettering and the
fallback for missing campus records. A north view from (−378, 18, −767)
faces the entrance at (−377.7, 24, −746). An oblique view from
(−277, 17, −752) toward (−326, 41, −730) shows the east return and tower sign.

## The west face from 福怡路

The [October 2019 hospital drive view](https://map.baidu.com/@12615996.24,2612141.50,19z#panoid=09004800121910201045181699R&panotype=street&heading=93&pitch=22&l=19&tn=B_NORMAL_MAP) and the [December 2022 view from farther south](https://map.baidu.com/@12615991.58,2612098.34,19z#panoid=09004800122212280901105216P&panotype=street&heading=57&pitch=20&l=19&tn=B_NORMAL_MAP) both show a blue emblem and dark lettering at the north end of the tower's western wall. Two upright columns of English letters sit beneath 祈福医院. A stack of projecting sills separates smaller windows. On the lower wing, arches run above square windows. The model follows these proportions on the existing footprints. The sign height, window counts and colour under artificial light are estimates.

## At handlebar height

Ride about 20 m from [the north drive start](../index.html#hospital). The street drops below the first row of windows. Trees hide parts of this foundation in the reference views. Shallow grilles, paired windows, stone joints and caps are interpretations of the exposed surface. The pool retaining walls have individual stone panels and a shadow line under the projecting coping.

[Overhead imagery of the west pool](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227754/427176) and [the opening between the pools](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227754/427177) shows cars parked perpendicular to the drive opposite the curved entrance. Between 40 and 80 m along the ride, the two parking groups flank an open approach to the entrance. Stall count, occupancy, individual vehicle types, paving and paint are illustrative. Both profiles keep the mapped drive and turning lane clear.

Run `node --test tests/hospital-west.test.mjs tests/hospital.test.mjs` to check the west sign, parking, road clearance and entrance lighting. See also [the Fuyi median](fuyi.md#from-the-booth-to-the-speed-table).

## No. 1 south entrance

The [2019 approach from Hongfu](https://map.baidu.com/@12616121,2612059,19z#panoid=09004800121911041634026668V&panotype=street&heading=0&pitch=8&l=19&tn=B_NORMAL_MAP) shows the curved balcony stacks and dark window strips, three tall arched lights with a wider middle opening, two groups of palms, a dark saloon parked parallel to the kerb and a separate pair of low white walls at the parking entrance. The [reverse view](https://map.baidu.com/@12616120,2612069,19z#panoid=09004800121911041634007328V&panotype=street&heading=180&pitch=2&l=19&tn=B_NORMAL_MAP) shows yellow and black kerb paint, a red sidewalk and a low hedge. The five diagonal generated spaces nearest No. 1 extended into the 5.5 m drive. The game now places two cars parallel and three in the recess beyond them, all off the carriageway.

At the [circle in front of No. 1](https://map.baidu.com/@12616119,2612090,19z#panoid=09004800121911041629045918V&panotype=street&heading=0&pitch=14&l=19&tn=B_NORMAL_MAP), the views establish two tiers with interrupted warm stone edging, shallow water, a clipped dark outer ring and roundabout signs. [The east arm](https://map.baidu.com/@12616129,2612096,19z#panoid=09004800121911041629094688V&panotype=street&heading=30&pitch=8&l=19&tn=B_NORMAL_MAP) also shows a short zebra and the suspended entrance canopy. [From under the canopy](https://map.baidu.com/@12616122,2612106,19z#panoid=09004800121911041628536338V&panotype=street&heading=174&pitch=4&l=19&tn=B_NORMAL_MAP), the water sits low and the conical centre remains exposed. No high spray was visible.

The model uses a radius of 3.81 m and shifts the centre a few metres north of the junction so road 609 stays open through the southern arc. Slab depths, water height and the footprint of the planted beds are visual estimates. The eastern parking access ends at the level apron. The underground route and a connection into the hospital interior are unknown. Agency and hospital photos establish the height and number of floors but the exact balcony spacing and night lighting are interpretations. On the eastern return the tower outline projects by up to 30 cm beyond the shorter podium chords. The outer facing there is offset by 37.5 cm to keep the arched glass clear of the tower wall.

Face north from (−375.9, −669.1) to see the fountain and suspended canopy together. The [tests](../tests/hospital-round.test.mjs) cover clearances to the side roads, parking boundaries, the ring collision wall and both graphics profiles. A browser check used keyboard steering through the west parking controls for 80.4 m each way, followed by a 60.4 m turn around the basin from the eastern arm. Both profiles completed all three passes without contact.
