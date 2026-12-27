// Northern backdrop of 晋福路, game metres. IDs refer to visible roof
// sections in the 2025 aerial, including linked sheds. Heights to eaves,
// pitch and subdivisions are estimates. Coordinates increase southward.
// ID, colour, eave height, edge parallel to the ridge, spans, outline.
const traces=[
  ['W1','rust',7.2,0,1,[-13453,-4025,-13130,-4025,-13130,-4290,-13453,-4290]],
  ['W2','silver',6.6,0,2,[-13497,-3418,-13117,-3418,-13117,-3630,-13370,-3630,-13370,-3780,-13130,-3780,-13130,-3833,-13483,-3833]],
  ['W3','blue',7.6,0,1,[-13483,-3020,-13110,-3020,-13110,-3272,-13483,-3272]],
  ['W4','blue',8.4,0,2,[-13493,-2669,-13113,-2669,-13113,-3001,-13493,-3001]],
  ['W5','cream',7.9,0,2,[-13490,-2112,-13113,-2112,-13113,-2649,-13490,-2649]],
  ['W6','cream',7.3,0,2,[-13497,-1486,-13310,-1486,-13310,-1569,-13130,-1569,-13130,-2099,-13500,-2099]],
  ['W7','cream',5.4,1,1,[-13077,-2702,-12987,-2702,-12987,-3518,-13077,-3518]],
  ['W8','silver',8.3,1,1,[-12980,-2792,-12820,-2792,-12820,-3597,-12980,-3597]],
  ['N1','silver',7.1,0,2,[-12800,-3710,-11957,-3710,-12087,-4174,-12800,-3953]],
  ['N2','warm',5.4,1,1,[-11937,-3733,-11863,-3756,-11983,-4174,-12063,-4148]],
  ['N3','sand',8.6,3,1,[-11713,-3736,-11537,-3793,-11670,-4280,-11863,-4227]],
  ['N4','rust',9.35,0,1,[-12797,-3299,-11543,-3299,-11543,-3607,-12797,-3607]],
  ['N5','cream',7.4,0,1,[-12787,-3083,-11550,-3083,-11550,-3276,-12787,-3276]],
  ['N6','rust',6.2,0,1,[-12787,-2971,-11913,-2971,-11913,-3070,-12787,-3070]],
  ['N7','cream',7.1,0,1,[-12770,-2865,-11557,-2865,-11557,-2964,-12770,-2964]],
  ['M1','cream',7.2,0,1,[-12780,-2629,-11543,-2629,-11543,-2778,-12780,-2778]],
  ['M2','white',9.1,0,2,[-12673,-2119,-11500,-2119,-11500,-2619,-12673,-2619]],
  ['M3','silver',4.9,0,1,[-12983,-2507,-12703,-2507,-12703,-2590,-12983,-2590]],
  ['M4','silver',4.9,0,1,[-12977,-2079,-12693,-2079,-12693,-2152,-12977,-2152]],
  ['M5','cream',6.2,0,1,[-11343,-1890,-10973,-1890,-10973,-2139,-11200,-2139,-11200,-2019,-11343,-2019]],
  ['S1','white',6.8,1,1,[-13060,-1171,-12900,-1171,-12900,-1883,-13060,-1883]],
  ['S2','white',8.65,0,1,[-12890,-1651,-11500,-1651,-11500,-1963,-12890,-1963]],
  ['S3','white',8.55,0,1,[-12877,-1297,-11497,-1297,-11497,-1552,-12877,-1552]],
  ['S4','cream',6.1,0,1,[-12863,-1128,-11337,-1128,-11337,-1300,-11487,-1300,-11487,-1283,-12867,-1283]],
  ['S5','white',7.95,4,2,[-11327,-1197,-11117,-1197,-10930,-1456,-10930,-1748,-11327,-1748]],
  ['S6','cream',5.9,0,1,[-11030,-1283,-10700,-1283,-10777,-1433,-10923,-1433]],
  ['S7','cream',5.98,10,1,[-12770,-1008,-12530,-1008,-12357,-935,-11577,-935,-11513,-992,-10887,-992,-10887,-939,-10600,-939,-10670,-1177,-11320,-1177,-11320,-1118,-12770,-1118]],
  ['E1','cream',6.2,2,1,[-10507,-2977,-9840,-3196,-9900,-3378,-10573,-3156]],
  ['E2','blue',8.55,0,1,[-10287,-2629,-9713,-2812,-9770,-2984,-10057,-2898,-10133,-3073,-10390,-2994]],
  ['E3','silver',5.5,3,1,[-9773,-2599,-9667,-2629,-9697,-2792,-9810,-2762]],
  ['E4','cream',5.7,0,1,[-10017,-2059,-9763,-2159,-9803,-2285,-10060,-2202]],
  ['E5','cream',8.1,2,1,[-9903,-1416,-9387,-1539,-9470,-1900,-10010,-1771]],
  ['E6','white',8.38,1,1,[-10427,-962,-9937,-995,-9360,-1114,-9430,-1370,-10453,-1088]],
  ['E7','cream',6.5,0,1,[-11053,-2871,-10823,-2941,-10870,-3070,-11093,-2991]],
  ['E8','slate',7.6,1,1,[-9997,-2033,-9983,-1804,-9460,-1960,-9478,-2044,-9512,-2160]],
  ['E9','cream',5.7,2,1,[-10060,-2934,-9777,-3014,-9803,-3090,-10090,-3004]],
];

