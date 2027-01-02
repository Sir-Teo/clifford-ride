// 福华路 at 第一街. The road and its through lanes stay on the survey.
// For the roof profile and the different checkpoint layout see docs/fuhua-gate.md.
import {restriction} from './fuhua-signals.js';
import {clippedHedge} from './street-hedge.js';
import {gateFlag} from './gate-approach.js';
import {gateLetters} from './gate-lighting.js';

const X=600.7,Z=-584.25;
const ivory='#dfdbce',shadow='#8c8475',gold='#bf9048',base='#403939',black='#303334';
const sides=[-1,1];

export function atFuhuaGate(x,z,k){
  if(k===3)return x===595.6&&z===-589.9;
  return k<=2&&Math.abs(x-X)<17.2&&Math.abs(z-Z)<5.35;
}

// Stations run from the ridge out to the top of the pier.
// The opening has a short flat soffit. The two fascia beams are
// much deeper at the ridge than at their feet.
const profile=[[0,8.45,6.12],[1.08,8.09,6.12],[2.06,7.69,6.12],
  [3.24,7.14,5.59],[4.37,6.54,5.04],[5.52,5.85,4.43],
  [6.48,5.19,3.88],[7.45,4.47,3.29]];

function roof(site,y){
  const {buf,lin,box,sign}=site,b=buf('plain',X,Z);
  for(const s of sides)for(let i=1;i<profile.length;i++){
    const [a,h,l]=profile[i-1],[d,H,L]=profile[i],w=d-a;
    const x=X+(a+d)*s/2;
    // Sweep a closed strip along two absolute roof elevations.
    function strip(lo,hi,z,depth,height,c){
      const dz=depth/2,dx=s*(hi-lo)/w,n=Math.hypot(1,dx);
      const point=(u,v,r,t)=>[X+s*u,y+v+t,Z+z+r*dz];
      const uv=[[a/3,0],[d/3,0],[d/3,height/3],[a/3,height/3]];
      for(const r of sides){
        b.quad(point(a,lo,r,0),point(d,hi,r,0),point(d,hi,r,height),point(a,lo,r,height),
          [0,0,r],uv,lin(c));
        const t=r>0?height:0;
        b.quad(point(a,lo,-1,t),point(d,hi,-1,t),point(d,hi,1,t),point(a,lo,1,t),
          [-r*dx/n,r/n,0],[[a/3,0],[d/3,0],[d/3,depth/3],[a/3,depth/3]],lin(c));
      }
    }
    for(const r of sides){
      // Station-dependent depth on the two main beams.
      for(const v of [1.97,2.32]){
        const z=Z+r*v;
        b.quad([X+s*a,y+l,z],[X+s*d,y+L,z],[X+s*d,y+H,z],[X+s*a,y+h,z],
          [0,0,r*(v===1.97?-1:1)],[[a/3,l/3],[d/3,L/3],[d/3,H/3],[a/3,h/3]],
          lin(ivory),undefined,[.92,.91,.73,.76]);
      }
      strip(h-.055,H-.055,r*2.16,.57,.15,'#f0ede5');
      strip(l-.036,L-.036,r*2.16,.475,.076,'#c5c0b0');
    }
    // Barrel of opal panels, held below the flashing. Long panes reveal
    // their cross bars when looking up from the traffic lane.
    strip(h-.24,H-.24,0,4.04,.105,'#e7e1c6');
    strip(h-.293,H-.293,0,.067,.06,shadow);
    box('metal',X+s*d,y+H-.31,Z,.056,.127,4.03,shadow);
    if(i===2||i===profile.length-1)box('plain',X+s*d,y+L,Z,.23,H-L-.1,4.07,'#c7bfa9');
    if(i===5)for(const r of sides)lamp(site,x,y+(l+L)/2,Z+r*2.04);
  }
  box('plain',X,y+6.12,Z,.19,2.17,4,'#b5b0a0');
  for(const r of sides){
    const angle=r===1?0:Math.PI;
    lamp(site,X,y+6.09,Z+r*2.06);
    const text=(t,u,v,w,h)=>sign(t,X+r*u,y+v,Z+r*2.354,angle,w,h,gateLetters(t,t!=='祈福新邨'));
    text('祈福新邨',.48,7.13,2.41,.8);
    text('CLIFFORD ESTATES',0,6.49,3.79,.52);
    for(const [a,c] of [[.532,'#784e1e'],[.468,'#ce9e48'],[.351,'#86612f'],[.283,'#e7b359']])
      box('metal',X-1.268*r,y+7.13-a/2,Z+r*(2.416-.14*a),a,a,.063,c,0,0,Math.PI/4);
  }
  gateFlag(site,X,y+.79,Z);
}

