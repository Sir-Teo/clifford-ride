// 半山区 / Clifford Hilltop, May 2017 and December 2022.
import {gateFlag} from './gate-approach.js';
import {boothX as X,gateZ as Z,gateApron,westGateHeight} from './west-checkpoint-apron.js';

const white='#ebe9df',ash='#b9b8ae',stone='#d0ccba',metal='#66645d',dark='#313439';
const sides=[-1,1];

function canopy(site,y){
  const {box,canopyLamps,ground}=site;
  const left=-1132.74,right=-1110.19,x=(left+right)/2,w=right-left;
  box('plain',x,y+4.81,Z,w,.695,2.03,white);
  for(const s of sides){
    const z=Z+s*1.91;
    box('metal',x,y+4.97,Z+s*1.025,w,.14,.051,ash);
    box('metal',x,y+5.38,Z+2.78*s,w,.141,.075,metal);
    // The opal panels rest above deep open ribs. The pair in front
    // of the flag has the green replacement sheet visible in 2022.
    for(let j=0;j<31;j++){
      const u=left+j*w/30;
      box('metal',u,y+5.099,z,.061,.41,1.82,metal);
      if(j===30)break;
      const tint=(j===8||j===9)&&s===-1?'#32aa82':j%5===1?'#d1cca2':'#ede6bd';
      box('white',u+w/60,y+5.417,z,w/30-.01,.071,1.71,tint);
    }
    for(const u of [-1128.21,-1120.35,-1116.19]){
      box('metal',u,y+4.725,Z+s*.754,.68,.09,.271,metal);
      box('goldScreen',u,y+4.704,Z+s*.754,.602,.023,.209,'#ede4ca');
    }
  }
  for(const x of [-1128.21,-1118.57])canopyLamps?.push({x,z:Z,h:y+4.688-ground(x,Z)});
  gateFlag(site,X,y-2.08,Z);
}

// Each outer support has four square shafts and three projecting bands.
function pier({box},x,y){
  for(const a of sides)for(const b of sides){
    const u=x+a*.54,z=Z+b*.82;
    box('plain',u,y-.219,z,.653,4.39,.698,white);
    box('plain',u,y-.222,z,.774,.721,.785,ash);
    box('plain',u,y+.47,z,.743,.111,.744,metal);
    for(const h of [.81,1.09,3.52,3.754,3.99])
      box('metal',u,y+h,z,.814,.083,.85,metal);
  }
  box('plain',x,y+4.058,Z,2.115,.24,2.82,ash);
  box('plain',x,y+4.279,Z,2.5,.131,3.141,white);
  box('plain',x,y+4.398,Z,1.762,.287,2.145,stone);
  box('plain',x,y+4.68,Z,1.555,.15,1.846,white);
}

function office({box,solid,sign},y){
  solid(X,Z,3.29,4.45);
  const panel='#399468';
  box('plain',X,y-.39,Z,2.427,1.31,3.53,white);
  box('foyer',X,y+.86,Z,2.417,3.36,3.517,panel);
  for(const s of sides){
    const x=X+s*1.04;
    for(const a of sides){
      box('plain',x,y-.13,Z+a*1.558,.516,4.292,.591,white);
      box('metal',x,y+3.053,Z+a*1.866,.124,.41,.086,dark);
      box('goldScreen',x,y+3.091,Z+a*1.912,.085,.332,.023,'#ebe2c3');
    }
    for(const h of [.48,.78,1.08])box('metal',X+s*1.276,y+h,Z,.238,.079,3.66,metal);
    for(const h of [1.376,1.737,3.32])box('metal',X+s*1.214,y+h,Z,.06,.049,2.58,ash);
  }
  for(const h of [3.527,3.756,3.985])box('metal',X,y+h,Z,2.842,.075,3.897,ash);
  box('plain',X,y+4.15,Z,2.968,.205,4.052,white);
  box('metal',X,y+4.331,Z,3.35,.088,4.19,ash);
  box('plain',X,y+4.404,Z,2.037,.417,3.383,white);
  box('plain',X,y-.15,Z-2.035,2.521,.966,.4,'#d9c5a1');
  sign(['半   山   区','CLIFFORD    HILLTOP'],X,y+.505,Z-2.245,Math.PI,2.27,.568,
    {serif:true,fg:'#231f1b',glow:.14,pixelsPerMetre:155});
  sign('7',X,y+3.875,Z-1.967,Math.PI,.683,.976,{fg:'#e2af45',glow:.65,fill:.9});
  // The reverse face has a dark glazed door below an external condenser.
  box('foyer',X,y+.05,Z+1.794,1.496,2.322,.103,panel);
  box('metal',X-.36,y+1.002,Z+1.882,.047,.581,.066,ash);
  box('plain',X,y-.132,Z+2.258,1.76,.474,1.16,ash);
  box('plain',X,y+2.442,Z+1.998,1.338,.103,.588,ash);
  box('metal',X,y+2.54,Z+1.984,1.116,.749,.443,'#d4cdb9');
  box('metal',X-.105,y+2.612,Z+2.219,.718,.607,.022,'#474c4b');
  for(let i=0;i<9;i++)box('metal',X-.105,y+2.637+i*.065,Z+2.239,.714,.016,.022,ash);
  // Parking rates are illegible. Keep just the blue P and the gold table.
  box('metal',X+1.438,y+.279,Z+1.223,.058,.69,1.32,'#dda637');
  for(let j=0;j<6;j++)box('metal',X+1.476,y+.332+j*.105,Z+1.093,.011,.012,.939,'#856723');
  sign('P',X+1.48,y+.756,Z+1.661,Math.PI/2,.383,.398,{bg:'#213975',fg:white,glow:.31});
}

