import {gardenCourt,gardenDecks,onGarden} from './huoli2-court.js';
import {bankFront,bankLift} from './huoli2-bank.js';

// East gate, 活力花园二期. The portal and court occupy the strip between
// the apartment wings and the original garden. Dimensions in local metres.
const steel='#545b60',silver='#a2a9a7',stone='#675548',white='#eae5db';
// Two anonymous west-facing lift entries sit below the uphill datum of
// each building. Their doors open onto the local grade in the west notch.
const entrances=[[169.3,-735.5,163.1],[169.6,-637.5,163.35]];
const decks=[[152.4,-622,170,-604],[150,-759,160.6,-622],[160.6,-722,164.9,-648.4],
  [164.9,-705,172,-650],[160.6,-759,163.1,-722],[160.6,-648.4,163.35,-622],
  ...entrances.map(([x,z,a])=>[a,z-2.74,x-.02,z+2.74])];
const rect=([a,b,x,z])=>[[a,b],[x,b],[x,z],[a,z]];
const pad=[146.6,-615.6,151.6,-611],roof=[149.65,-621.1,164,-615.3];
export const eastMap={decks:decks.map(rect).concat(gardenDecks),canopies:[rect(roof)],booths:[rect(pad)]};
export function eastGateLift(x,z,ground){
  if(x>=164.9&&x<=206&&z>=-715&&z<=-675&&onGarden(x,z))return .119;
  if(x>=197)return bankLift(x,z,ground);
  if(x<144||x>172||z< -759||z> -604)return 0;
  if(x>=163.7&&x<=169.9&&z>=-619&&z<=(x<167.3?-617.5:-616.9)){
    const n=x<167.3?0:Math.max(0,3-Math.floor((-616.9-z)/.32));
    return ground(156,-618)+.946-.14*n-ground(x,z);
  }
  for(const [u,v] of entrances)if(Math.abs(z-v)<2.08&&x>u-3.02&&x<=u)
    return ground(u-2,v)+.52-ground(x,z)-.13*Math.ceil(Math.max(0,u-x-2)/.34);
  return decks.some(([a,b,c,d])=>x>=a&&x<=c&&z>=b&&z<=d)?.119:0;
}
export function eastBlocked({x,z,k}){
  if(k===3)return x>146&&x<164&&z< -601&&z> -624;
  return x>=142&&x<173&&z>=-761&&z<=-603&&
    (z>=-623||(x>=147&&(x<=163||Math.abs(z+735.5)<3||Math.abs(z+637.5)<3||z>=-722&&z<=-649)));
}
const plants=[...Array.from({length:12},(_,i)=>[148,-629-i*11]),
  [166.5,-654],[167,-664],[170,-686],[166,-700],[166,-717]];
export const eastPlants=()=>plants.map(([x,z],i)=>({x,z,k:1,s:.77+.065*(i%4)}));

// Two brass plaques and a smaller blue notice share one small face.
// Reproduce the legible service names, omitting the indistinct fine print.
function waterPlates(g,w,h){
  g.scale(w/200,h/300);
  g.font='bold 17px "Noto Sans SC","PingFang SC",sans-serif';
  g.fillStyle='#ecebe2';g.fillRect(0,0,200,300);
  for(const [y,a,b] of [[0,'祈福新邨直饮水供水站','（北区）'],[111,'祈福新邨家用净水机','售后服务中心']]){
    g.fillStyle='#ca9f57';g.fillRect(0,y,200,108);
    g.strokeStyle=g.fillStyle='#851f19';g.lineWidth=2;
    g.strokeRect(5,y+5,190,98);
    g.fillText(a,100,y+43,179);g.fillText(b,100,y+72);
  }
  g.fillStyle='#146486';g.fillText('祈福直饮水',100,245);g.fillText('投币机',100,271);
}

function screenPicture(g,w,h){
  g.scale(w/120,h/40);g.fillStyle='#8f8fa3';g.fillRect(0,0,120,40);
  for(let i=0;i<46;i++){
    g.fillStyle=['#b7b4c4','#6a6d84','#4659a6','#c98a8f','#8f6f62','#d9d3d2'][i*5%6];
    g.fillRect((i*37)%112,(i*17)%34,9+i%4*5,4+i%3*3);
  }
  g.fillStyle='#a87a52';g.fillRect(34,32,44,6);
}

