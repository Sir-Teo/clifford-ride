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