function lamp({box,ground,canopyLamps},x,y,z){
  canopyLamps?.push({x,z,h:y-.126-ground(x,z)});
  box('metal',x,y-.112,z,.344,.113,.328,black);
  box('goldScreen',x,y-.126,z,.28,.016,.239,'#f9f1d6');
}

// A low return joins each pair of circular piers to an occupied
// guard window. Leave a clear walk through the opening alongside.
function wing({box,cyl,sign,solid},s,y){
  const x=X+s*6.8,u=X+s*13.65;
  box('plain',X+s*11.62,y+3.295,Z,8.34,.986,4.64,ivory);
  box('plain',X+s*11.62,y+4.281,Z,8.4,.194,4.79,'#edeadd');
  box('plain',X+s*11.62,y+3.367,Z,8.43,.116,4.81,'#ece8dd');
  box('plain',x,y+3.035,Z,2.05,.278,4.83,'#c7bfae');
  box('plain',x,y+3.313,Z,2.24,.254,4.86,'#ded7c5');
  if(s<0)sign('2',X-7.44,y+4.023,Z-2.459,Math.PI,.78,1.04,gateLetters('2',false));
  for(const r of sides){
    const z=Z+r*1.39;
    box('plain',x,y-.2,z,1.34,1.47,1.34,base);
    box('plain',x,y+1.271,z,1.385,.081,1.385,'#544943');
    cyl('metal',x,y+1.35,z,.477,1.69,gold,24);
    for(const v of [1.351,2.966])cyl('metal',x,y+v,z,.513,.073,'#9d6e35',24);
  }
  box('plain',u,y-.18,Z,2.92,1.473,3.86,base);
  box('plain',u,y+1.284,Z,2.965,.068,3.916,'#615248');
  box('foyer',u,y+1.348,Z,2.783,1.405,3.695,'#7eb3aa');
  box('metal',u,y+2.75,Z,2.994,.555,3.907,'#a47633');
  for(const r of sides){
    const z=Z+r*1.858;
    for(let i=-3;i<=3;i++){
      box('metal',u+i*.459,y+2.753,Z+r*1.961,.035,.54,.059,'#624623');
      if(i%3===0)box('metal',u+i*.459,y+1.34,z,.059,1.41,.055,black);
    }
    const a=u+r*1.405;
    for(let j=-4;j<=4;j++){
      box('metal',u+r*1.503,y+2.75,Z+j*.441,.049,.54,.038,'#6a4e2d');
      if(j%2===0)box('metal',a,y+1.34,Z+j*.461,.058,1.418,.057,black);
    }
  }
  const end=X+s*15.394;
  box('plain',end,y-.05,Z,.71,3.346,4.53,ivory);
  box('plain',end,y-.05,Z,.768,1.391,4.58,base);
  solid(X+s*13.983,Z,3.654,4.566);
}