function control({box,solid,cyl,ground},x,z,s){
  const y=ground(x,z)+westGateHeight;
  solid(x,z,.582,2.151);
  box('metal',x,y,z,.504,1.197,.395,'#8d9597');
  box('metal',x,y+1.181,z,.52,.078,.41,ash);
  box('metal',x,y+.999,z+s*.24,.217,.189,.12,dark);
  // Raised to keep the two signed lanes open.
  for(let i=0;i<7;i++)box('metal',x,y+1.04+.436*i,z+s*.329,.131,.437,.084,i%2?'#aa2827':white);
  const k=z+s*.609;
  cyl('metal',x,y-.1,k,.047,1.28,dark,7);
  box('metal',x,y+.829,k,.376,.492,.209,dark);
  box('metal',x,y+1.1,k+s*.114,.267,.113,.052,'#4d6469');
  box('goldScreen',x,y+.911,k+s*.12,.205,.043,.033,'#49886e');
  const t=z-s*.97;
  cyl('metal',x,y-.1,t,.034,1.74,ash,7);
  box('metal',x,y+1.52,t,.136,.154,.358,ash,0,s*.25);
  box('metal',x,y+1.627,t+s*.026,.183,.044,.447,white,0,s*.25);
  box('metal',x,y+1.494,t+s*.181,.103,.121,.018,dark,0,s*.25);
}

function hut({box,ground,solid},x,s){
  const z=2.31,y=ground(x,z)+westGateHeight;
  solid(x,z,2.042,4.02);
  box('plain',x,y-.28,z,2.037,3.055,4.018,'#e7e1d5');
  box('foyer',x+s*1.029,y+1.087,z,.072,1.135,3.568,'#87b0a0');
  for(let j=-2;j<=2;j++)box('metal',x+s*1.093,y+1.07,z+.822*j,.052,1.16,.061,white);
  box('plain',x+s*1.073,y+1.047,z,.104,.081,3.572,white);
  box('plain',x,y+2.721,z,2.252,.172,4.232,white);
  box('metal',x+s*.566,y+2.637,z,3.329,.073,4.286,metal);
  for(let j=-2;j<=2;j++)box('plain',x+s*.962,y+2.863,z+.96*j,.144,.228,.209,white);
}

export function westCheckpoint(site){
  if(!site.D?.west)return;
  const y=site.ground(X,Z)+westGateHeight;
  gateApron(site);
  canopy(site,y);
  for(const x of [-1131.4,-1111.68])pier(site,x,y);
  office(site,y);
  control(site,X+1.636,Z-2.146,-1);
  control(site,X-1.617,Z+2.153,1);
  control(site,-1114.34,Z+1.446,1);
  hut(site,-1130.47,1);
  hut(site,-1110.89,-1);
}
