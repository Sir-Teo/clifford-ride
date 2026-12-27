// Looking west across the school access road. See docs/west-fronts.md.
import {ShapeUtils,Vector2} from './lib/three.module.min.js';
import {wallSeed} from './architecture.js';
import {streetGlazing} from './estates-glass.js';
import {downpipe,vent,stairTrim,condenser} from './estates-trim.js';

const rect=(x,z,X,Z)=>[[x,z],[x,Z],[X,Z],[X,z]];
const sites=[
  // Low, diagonal seam roof at the bend. No name is inferred from the nearby pin.
  {p:[[-860,-85],[-860,-71],[-837,-71],[-814,-92],[-833,-108]],base:12.4,n:1,step:5.1,cap:'#ded2b3',door:2},
  {p:rect(-835,-68,-811,-3),base:13.95,n:9,step:3.26,cap:'#c5bdad',door:2},
  {p:[[-841,16],[-841,32],[-835,32],[-835,60],[-821,60],[-821,32],[-809,32],[-809,16]],
    base:14.38,n:5,step:3.3,cap:'#a65940',door:7},
  {p:rect(-819,34,-809,60),base:13.83,n:1,step:4.62,cap:'#676861',door:2},
  {p:rect(-834,62,-809,73),base:12.2,n:3,step:3.26,cap:'#b56d52',door:1}
];
// Share the door axes between façade openings, entrance steps and bike height.
const bays=(site,j,w)=>Math.max(1,Math.floor(w/(site===sites[1]&&j===2?5:4.34)));
const entries=sites.map(site=>{
  const {p,base,door}=site,[x,z]=p[door],[X,Z]=p[(door+1)%p.length],w=Math.hypot(X-x,Z-z);
  const n=bays(site,door,w),bay=Math.floor(n/2),f=(bay+.5)/n;
  return {base,bay,x:x+(X-x)*f,z:z+(Z-z)*f,dx:(X-x)/w,dz:(Z-z)/w};
});
function staircase(e,ground){
  const bottom=ground(e.x,e.z)+.09,rise=Math.max(0,e.base-bottom),steps=Math.ceil(rise/.17);
  return {bottom,rise,steps};
}
export const westFronts=sites.map(({p,n})=>[5,n,1,'',p.flat().map(v=>v*10),2]);