export function eastGate(site){
  const {box,cyl,lin,buf,ground,solid,sign}=site;
  const base=ground(156,-618)+.116;
  function cube(x,y,z,w,h,d,c,m='plain'){box(m,x,base+y,z,w,h,d,c)}
  function pave(a,b,x,z,c){
    const nx=Math.ceil((x-a)/2),nz=Math.ceil((z-b)/2);
    function p(i,j){
      const u=a+(x-a)*i/nx,v=b+(z-b)*j/nz;
      return [u,ground(u,v)+.119,v];
    }
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const q=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)];
      buf('pave',q[0][0],q[0][2]).quad(...q,[0,1,0],q.map(([x,,z])=>[x*.34,z*.34]),lin(c));
    }
  }
  for(const [i,[a,b,x,z]] of decks.entries())pave(a,b,x,z,i===0?'#7f5f5c':i>1?'#cbac8e':'#b8ad9c');
  for(const [x,z] of entrances){
    const y=ground(x-2,z)+.52;
    const slot=(i,b,j,w,h,d,c,m='plain')=>box(m,x-i,y+b,z+j,w,h,d,c);
    slot(.12,-.23,0,.36,3.95,5.4,stone);
    slot(.34,0,0,.1,3.18,3.99,'#253538');
    for(const s of [-1,1]){
      slot(.51,0,s*2.24,.59,3.47,.45,stone);
      slot(.44,0,s*1.26,.11,3.27,.09,steel,'metal');
      slot(.51,.85,s*.115,.1,.79,.039,'#c6a273','metal');
    }
    slot(.42,.02,0,.09,2.61,.067,silver,'metal');
    slot(.45,2.56,0,.15,.12,4.1,silver,'metal');
    slot(1.58,3.24,0,3.28,.19,5.52,'#474241');
    slot(1.58,3.43,0,3.42,.08,5.69,silver,'metal');
    slot(1,-.81,0,2,.81,4.16,'#b6aa97');
    for(let i=0;i<3;i++)slot(2.17+i*.34,-.76,0,.34,.63-i*.13,4.16,'#bbb09d');
    solid(x-.25,z,.55,5.3);
  }
  // Clipped diagonals on the yellow keep-clear box in the photo.
  const stripe=(a,b,x,z)=>{
    const length=Math.hypot(x-a,z-b),nx=(z-b)*.059/length,nz=(a-x)*.059/length;
    const q=[[a+nx,b+nz],[x+nx,z+nz],[x-nx,z-nz],[a-nx,b-nz]]
      .map(([u,v])=>[u,ground(u,v)+.147,v]);
    buf('white',a,b).quad(...q,[0,1,0],[[0,0],[0,1],[1,1],[1,0]],lin('#c09a42'));
  };
  for(const [u,v] of [[152.6,162],[162,152.6]]){
    const edge=u<160?-616:-605;
    stripe(152.6,edge,162,edge);
    stripe(u,-616,u,-605);
    const s=Math.sign(v-u);
    for(let a=-9;a<=9;a+=3){
      const l=Math.max(0,-a),r=Math.min(11,9.4-a);
      stripe(u+s*(l+a),-616+l,u+s*(r+a),-616+r);
    }
  }
  // Water station on the left of the portal. The light-tiled pier
  // separates the dark horizontal grille from the hedge in the photo.
  // The street views put its face 4 m nearer 鸿福路 than first drawn.
  const west=(x,y,z,...a)=>cube(x+1.6,y,z+4,...a);
  west(147.5,-.46,-617.3,5,5.11,4.6,'#dad5c7');
  solid(149.1,-613.3,5,4.6);
  west(146.98,.02,-614.94,3.49,2.39,.16,'#17191a');
  // White jambs, a glazed part with a blue poster and the open passage.
  for(const x of [145.28,147.02,148.66])west(x,.02,-614.83,.16,2.41,.12,'#dedace');
  west(146.15,.02,-614.84,1.6,.75,.08,'#7a6155');west(146.15,1.02,-614.83,1.2,1.15,.06,'#3f9ac0');
  west(146.15,1.2,-614.79,1,.34,.03,'#cfe3ea');
  west(147,2.42,-614.79,3.72,.18,.67,'#d7d2c2');
  west(149.28,1.01,-614.971,1.03,1.5,.056,stone);
  sign('',150.88,base+1.76,-610.937,0,1,1.5,
    {streetPlate:true,pixelsPerMetre:200,bg:white,glow:0,draw:waterPlates});
  west(147.38,2.83,-614.96,4.3,1.54,.13,'#1b1e20');
  // Picture screen in a dark frame on the white fascia. The programme is
  // drawn as blurred colour only.
  sign('',148.98,base+3.62,-610.86,0,4.1,1.34,{draw:screenPicture,streetPlate:true,glow:.5,pixelsPerMetre:60});
  // Open lattice below a thin silver cap. Louvered centre post doubles
  // as the controls cabinet. Leave the right-hand lane open to the rider.
  cube(156.825,4.59,-618.2,14.35,.125,5.8,silver,'metal');
  for(let i=0;i<15;i++)cube(150+i*.975,4.37,-618.2,.13,.25,5.78,steel,'metal');
  for(const z of [-620.93,-618,-615.53])cube(156.825,4.32,z,14.35,.3,.17,steel,'metal');
  for(const x of [150.3,155.94,162.85]){
    cube(x,-.34,-618,.54,4.86,2.3,silver,'metal');
    solid(x,-618,.54,2.3);
    for(const u of [-.24,.24])cube(x+u,.04,-616.8,.09,4.34,.19,steel,'metal');
    cube(x,.33,-616.76,.39,3.94,.05,'#283536');
    for(let j=0;j<8;j++)cube(x,3.26+j*.13,-616.71,.45,.035,.09,silver,'metal');
  }
  cube(157.18,4.72,-615.6,12.2,.08,.27,steel,'metal');
  sign('祈 福 活 力 花 园   DYNAMIC GARDEN',157.18,base+5.09,-615.57,0,12,.82,
    {fg:'#dfb556',glow:.74,fill:.9,serif:true});
  cube(155.92,-.18,-615.8,1.27,.53,2.58,stone);
  solid(155.92,-615.8,1.27,2.58);
  cube(155.92,.35,-615.9,1.3,.47,2.42,'#889d30');
  // The round clipped crown sits above the low lime hedge at the nose.
  for(const [h,r,R] of [[.8,.33,.47],[1.04,.47,.39],[1.28,.39,.12]])
    cyl('plain',155.92,base+h,-615.18,r,.24,'#657538',9,R);
  for(const s of [-1,1]){
    const x=155.92+s*.45;
    cube(x,.41,-615.8,.34,.92,.4,steel,'metal');
    cube(x,1.33,-615.8,.28,.13,.36,s===1?'#589b62':'#d5b74d');
    for(let i=0;i<12;i++){
      const raised=s===1;
      cube(x-(raised?0:(i+.5)*.36),1.15+(raised?i*.36:0),-615.62,raised?.085:.36,
        raised?.36:.085,.08,i%3?white:'#bd4c37');
    }
  }
  solid(153.31,-615.62,4.32,.08);
  // East return with the dark stone surround and apartment landing.
  cube(166.8,-.36,-620.45,6.2,5.95,2.82,stone);
  solid(166.8,-620.45,6.2,2.82);
  cube(166.8,5.52,-620.45,6.68,.23,3.3,'#493931');
  // West display bay and paired doors behind the crossed rail.
  const panel=(m,x,y,w,h,z,col)=>{
    const p=(a,b)=>[x+a,base+y+b,z];
    buf(m,x,z).quad(p(0,0),p(w,0),p(w,h),p(0,h),[0,0,1],[[0,0],[1,0],[1,1],[0,1]],lin(col));
  };
  for(const x of [164.12,166.99]){
    panel('foyer',x,.83,2.34,2.53,-619.015,x<166?'#94b6c9':'#525351');
    cube(x+1.17,.83,-618.98,.064,2.53,.085,'#262526');
    cube(x+1.17,3,-618.98,2.34,.073,.085,'#262526');
    const u=x-.26;
    cube(u,2.49,-618.96,.154,.54,.17,'#302623');
    for(const d of [-.04,.04])cube(u+d,2.53,-618.87,.056,.46,.024,'#e3ca91');
  }
  sign(['CLIFFORD','APARTMENT'],165.29,base+3.82,-619,0,1.37,.78,
    {streetPlate:true,fg:white,bg:'#1f4a40',glow:0,fill:.82});
  cube(166.8,-.19,-618.45,6.2,1.02,1.18,'#c6ae98');
  cube(165.5,-.19,-617.68,3.6,1.02,.36,'#c6ae98');
  for(let i=0;i<3;i++)cube(168.6,-.19,-617.06-i*.32,2.6,.6+.14*i,.32,'#cfc2b5');
  panel('crossRail',163.7,.83,3.6,1.04,-617.52,'#fff');
  solid(165.5,-617.52,3.6,.08);
  solid(163.7,-618.26,.08,1.52);
  solid(169.9,-617.97,.08,2.14);
  for(const x of [164.4,169.3]){
    const y=ground(x,-616.5);
    cyl('plain',x,y+.06,-616.5,.24,.79,stone,8,.36);
    cyl('plain',x,y+.85,-616.5,.41,.41,'#648031',9,.31);
    solid(x,-616.5,.72,.72);
  }
  gardenCourt(site);
  bankFront(site);
}
