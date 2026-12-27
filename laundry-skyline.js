// Upper storeys across the courtyard. Use the same signed edge, bay hand,
// pitch and roof slab as huoli-fronts.js. The supplied portrait shows the
// rhythm of the skyline but does not identify the individual apartments.
import {compactHuoliProfile} from './huoli-fronts.js';

const uv=[[0,0],[1,0],[1,1],[0,1]];
const pitch=3.1,slab=18*pitch;
const plaster='#f2efe3',trim='#dedbcf',returnWall='#b9b7a9';
const shades=['#768784','#8b958a','#9eaa9e','#829289','#b6b0a1','#93a4a0'];

function elevation(out,lin,{p,lo},edge){
  const [x,z]=p[edge],[X,Z]=p[(edge+1)%p.length],length=Math.hypot(X-x,Z-z);
  const dx=(X-x)/length,dz=(Z-z)/length;
  const point=(u,y,d)=>[x+dx*u-dz*d,y+lo,z+dz*u+dx*d];
  function panel(a,b,y,h,d,c,s,D=d){
    const u=b-a,v=D-d,r=Math.hypot(u,v);
    out.quad(point(a,y,d),point(b,y,D),point(b,h,D),point(a,h,d),
      [(-dz*u-dx*v)/r,0,(dx*u-dz*v)/r],uv,lin(c),undefined,s);
  }
  function cap(a,b,y,d,D,c,n=1){
    out.quad(point(a,y,d),point(b,y,d),point(b,y,D),point(a,y,D),[0,n,0],uv,lin(c));
  }
  function block(a,b,y,h,d,D,c){
    panel(a,b,y,h,D,c);
    panel(b,a,y,h,d,c);
    panel(a,a,y,h,d,c,[.76,1,1,.76],D);
    panel(b,b,y,h,D,c,[1,.76,.76,1],d);
    cap(a,b,h,d,D,c);
    cap(a,b,y,d,D,returnWall,-1);
  }
  return {w:length/5,panel,block,cap};
}

// Small stair heads peek out behind the open trellises. The lip projects
// on all four sides. Only the south elevations have space behind the frame
// here, as their counterparts facing the pond already carry a roof vent.
function head({block,panel},middle,rise,half){
  const y=slab+rise;
  block(middle-half,middle+half,slab+.04,y,-5.87,-3.54,trim);
  block(middle-half-.27,middle+half+.27,y,y+.27,-6.14,-3.27,plaster);
  panel(middle-half,middle+half,y-.46,y,-3.519,returnWall,[1,1,.46,.46]);
  for(const side of [-1,1]){
    const u=middle+side*half*.58;
    panel(u-.48,u+.48,y-1.87,y-.63,-3.508,'#475054');
    for(const k of [0,1,2,3])panel(u-.48,u+.48,y-1.72+k*.277,y-1.64+k*.277,-3.472,'#959990');
  }
}

function upper(e,end,compact){
  const {w,panel,block}=e;
  const middle=(end.left?2:3)*w;
  // The paired recessed balconies share an intermediate spine. Wrap
  // their outer ends with rendered returns and set the blinds behind.
  for(const side of [-1,1]){
    const u=middle+side*(w-.24);
    block(u-.098,u+.098,4*pitch,slab+.15,.004,1.16,plaster);
    const a=middle+(side<0?-w:0)+.23,b=a+w-.46;
    const bay=side<0?0:4*w;
    if(compact)block(bay+.11*w,bay+.89*w,slab-.23,slab+.23,0,.86,plaster);
    for(let f=4;f<18;f++){
      const y=f*pitch,id=(end.index*5+13*f+side*7+f*f)%23;
      // A recessed jamb catches a narrow shadow. Half-drawn blinds
      // alternate with open balcony doors and retain visible night glass.
      panel(a+.08,a+.37,y+.18,y+2.69,.083,returnWall,[.51,.94,.8,.47]);
      if(id%4!==1){
        const s=id%2?a+.41:b-1.36;
        panel(s,s+.97,y+.26+.16*(id%6),y+2.59,.108,shades[id%6],[1,1,.58,.58]);
      }
      if(compact){
        // The atlas contains the doors and guards. Add the projecting lip
        // and the shadow on its underside, matching the full balcony depth.
        panel(a,b,y-.23,y+.13,1.42,plaster);
        panel(a,a,y-.23,y+.13,0,returnWall,undefined,1.42);
        panel(b,b,y-.23,y+.13,1.42,returnWall,undefined,0);
        e.cap(a,b,y-.23,0,1.42,returnWall,-1);
        e.cap(a,b,y+.13,0,1.42,trim);
      }
      // Clipped glass sits .84 m off the main wall in full mode.
      // In compact mode keep the panes in the existing window plane.
      const d=compact?.063:.882,L=bay+w*.31,R=bay+w*.69;
      panel(L,R,y+.36,y+.98,d,shades[(id+2)%6],[.61,.72,.98,1]);
      if(id%3)panel(L,L+.55,y+1.125,y+2.82,d,shades[(id+1)%6],[.91,.98,.72,.51]);
    }
  }
}

export function laundrySkyline({tops,buf,lin,compact}){
  for(const t of tops){
    const profile=compactHuoliProfile(t);
    if(!profile||profile[0].north)continue;
    const end=profile.find(p=>p.street);
    const [x,z]=t.p[end.edge];
    const e=elevation(buf('plain',x,z),lin,t,end.edge);
    const rise={'11座':3.14,'12座':4.02,'13座':5.87,'1座':5.18}[t.name];
    head(e,(end.left?2:3)*e.w,rise??3.18,rise?2.51:1.72);
    if(rise)upper(e,end,compact);
  }
}