const uv=[[0,0],[1,0],[1,1],[0,1]],glassUV=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
const porcelain='#edf0ed',band='#b6bcb9',reveal='#485559',trim='#d1d5d2';
function face(W,[x,z],[X,Z]){
  const w=Math.hypot(X-x,Z-z),dx=(X-x)/w,dz=(Z-z)/w,yaw=Math.atan2(-dz,dx);
  const point=(u,y,t)=>[x+u*dx-t*dz,y,z+u*dz+t*dx];
  function panel(u,y,t,width,height,colour,id){
    const a=u-width/2,b=a+width;
    W.buf(id==null?'plain':'dquPane',x,z).quad(point(a,y,t),point(b,y,t),point(b,y+height,t),
      point(a,y+height,t),[-dz,0,dx],id==null?uv:glassUV,W.lin(colour),id);
  }
  const box=(u,y,t,width,height,depth,colour,mat='plain',tilt=0)=>
    W.box(mat,...point(u,y,t),width,height,depth,colour,yaw,tilt);
  return {w,panel,box,point};
}
function windowBand({panel,box,glaze},u,y,w,id,entry=false){
  const s=entry?y:y+.94,h=entry?2.77:1.78,count=entry?4:Math.max(2,Math.round(w/.9));
  panel(u,s,.023,w,h,reveal);
  if(glaze)glaze(u,s+.062,.042,w-.12,h-.124,count,id,entry);
  else panel(u,s+.062,.042,w-.12,h-.124,id%5?'#779399':'#91a3a3',id);
  for(let k=1;k<count;k++)panel(u+w*(k/count-.5),s,.059,.053,h,trim);
  panel(u,s+h-.48,.065,w,.051,trim);
  if(!entry){
    box(u,s-.105,.077,w+.21,.105,.19,porcelain);
    return;
  }
  box(u,y+2.8,.93,w+1.33,.19,2.2,trim);
  box(u,y+3,.95,w+1.4,.072,2.26,reveal,'metal');
  for(const a of [-1,1]){
    box(u+a*.13,y+.77,.13,.045,.65,.069,trim,'metal');
    box(u+a*(w/2+.37),y-.85,1.72,.21,3.65,.21,porcelain);
  }
}
// The western elevation in the 2019 photograph has five long openings,
// separated by narrow, full-height strips and a pair of solid end walls.
function galleries(f,lo,top){
  const {w,panel,box}=f;
  const step=sites[1].step;
  for(let j=0;j<=5;j++){
    const u=w/2+(j-2.5)*10;
    box(u,lo+step-.4,.58,1.75,top-lo-step+.68,1.24,'#c5c9c7');
    panel(u,lo+step-.31,1.215,1.39,top-lo-step+.31,reveal);
    for(let k=0;k<2;k++)box(u+(k?1:-1)*.87,lo+step-.53,.7,.22,top-lo-step+1,1.37,porcelain);
    for(let j=1;j<sites[1].n;j++){
      const y=lo+j*step;
      for(let a=0;a<6;a++)panel(u,y+.48*a,1.23,1.41,.078,'#9aa6a7');
    }
  }
  for(let k=1;k<sites[1].n;k++){
    const y=lo+k*step;
    for(let j=0;j<5;j++){
      const u=w/2+(j-2)*10,id=wallSeed(5768,k,j);
      panel(u,y,.016,8.99,step,'#7e8783');
      windowBand(f,u,y-.21,7.78,id);
      box(u,y-.25,.65,8.21,.32,1.42,porcelain);
      box(u,y+.014,1.2,8.23,.82,.15,id%4?'#e1e3dd':'#c8d0cc');
      box(u,y+.838,1.21,8.25,.071,.23,band);
      if(id%3){
        panel(u,y+.914,1.165,7.86,1.8,id%5?'#92a2a4':'#6a8689',id);
        panel(u,y+2.28,1.217,7.95,.054,trim);
        for(let i=-4;i<=4;i++)panel(u+i*.974,y+.91,1.23,.061,1.84,porcelain);
      }else{
        for(let i=0;i<14;i++)panel(u+(i-6.5)*.56,y+.89,1.24,.035,.38,reveal);
        box(u,y+1.24,1.21,8.19,.065,.082,reveal,'metal');
      }
      for(let i=0;i<id%4;i++){
        const a=u-3.17+i*1.16;
        box(a,y+.102,1.5,.98,.64,.47,'#d3d3c8','metal');
        panel(a-.105,y+.16,1.753,.58,.51,reveal);
        for(let g=0;g<5;g++)panel(a-.105,y+.23+g*.092,1.762,.59,.027,band);
      }
    }
    for(const u of [2.1,5,w-5,w-2.1])windowBand(f,u,y,1.56,wallSeed(5769,k,u*10));
  }
}
function building(W,site,i){
  const {p,base,n,step,cap,door}=site,roof=base+step*n;
  const b=W.buf('plain',...p[0]),start=b.nv;
  for(const [x,z] of p)b.v(x,roof,z,0,1,0,x/4,z/4,...W.lin(cap));
  for(const tri of ShapeUtils.triangulateShape(p.map(a=>new Vector2(...a)),[]))b.tri(...tri.map(v=>start+v));
  p.forEach((a,j)=>{
    const end=p[(j+1)%p.length],f=face(W,a,end),{w,panel,box}=f;
    const street=i>0&&j===(i===2?6:2);
    if(street||i===1&&j===1)f.glaze=streetGlazing(W,f.point,[(a[1]-end[1])/w,0,(end[0]-a[0])/w],false);
    W.walls.push([...a,...end]);
    panel(w/2,base-3.25,0,w,3.26,'#939690');
    panel(w/2,base,0,w,roof-base,i===0||i===3?'#cbc9ba':porcelain);
    box(w/2,roof,-.106,w,.46,.21,cap);
    box(w/2,roof+.46,-.09,w+.13,.082,.31,trim);
    if(street){
      const run=w/bays(site,j,w);
      downpipe(W,f,run,roof+.42);
      if(w>20)downpipe(W,f,w-run,roof+.42);
      if(i===3){
        // The sloping verge exposes the plinth under this low roof.
        vent(f,run*.5,base-.79);
        vent(f,run*1.5,base-.79);
        vent(f,run*3.5,base-.69);
        box(w/2,base-.072,.039,w,.078,.116,band);
      }
    }
    if(i===1&&j===0)galleries(f,base,roof);
    if(i===1&&j===2)for(let k=0;k<6;k++){
      const u=w/2+(k-2.5)*10;
      box(u,base+step-.24,.22,.68,roof-base-step+.76,.58,porcelain);
      panel(u,base+step,.525,.28,roof-base-step,reveal);
    }
    for(let k=0;k<n;k++){
      if(i===1&&j===0&&k)break;
      const y=base+k*step;
      box(w/2,y+step-.26,.062,w,.19,.17,band);
      if(i===1&&j===2&&k)box(w/2,y+step-.34,.31,w,.12,.69,porcelain);
      const count=bays(site,j,w);
      for(let bay=0;bay<count;bay++){
        const u=w*(bay+.5)/count,id=wallSeed(13710+i,j,bay*10+k);
        const entry=!k&&j===door&&bay===entries[i].bay;
        if(i===0&&!entry){
          panel(u,y+3.07,.03,w/count-.44,1.03,'#608083',id);
          for(let h=-2;h<=2;h++)panel(u+h*.7,y+3.07,.05,.067,1.04,trim);
        }else{
          const width=entry?3.62:Math.min(i===1?3.6:2.9,w/count-1.1);
          windowBand(f,u,y,width,id,entry);
          if(street&&!entry&&k>0&&((bay%4===1&&k%3===1)||id%9===0)){
            condenser(f,u+width/2-.55,y+.12);
            if(id%3===1)condenser(f,u+width/2-1.58,y+.12);
          }
          if(entry){
            const {bottom,rise,steps}=staircase(entries[i],W.ground);
            if(street)stairTrim(f,u,width,bottom,rise,steps);
            for(let s=0;s<steps;s++)box(u,bottom-.39,.165+s*.33,width+.22,.39+rise*(1-s/steps),.34,band);
          }
        }
      }
    }
  });
  if(i===0){
    // Parallel seams meet the clipped southwest and northeast ends.
    for(let x=-857;x<=-834;x+=4.6){
      const z=-85-(x+860)*23/27,run=Math.min(18,-71-z);
      const q=run*.94;
      W.box('metal',x+q/2,roof+.012,z+run/2,.124,.081,Math.hypot(run,q),band,Math.atan2(q,run));
    }
  }
  if(i===1){
    for(const z of [-64,-8]){
      W.box('plain',-822,roof,z,11,1.95,5,porcelain);
      W.box('plain',-822,roof+1.95,z,11.3,.22,5.35,band);
    }
    for(let z=-56;z<-14;z+=7)W.box('metal',-814,roof,z,1.21,.56,2.27,trim);
  }
  W.tops.push({p,lo:base,top:roof+(i===1?2.17:.542),st:5,floors:n,name:'',west:true});
}
export function makeWestFronts(W){
  sites.forEach((site,i)=>building(W,site,i));
}

