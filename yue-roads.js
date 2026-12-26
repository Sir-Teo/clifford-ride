// Local survey grid shared with the blocks. All public road coordinates
// and private junctions are quantized to the game's 0.1 m road grid.
const at=(u,v)=>[Math.round((-1050+.274918*u)*10)/10,Math.round((456+.27351*v)*10)/10];
export const yueAnchor=15;
const centre=at(294,770);
export const yueFountain={x:centre[0],z:centre[1],r:5.25};
const ring=Array.from({length:24},(_,i)=>{
  const t=i*Math.PI/12;
  return [Math.round(10*(centre[0]+8.35*Math.cos(t)))/10,Math.round(10*(centre[1]-8.35*Math.sin(t)))/10];
});
ring.push(ring[0]);
const line=points=>points.map(p=>at(...p));
// Distances in metres to skip by the island and the steep southern climb.
export const yueTour=0,yueTourStart=4,yueTourEnd=37;
const publicJoin=[-996.1,692]; // point 15 of road 20
// Drive 1 circles counterclockwise. From the public road, drive 2
// passes southeast of the kiosk. Drive 7 returns on the northwest side.
export const yueDrives=[
  [ring[6],...line([[298,699],[315,669],[364,635],[420,611],[505,599],[586,601],[662,608],[725,621],[786,659],[865,708],[923,757],[989,838],[1031,883],[1120,981],[1183,1063],[1197,1133],[1198,1186]])],
  ring,
  [publicJoin,...line([[221,854],[238,840],[265,813]]),ring[17]],
  [ring[10],...line([[241,721],[208,712],[150,729]])],
  [ring[22],...line([[363,790],[410,819],[471,863],[551,923],[640,980],[733,1027],[835,1064],[950,1108],[1059,1150],[1162,1185],[1198,1186],[1288,1202],[1400,1216],[1507,1232],[1590,1243],[1670,1273],[1807,1319],[1930,1363]])],
  line([[662,608],[661,531],[664,472],[667,408],[671,371],[643,325],[607,291],[561,269],[493,262],[411,260],[330,272],[235,302],[150,351],[83,392]]),
  line([[667,408],[734,397],[793,378],[819,325],[843,292],[881,341],[990,489]]),
  [ring[13],...line([[246,793],[218,819],[203,838]]),publicJoin],
];
export const yueWidths=[5.6,4.8,3.75,2,3.8,4.5,4.5,3.75];
export const yueClasses=[7,5,5,10,7,7,7,5];
