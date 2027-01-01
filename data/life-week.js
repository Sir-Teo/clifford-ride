// The estate's week in numbers. Sources, sample sizes and what is only
// assumed are set out in docs/living-clifford.md. Hour tables have 24
// entries, month tables 12. Levels run from 0 to 1.
export const week={
  // WMO normals for Guangzhou, 1961–1990: mean low, mean high (°C),
  // rainfall (mm) and days with rain.
  climate:[
    [9.8,18.3,43,8],[11.3,18.4,65,11],[14.9,21.6,85,15],[19.1,25.5,182,16],
    [22.7,29.4,284,18],[24.5,31.3,258,19],[25.3,32.7,228,16],[25.2,32.6,221,16],
    [23.8,31.4,172,13],[20.5,28.6,79,7],[15.7,24.4,42,6],[11.1,20.5,24,5]],
  // Share of the sky covered, NASA POWER climatology at the estate.
  cloud:[.61,.72,.75,.75,.77,.81,.73,.74,.67,.50,.54,.53],
  // Moving cars. The peaks follow the city's workday restriction hours,
  // 07:30–09:00 and 17:00–19:00. The shape between them is assumed.
  traffic:[
    [.06,.04,.03,.03,.04,.1,.32,.85,1,.68,.55,.58,.6,.55,.55,.62,.78,.95,1,.8,.6,.45,.28,.14],
    [.09,.05,.04,.03,.04,.07,.16,.32,.5,.66,.76,.8,.74,.68,.72,.78,.83,.86,.8,.68,.58,.48,.32,.18]],
  // Electric bikes and scooters keep going over meal times.
  riders:[
    [.1,.05,.03,.03,.05,.14,.4,1,.95,.6,.55,.85,.9,.55,.5,.6,.8,1,1,.85,.65,.5,.35,.2],
    [.12,.07,.04,.03,.05,.1,.25,.45,.6,.65,.75,.9,.9,.65,.6,.7,.8,.95,1,.85,.68,.52,.38,.24]],
  // People on the pavements in mild weather. Heat moves them later.
  walkers:[
    [.04,.02,.01,.01,.03,.2,.6,1,.85,.7,.6,.5,.45,.35,.35,.5,.85,1,.9,1,.95,.6,.25,.1],
    [.05,.03,.02,.01,.03,.15,.45,.7,.85,.9,.85,.7,.55,.45,.5,.65,.85,.95,.95,1,.95,.65,.3,.12]],
  // Cars at home in their bays.
  parked:[
    [1,1,1,1,1,.99,.94,.82,.7,.65,.63,.63,.65,.65,.63,.64,.67,.73,.81,.88,.93,.96,.98,1],
    [1,1,1,1,1,1,.98,.94,.87,.79,.74,.73,.76,.77,.75,.74,.75,.77,.81,.86,.91,.95,.97,.99]],
  // How busy each kind of place is. Windows are [from, full, until, empty]
  // in hours with an optional level, one list for weekdays, one for the weekend.
  places:{
    gate:[[[7.25,7.6,8.15,8.5],[15.5,15.9,16.5,17.3]],[]],
    pupils:[[[7.3,7.7,8.2,8.45],[16.1,16.2,16.7,17.2]],[]],
    school:[[[7.5,8,16.3,17.3]],[]],
    study:[[[18.3,18.6,20.9,21.4]],[[18.3,18.8,20.8,21.3,.4]]],
    market:[[[5.8,6.8,9.6,11.4],[15.8,16.8,18.2,19.2,.7]],[[6.2,7.6,10.6,12],[15.8,16.8,18.2,19.2,.8]]],
    shop:[[[9.5,11,13,14.2,.8],[14.2,17.5,21,22.2]],[[9.5,10.8,21.2,22.4]]],
    lake:[[[5.3,6.2,8.4,10],[16.2,17.4,21,22.3]],[[5.5,6.8,10.2,12],[15.2,16.8,21,22.3]]],
    exercise:[[[5.5,6.2,8,9]],[[5.7,6.5,8.6,9.6]]],
    dance:[[[19,19.5,20.9,21.4]],[[19,19.5,21.1,21.6]]],
    track:[[[5.8,6.4,7.6,8.3,.5],[17,18,20.8,21.6]],[[6,7,9.5,10.8],[16.3,17.5,20.8,21.6]]],
    play:[[[8.8,9.6,11,11.8,.5],[16,16.7,18.3,19.4]],[[8.8,9.8,11.6,12.4],[15,16.2,18.6,19.8]]],
    stroll:[[[6,7.2,10.6,12,.8],[15.2,16.6,20.8,22]],[[6.5,8.2,11.2,12.6],[14.6,16,21,22.3]]],
    metro:[[[6.1,7.2,9,10.4],[10.4,11.5,16,17,.4],[17,17.8,20,23.4]],[[6.3,9.5,21,23.4,.7]]],
    // Open-air pools. The months are in `pool` below.
    pool:[[[14.5,16,20.2,21.2]],[[9,10.5,20.4,21.2]]],
    stop:[[[5.7,6.6,9,10],[10,12,16,17,.55],[16.2,17.2,20,24.4,.9]],[[6,8.2,20.5,24.4,.75]]]
  },
  // Internal shuttle as posted in 2006. The line names of today are in
  // the document. [first, last, minutes between buses]
  shuttle:{lines:6,first:6,last:24+40/60,every:10},
  cityBus:{lines:2,first:6,last:22.5,every:15},
  // 市广路站, both directions, December 2025.
  metro:{first:6+4/60,last:23+24/60,peakEvery:4+50/60},
  // Outdoor swimming, assumed from the water temperature.
  pool:[0,0,0,.2,.8,1,1,1,.9,.4,0,0],
  // Share of each month's annotated plants in flower, iNaturalist records
  // within 150 km, divided by all plants recorded in flower that month.
  bloom:{
    bauhinia:[.54,.4,.38,.12,.09,.04,0,0,0,.14,1,.28],
    kapok:[.07,.68,1,.11,0,0,0,0,0,0,0,0],
    flame:[0,0,0,.09,1,.31,.21,.35,.05,.1,.05,0],
    frangipani:[0,0,0,.11,.55,1,.57,.27,.04,.06,.07,.05],
    crape:[0,0,0,0,.16,1,.61,.17,.34,.26,.02,0],
    bougainvillea:[.29,.12,.24,.2,.08,.03,.17,.18,.17,.14,1,.31]
  },
  // Records within 60 km by month, as a share of the busiest month.
  birdsong:[.5,.65,.95,1,1,.85,.6,.5,.5,.5,.5,.45],
  frogs:[.06,.16,.7,.98,.95,.9,1,.98,.73,.42,.27,.1],
  cicadas:[0,.02,.14,.37,1,.8,.32,.11,.12,.12,.02,0],
  // Crickets are assumed. They follow warm nights.
  crickets:[.1,.12,.25,.5,.75,.9,1,1,1,.8,.5,.2]
};
