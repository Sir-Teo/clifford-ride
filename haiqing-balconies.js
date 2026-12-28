// 海晴居, the garden side opposite the entrance. Two bowed balconies
// occupy the recess, with a pair of canted windows on each outer wing.
// Keep the recess depth and the pitches of the two apartments independent
// of the direction the block faces on the estate plan.
import {fourth} from './haiqing-fourth.js';
import {detailedHaiqing} from './haiqing-service.js';
import {wallSeed} from './architecture.js';

const glassUV=[[.0015,.0015],[.2485,.0015],[.2485,.2485],[.0015,.2485]];
const steel='#373736',linen='#e8e6df',soffit='#c8c5bb';
const tints=[[.045,.096,.104],[.044,.103,.091],[.051,.101,.11],[.069,.112,.112]];
const clothes=['#b34945','#61849a','#d6c9ba','#454751','#ba939a','#758485'];
const uv=(w,h=1)=>[[0,0],[w,0],[w,h],[0,h]];

export function haiqingBalconies(env,site){
  const {block,quad,point,windowBay,rng,fits}=env;
  const {width,depth,half,fx,fz,seed,foundation}=site;
  const drive=detailedHaiqing(site),corner=fourth(site);
  const court=site.lane?.c===9&&(site.lane.i===469||site.lane.i===468);
  const b=depth/2,a=width/2,back=-1.68,fh=2.95;
  // d is the projection beyond the back wall of the outer wings.
  const P=(x,y,d)=>[x,y,-b-d];
  const box=(x,y,d,w,h,D,c,m='white')=>block(x,y,-b-d,w,h,D,c,m);
  const band=(m,l,r,d,D,y,Y,c,tex,id)=>
    quad(m,[P(r,y,D),P(l,y,d),P(l,Y,d),P(r,Y,D)],c,tex,id);

  // Fang exterior 8. Only the middle light of one bevel swings out.
  // The two transoms and the fixed lights above and below stay in place.
  function leaf(l,r,d,D,y,Y,id){
    const dx=r-l,dz=D-d,s=dz>0?1:-1,angle=s*(.48+(id%5)*.056);
    const u=s>0?l:r,v=(s>0?d:D)+.055;
    const U=dx*Math.cos(angle)-dz*Math.sin(angle),V=dx*Math.sin(angle)+dz*Math.cos(angle);
    const strip=(a,b,h,H,c)=>band('white',u+a*U,u+b*U,v+a*V,v+b*V,h,H,c);
    const a=s>0?0:-1,b=a+1;
    strip(a,b,y,y+.038,linen);strip(a,b,Y-.038,Y,linen);
    strip(a,a+.063,y+.038,Y-.038,linen);strip(b-.063,b,y+.038,Y-.038,linen);
    strip(a+.063,b-.063,y+.038,Y-.038,id%2?'#84a6ac':'#88a9a4');
  }

  // The stone infill continues vertically between successive sets of
  // lights. Fold all three faces around the same corners and keep a
  // single room identifier through the two bevels of each window.
  function bay(x,w,k){
    const L=x-w/2,R=x+w/2,t=Math.min(.43,w*.235);
    const corners=[[L,0],[L+t,.452],[R-t,.452],[R,0]];
    for(let i=0;i<3;i++){
      const [l,d]=corners[i],[r,D]=corners[i+1];
      band('plain',l,r,d,D,0,17.48,linen,uv((r-l)/3,5.83));
      const inset=.026/Math.hypot(r-l,D-d);
      const p=(r-l)*inset,q=(D-d)*inset;
      for(let f=0;f<6;f++){
        const id=wallSeed(seed,k,f),y=f*fh+.51,Y=y+1.974;
        band('metal',l,r,d+.011,D+.011,y,Y,'#d7d7cd');
        const open=drive&&f>0&&id%5<2&&i===(id%2?0:2);
        if(open)leaf(l+p,r-p,d+q,D-q,y+.365,Y-.379,id);
        band('dquPane',l+p,r-p,d+q+.027,D-q+.027,y+.055,Y-.052,
          open?[.018,.042,.038]:tints[id%4],glassUV,id);
        for(const h of [y+.328,Y-.379])
          band('metal',l,r,d+.049,D+.049,h,h+.037,'#d8d8ce');
        band('plain',l,r,d+.063,D+.063,y-.082,y+.008,'#ada99f');
        if(drive){
          // The upper drip and the underside of the sill return around
          // both corners. Close the gap back to the rendered wall.
          band('plain',l,r,d+.078,D+.078,Y-.008,Y+.092,'#c9c6ba');
          for(const [h,t] of [[y-.082,.063],[Y-.008,.078]]){
            quad('plain',[P(l,h,d),P(r,h,D),P(r,h,D+t),P(l,h,d+t)].reverse(),soffit);
          }
        }
      }
    }
    const cap=y=>[P(L,y,0),P(R,y,0),P(R-t,y,.452),P(L+t,y,.452)];
    quad('white',cap(17.48),linen);
    quad('plain',cap(0).reverse(),soffit);
  }
  const span=a-half,w=Math.min(2.58,(span-1.95)/2),offset=w/2+.442;
  // On the wider plans an extra narrow light separates the loggia
  // from the condensers, with the two canted windows closer together.
  const wide=span>8.5,slot=span-2*w-1.12;
  for(const side of [-1,1]){
    if(!corner)bay(side*(wide?a-offset-w-.38:half+offset),w,side<0?10:12);
    bay(side*(a-offset),w,side<0?11:13);
    // ACs are near-field instances. The mounting rails of the shared
    // model meet the wall at d=0, even on the two skewed rows.
    const x=side*(corner?half+.818:wide?half+slot-.45:(a+half)/2);
    for(let j=0;j<6;j++){
      if(corner)windowBay(side*6.118,j*fh+.781,-b,1.631,1.463,2,'#d4d7d1',-1);
      else if(wide){
        const W=slot-1.26;
        windowBay(side*(half+.18+W/2),j*fh+1.083,-b,W,1.33,W<1.4?2:3,'#d2d5d0',-1);
      }
      const id=wallSeed(seed,16+side,j);
      // The longer paired plan has stacked condensers beside the utility
      // light in Fang exterior 7. Retain some empty stone brackets.
      for(let n=0;n<(drive&&wide?2:1);n++){
        const h=fh*j+.77+n*.91;
        if(drive)box(x,h-.446,.209,.96,.096,.426,'#b8b5ab','plain');
        if(n?id%3===0:id%9===0)continue;
        fits.push([3,...point(x,h,-b-.01),Math.atan2(-fx,-fz),1,1,[.87,.86,.81]]);
      }
    }
  }

  // Paired sliding doors at the back of the loggia. The party wall stops
  // at the straight inner ends of the slab curves. Its leading edge is
  // slightly lighter than the two shaded returns.
  box(0,foundation,(back+.21)/2,2*half,.027-foundation,.21-back,'#cdc5b6','plain');
  box(0,.027,(back+.243)/2,.145,17.493,.243-back,'#deddd4','plain');
  box(0,.027,.242,.166,17.493,.044,'#f8f6ee');
  for(const sign of [-1,1])for(let f=0;f<6;f++){
    const y=fh*f,u=sign*(half/2+.034),r=rng(seed*53+f*17+sign*7);
    windowBay(u,y+.081,-b-back,half-.395,2.28,3,r()<.2?'#626967':'#bdc1b9',-1);
    if(!f)continue;

    // Short straight sections before and after the bow. The guard has
    // a dark raised cap and follows the slab, set back from the drip.
    const L=u-(half-.068)/2,R=u+(half-.068)/2;
    const line=[[L,.266],[u-.28*half,.266],[u-.144*half,.477],
      [u,.545],[u+.144*half,.477],[u+.28*half,.266],[R,.266]];
    let along=0;
    const rail=(l,r,d,D)=>{
      const next=along+Math.hypot(r-l,D-d)/.96;
      band('walkupIron',l,r,d,D,y+.041,y+1.005,steel,[[next,0],[along,0],[along,1],[next,1]]);
      along=next;
      band('metal',l,r,d,D,y+.983,y+1.035,'#292a2a');
      if(l!==r){
        const h=y+1.035;
        quad('metal',[P(l,h,d-.03),P(r,h,D-.03),P(r,h,D+.01),P(l,h,d+.01)],steel);
      }
    };
    // On 468 and 469 one rectangle and two bow panels preserve all
    // seven perimeter points. Carry the upper deck through to the drip
    // instead of drawing six narrow strips above the slab.
    if(court)for(const top of [true,false]){
      const h=top?y+.077:y-.212,out=top?.018:0;
      const at=i=>P(line[i][0],h,line[i][1]+out),mid=P(u,h,.266+out);
      for(const p of [[P(L,h,back),P(R,h,back),at(6),at(0)],
        [at(1),mid,at(3),at(2)],[mid,at(5),at(4),at(3)]]){
        quad('plain',top?p:p.reverse(),top?'#cebfaa':soffit);
      }
    }
    for(let j=0;j<line.length-1;j++){
      const [l,d]=line[j],[r,D]=line[j+1];
      if(!court){
        const slab=h=>[P(l,h,back),P(r,h,back),P(r,h,D),P(l,h,d)];
        quad('plain',slab(y),'#cebfaa',uv((r-l)/2,.93));
        quad('plain',slab(y-.212).reverse(),soffit,uv((r-l)/2,.93));
        const h=y+.077;
        quad('white',[P(l,h,d-.077),P(r,h,D-.077),P(r,h,D+.018),P(l,h,d+.018)],linen);
      }
      band('white',l,r,d,D,y-.212,y+.068,linen);
      band('white',l,r,d+.018,D+.018,y+.003,y+.077,'#f9f8f2');
      rail(l,r,d-.049,D-.049);
    }
    const edge=sign<0?L:R;
    band('white',edge,edge,sign<0?0:.266,sign<0?.266:0,y-.212,y+(court?.077:.068),linen);
    rail(edge,edge,sign<0?0:.217,sign<0?.217:0);
    if(f===5&&r()<.39)awning(u,half-.21,y);

    // Older drying poles hang below the finished soffit. Leave the
    // exposed top terrace open. Planting sits inside the ironwork.
    if(f!==5&&r()<.32)laundry(u,y,half-.51,r);
    if(r()<.37)flowers(u+sign*half*.198,y,r);
  }

  function laundry(u,y,w,r){
    const h=y+2.37,d=-.362;
    band('metal',u-w/2,u+w/2,d,d,h-.019,h+.018,steel);
    for(const s of [-1,1]){
      const x=u+s*(w/2-.05);
      band('metal',x-.012,x+.012,d,d,h,y+fh-.21,steel);
    }
    const n=Math.min(4,Math.floor(w/.51));
    for(let j=0;j<n;j++){
      const x=u+w*((j+.5)/n-.5),t=(r()*4|0)/4,Y=h-.69-r()*.19;
      const colour=clothes[Math.floor(r()*clothes.length)];
      const p=(i,H)=>P(x+i*.241,H,d+(i===0?.043:0)+(h-H)*.069);
      for(const i of [-1,0]){
        const k=t+(i+1)*.125;
        quad('cloth',[p(i,Y),p(i+1,Y),p(i+1,h+.044),p(i,h+.044)],colour,
          [[k,.001],[k+.125,.001],[k+.125,.999],[k,.999]]);
      }
    }
  }

  function flowers(x,y,r){
    const d=.013,h=y+.635;
    box(x,y,d,.59,.635,.306,r()<.54?'#a6674d':'#707668','plain');
    box(x,h-.057,d,.644,.072,.348,'#d2bc9a');
    for(let j=0;j<9;j++){
      const tile=j%4===0?Math.floor(r()*4):4+Math.floor(r()*4);
      const u=tile%4/4,v=1-(tile>>2)*.5;
      const l=x+(r()-.5)*.416,D=d+(r()-.5)*.172,Y=h+.375+r()*.39;
      const a=j*2.4,dx=.16*Math.cos(a),dz=.16*Math.sin(a);
      const p=(s,H)=>P(l+dx*s,H,D+dz*s+(H-h)*.096);
      quad('dquFoliage',[p(-1,h),p(1,h),p(1,Y),p(-1,Y)],[1,1,1],
        [[u+.002,v-.497],[u+.248,v-.497],[u+.248,v-.004],[u+.002,v-.004]]);
    }
  }

  function awning(u,w,y){
    const l=u-w/2,r=u+w/2,Y=y+2.58;
    quad('foyer',[P(l,Y,back),P(r,Y,back),P(r,Y-.188,.175),P(l,Y-.188,.175)],'#bbcece');
    box(u,Y-.25,.157,w,.074,.063,'#b9bdb6','metal');
    for(const x of [l+.033,r-.033])box(x,y,.15,.047,2.34,.047,'#c6c8c0','metal');
    for(let j=0;j<=4;j++){
      const x=l+.026+(w-.052)*j/4;
      quad('metal',[P(x,Y-.045,back),P(x,Y-.23,.17),P(x,Y-.17,.17),P(x,Y+.016,back)],'#d8d9d8');
    }
  }
}