const paving=[[-811,-93,-806.45,-3],[-835,-71,-811,-68],
  [-842,-3,-806.45,16],
  [-809,16,-806.95,73],[-834,73,-809,75],[-821,32,-809,34],[-821,34,-819,60]];
// Pave right up to the diagonal wall. The south edge meets the porch walk.
const diagonal=z=>-837+(-71-z)*23/21;
export const westDecks=[...paving.map(r=>rect(...r)),[[-837,-71],[-811,-71],[-811,-92],[-814,-92]]];
export function frontLift(x,z,ground){
  if(x< -842||x> -806||z< -93||z>76)return 0;
  const paved=(z>=-92&&z<=-71&&x>=diagonal(z)&&x<=-811)||
    paving.some(([a,b,c,d])=>x>=a&&x<=c&&z>=b&&z<=d);
  for(const e of entries){
    const a=x-e.x,b=z-e.z,t=b*e.dx-a*e.dz;
    if(t<0||t>3.7||Math.abs(a*e.dx+b*e.dz)>1.92)continue;
    const {bottom,rise,steps}=staircase(e,ground),level=Math.floor(t/.33);
    if(level<steps)return Math.max(.09,bottom+rise*(1-level/steps)-ground(x,z));
  }
  return paved?.09:0;
}
export const frontTrees=[[-840.3,-66],[-841,-51],[-840,-41],[-840,-31],[-841.5,-12],
  [-837.6,0],[-838.9,9.8],[-839.4,36.7],[-839.3,44],[-838,51],[-838.4,58],
  [-827.2,-113.4],[-820.2,-108.3],[-815,-100.5],[-809,-99.2]]
  .map(([x,z],i)=>({x,z,k:i%4===1?1:0,s:.71+.08*(i%4)}));
export function frontageItems(){
  // The two short ranks on either side of the tall block leave the door clear.
  return [...frontTrees,...[-63,-56.5,-43.7,-30,-22.8,-14.5,-7].map((z,i)=>
    ({x:-807.97,z,k:4,s:i%3?Math.PI:0,parkModel:[1,0,3,0,2,1,0][i]})),
    ...[-836,-832.1,-820,-816.2,-812.7].map((x,i)=>({x,z:12,k:4,s:i%2?0:Math.PI,parkModel:i%4}))];
}
export function makeFrontageGround(W){
  const colour=W.lin('#c3bbaa');
  for(const [a,b,c,d] of paving){
    const m=W.buf('pave',a,b);
    const point=(x,z)=>[x,W.ground(x,z)+.09,z];
    for(let x=a;x<c;x+=1.5)for(let z=b;z<d;z+=1.5){
      const X=Math.min(c,x+1.5),Z=Math.min(d,z+1.5);
      const q=[point(x,z),point(x,Z),point(X,Z),point(X,z)];
      m.quad(...q,[0,1,0],q.map(([u,,v])=>[u/3,v/3]),colour);
    }
  }
  const apron=W.buf('pave',-814,-92);
  const edge=(z,f)=>{
    const x=diagonal(z)*(1-f)-811*f;
    return [x,W.ground(x,z)+.09,z];
  };
  for(let z=-92;z< -71;z+=1.5)for(let k=0;k<18;k++){
    const q=[edge(z,k/18),edge(z+1.5,k/18),edge(z+1.5,(k+1)/18),edge(z,(k+1)/18)];
    apron.quad(...q,[0,1,0],q.map(([u,,v])=>[u/3,v/3]),colour);
  }
  // Low boundary wall along the western edge of the slope.
  for(let z=-64;z<-4;z+=4){
    const x=-842.6,y=W.ground(x,z+2);
    W.box('plain',x,y-.4,z+2,.46,1.57,4,'#786f60');
    W.box('plain',x,y+1.17,z+2,.55,.12,4.02,'#c1b8a9');
    W.walls.push([x,z,x,z+4]);
  }
}