export const jinfuRoofs=traces.map(([id,colour,height,axis,spans,ring])=>{
  const p=[];
  for(let i=0;i<ring.length;i+=2)p.push([ring[i]/10,ring[i+1]/10]);
  const x=p.map(a=>a[0]),z=p.map(a=>a[1]);
  return {id,colour,height,axis,spans,ring,p,
    xmin:Math.min(...x),xmax:Math.max(...x),zmin:Math.min(...z),zmax:Math.max(...z)};
});

const hash=a=>a?.reduce((h,n)=>Math.imul(h,31)+n|0,0);
export function jinfuModel(data){
  if(data.jinfu||hash(data.roads?.[1049]?.[5])!==-838839278||
    hash(data.roads?.[175]?.[5])!==-382384733||hash(data.roads?.[176]?.[5])!==2026230332||
    hash(data.roads?.[244]?.[5])!==-1308136993||hash(data.buildings?.[1788]?.[4])!==-343488901||
    hash(data.buildings?.[1748]?.[4])!==-1342728973)return data;
  return {...data,jinfu:{plan:jinfuRoofs.map(({ring})=>[5,1,1,'',ring,2])}};
}

// The native scenery has trees and bushes scattered over these parcels.
// Keep the street trees south of the works and the original road network.
export function jinfuBlocked({x,z,k,s=1}){
  if(x< -1356||x> -930||z< -435||z> -88)return false;
  if(k<=2&&aprons.some(([a,b,X,Z])=>x>a&&x<X&&z>b&&z<Z))return true;
  const r=k===4?2.86:k===0||k===1?Math.min(4.5,2.4*s):k===2?Math.min(2,1.1*s):.31;
  for(const {p,xmin,xmax,zmin,zmax} of jinfuRoofs){
    if(x<xmin-r||x>xmax+r||z<zmin-r||z>zmax+r)continue;
    let inside=false;
    for(let i=0,j=p.length-1;i<p.length;j=i++){
      const [a,b]=p[i],[A,B]=p[j],u=A-a,v=B-b;
      if((b>z)!==(B>z)&&x<a+(z-b)*u/v)inside=!inside;
      const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));
      if((a+t*u-x)**2+(b+t*v-z)**2<r*r)return true;
    }
    if(inside)return true;
  }
  return false;
}

// Open service yards between the long spans. Paint into the terrain once,
// so there are no nearly coplanar slabs or extra road segments.
const aprons=[
  [-1298,-213,-1146,-195],[-1291,-166,-1149,-154],
  [-1298,-261,-1266,-210],[-1151,-262,-1139,-211]
];
export function jinfuGround(g,scale,bounds,rng){
  const r=rng(52109);
  g.save();
  g.scale(scale,scale);g.translate(-bounds[0],-bounds[2]);
  for(const [a,b,x,z] of aprons){
    g.fillStyle='#837f75';g.fillRect(a,b,x-a,z-b);
    for(let u=a;u<x;u+=6)for(let v=b;v<z;v+=6){
      g.fillStyle=r()<.4?'#433f361a':'#d6cfc319';
      g.fillRect(u,v,Math.min(5.7,x-u),Math.min(5.7,z-v));
    }
    if(x-a>100)for(const v of [b+3,z-4]){
      g.fillStyle='#514d4547';g.fillRect(a,v,x-a,1.25);
    }
  }
  g.restore();
}