function controls({box,cyl,solid,ground,sign},s){
  const x=X+s*6.8;
  solid(x,Z,1.45,8.39);
  for(const r of sides){
    const z=Z+r*3.18,y=ground(x,z)+.49;
    box('pave',x,y-.385,z,1.41,.385,2.08,'#bccbd8');
    // White camera posts at the ends of both islands in May 2017.
    cyl('white',x-.45,y-.05,z+r*.86,.035,1.95,'#d9dbd8',6);
    box('white',x-.45,y+1.9,z+r*.86,.15,.13,.4,'#e4e6e3',.35*r,0,.12);
    for(let i=-3;i<=3;i++)
      box('plain',x+i*.197,y-.171,z+r*1.047,.196,.162,.035,i%2?black:'#e4b237');
    box('metal',x,y,z,.498,1.238,.481,'#919996');
    box('metal',x,y+1.227,z,.531,.067,.513,'#c2c5c2');
    box('metal',x,y+.478,z+r*.242,.398,.626,.012,'#a5adaf');
    if(s===r){
      for(let i=0;i<7;i++)
        box('metal',x-s*.208,y+1.222+i*.427,z,.089,.427,.142,i%2?'#be3526':'#e8edea');
    }else{
      box('metal',x,y+1.29,z,.066,.43,.062,black);
      box('metal',x,y+1.574,z,.414,.336,.128,black);
      box('metal',x,y+1.917,z+r*.047,.425,.044,.312,'#5a6164');
      sign('● ● ●',x,y+1.74,z+r*.074,r>0?0:Math.PI,.367,.165,
        {fg:'#63e88a',bg:'#132822',glow:1.5,day:.68});
    }
  }
}

function footway({buf,ground,lin},s){
  const b=buf('pave',X,Z);
  const pt=(a,d,t=0)=>{
    const x=X+a*s,z=Z+d;
    return [x,ground(x,z)+.291+t,z];
  };
  for(const [a,d] of [[4.76,7.6],[7.6,11.6],[11.6,15.95]]){
    for(const r of sides){
      const z=r*4.44;
      b.quad(pt(a,z,-.34),pt(d,z,-.34),pt(d,z),pt(a,z),[0,0,r],
        [[a/3,0],[d/3,0],[d/3,.11],[a/3,.11]],lin('#938f87'));
    }
    for(let i=-2;i<2;i++){
      const l=i*2.22,h=l+2.22;
      for(const u of [a,d]){
        if(u!==4.76&&u!==15.95)continue;
        b.quad(pt(u,l,-.34),pt(u,h,-.34),pt(u,h),pt(u,l),[u===a?-s:s,0,0],
          [[l/3,0],[h/3,0],[h/3,.11],[l/3,.11]],lin('#938f87'));
      }
      b.quad(pt(a,l),pt(d,l),pt(d,h),pt(a,h),[0,1,0],
        [[a/3,l/3],[d/3,l/3],[d/3,h/3],[a/3,h/3]],lin('#9fb0bf'),undefined,
        i<0?[.89,.88,.7,.7]:[.69,.7,.92,.92]);
    }
  }
}

// Northeast planting beyond the zebra at Gate 2. The blue supplementary
// plate faces arriving northbound traffic, with a dome on the taller mast.
function northCorner(site){
  if(site.roads[568]?.p[2]?.join()!=='598.4,-611.5')return;
  const {ground,cyl,box,solid}=site;
  const x=605.62,z=-619.34,y=ground(x,z);
  restriction(site,x,z,true);
  clippedHedge(site,()=>x,-620.01,-618.78,1.22,.474,[1.24,1.15,.39]);
  clippedHedge(site,()=>x+.986,-620.01,-618.78,.748,.697,[.84,.32,.35]);
  solid(x+.375,z,1.94,1.18);
  const u=x-.323,v=z-.192,metal='#acafa9';
  cyl('metal',u,y-.09,v,.067,4.18,metal,8,.049);
  box('metal',u+.258,y+3.93,v,.64,.065,.071,metal);
  cyl('metal',u+.553,y+3.664,v,.141,.272,metal,10,.094);
  cyl('metal',u+.553,y+3.543,v,.064,.122,'#34373c',10,.14);
}

export function fuhuaGate(site){
  const r=site.roads[230];
  if(r?.p?.[23]?.[0]!==X||r.p[24]?.[1]!==-594.9||r.w!==9)return [];
  const y=site.ground(X,Z)+.15;
  roof(site,y);northCorner(site);
  for(const s of sides){
    footway(site,s);
    wing(site,s,y);
    controls(site,s);
  }
  // Clustered palms frame the villas across First Street. Keep the
  // southern pair on the verge between the service edge and the wall.
  return [[588,-570.48,1.12],[591.27,-570.47,1.28],[593.46,-570.74,1.16],
    [608.24,-568.17,1.24],[611.64,-568,1.37],[614.48,-568.28,1.17]]
    .map(([x,z,s],i)=>({x,z,s,k:1,azimuth:i*2.441}));
}
