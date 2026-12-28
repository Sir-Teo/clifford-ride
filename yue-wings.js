import {starWing} from './shan-star-wing.js';
// 月明轩. Curved glass at the four corners, with open shades over the
// upper bays. The door and the larger glazed crescent belong to the core.
import {wallSeed} from './architecture.js';

const pane=[[.0015,.0015],[.2485,.0015],[.2485,.2485],[.0015,.2485]];
const colours=[[.049,.116,.105],[.072,.142,.127],[.058,.106,.108],[.082,.149,.143]];
const pitch=2.96;

export function yueWings({quad,block,point,fits,lin},s){
  const {width,depth,bow,type,seed,fx,fz,foundation}=s;
  const a=width/2,b=depth/2,small=type==='S',large=type==='L';
  const {cut,well,levels=7}=s,roof=levels*pitch;
  const plaster=lin('#f4f1e9'),frame=lin('#dfdfd6'),ledge=lin('#d6d1c3');
  const seam=lin('#b1aba1'),shade=lin('#96958c'),steel=lin('#727573');
  // Each opening is a single room. Keep both its lighting ID and the
  // daylight tint consistent through adjacent facets of its curved glass.
  function lights(P,w,y,h,id){
    const panel=(l,r,Y,H,d,c,m='metal',uv)=>
      quad(m,[P(l,Y,d),P(r,Y,d),P(r,H,d),P(l,H,d)],c,uv,id);
    panel(-w/2,w/2,y,y+h,.018,frame);
    for(const i of [-1,1]){
      const u=i*w/4;
      panel(u-w/4+.036,u+w/4-.036,y+.058,y+h-.05,.031,colours[id%4],'dquPane',pane);
    }
    panel(-w/2,w/2,y+h-.43,y+h-.388,.043,frame);
    panel(-w/2-.057,w/2+.057,y-.067,y,.104,ledge,'white');
    quad('white',[P(-w/2-.057,y,.104),P(w/2+.057,y,.104),
      P(w/2+.057,y,0),P(-w/2-.057,y,0)],frame);
  }

  function corner(side,face,cell){
    const span=a-bow;
    const half=Math.min(1.38,(span-.82)/2),centre=side*(a-half-.419);
    const P=(x,y,d)=>[centre+face*x,y,face*(b+d)];
    // Five chord windows. The two extreme facets return to the render,
    // while a wider sheet of curved plaster forms the floor bands.
    const arc=(j,extra=0)=>{
      const angle=(j/5-.5)*2.33;
      return [(half+extra)*Math.sin(angle)/Math.sin(1.165),
        (1.062+extra)*(Math.cos(angle)-Math.cos(1.165))/(1-Math.cos(1.165))];
    };
    const pt=(p,y,d=0)=>P(p[0],y,p[1]+d);
    const cap=roof+.64;
    for(let j=0;j<5;j++){
      const l=arc(j),r=arc(j+1);
      const inset=.029/Math.hypot(r[0]-l[0],r[1]-l[1]);
      const dp=(r[0]-l[0])*inset,dq=(r[1]-l[1])*inset;
      const L=[l[0]+dp,l[1]+dq],R=[r[0]-dp,r[1]-dq];
      const strip=(y,Y,d,col,mat='white')=>quad(mat,[pt(l,y,d),pt(r,y,d),pt(r,Y,d),pt(l,Y,d)],col);
      quad('plain',[pt(l,foundation),pt(r,foundation),pt(r,cap),pt(l,cap)],plaster,
        [[0,0],[.36,0],[.36,7],[0,7]]);
      strip(cap-.103,cap,.034,shade);
      for(let level=0;level<levels;level++){
        const id=wallSeed(seed,cell,level),y=pitch*level+.529,H=y+1.95;
        strip(y,H,.015,frame,'metal');
        quad('dquPane',[pt(L,y+.068,.032),pt(R,y+.068,.032),
          pt(R,H-.054,.032),pt(L,H-.054,.032)],colours[id%4],pane,id);
        strip(H-.427,H-.383,.044,frame,'metal');
        strip(y-.097,y,.081,ledge);
        quad('white',[pt(l,y,.081),pt(r,y,.081),pt(r,y),pt(l,y)],frame);
      }
    }
    for(const j of [1,3]){
      const points=[0,j,j+1,j+2].map(i=>pt(arc(i),cap));
      quad('white',points,ledge);
    }
    // A narrow open metal rim with individual radial fins. Leave air
    // between each fin so the glass remains visible from above.
    function rim(y){
      for(let j=0;j<5;j++){
        const l=arc(j,.392),r=arc(j+1,.392),L=arc(j,.295),R=arc(j+1,.295);
        quad('metal',[pt(l,y),pt(r,y),pt(r,y+.125),pt(l,y+.125)],steel);
        quad('metal',[pt(l,y+.125),pt(r,y+.125),pt(R,y+.125),pt(L,y+.125)],frame);
        quad('metal',[pt(L,y),pt(R,y),pt(r,y),pt(l,y)],shade);
      }
      for(let j=0;j<=5;j++){
        const A=arc(j,-.012),B=arc(j,.377),p=pt(A,y+.084),q=pt(B,y+.084);
        const dx=(p[2]-q[2])*.11,dz=(q[0]-p[0])*.11;
        const shift=(v,i)=>[v[0]+i*dx,v[1],v[2]+i*dz];
        quad('metal',[shift(p,-1),shift(p,1),shift(q,1),shift(q,-1)],frame);
      }
    }
    rim(roof+.53);
    if(small||(s.index+face)%3!==0)rim(roof-pitch-.126);

    // The wider blocks have one or two additional rectangular windows
    // between this stack and the wall of the main loggia.
    if(side<0&&face<0&&starWing(s))return;
    const left=bow+.22,right=a-.419-2*half-.185;
    const columns=large?2:small?0:1;
    for(let j=0;j<columns;j++){
      const spacing=(right-left)/columns,u=side*(left+(j+.5)*spacing);
      const at=(x,y,d)=>[u+x*face,y,face*(b+d)];
      for(let floor=0;floor<levels;floor++)
        lights(at,spacing-.19,pitch*floor+.555,1.92,wallSeed(seed,cell+j+5,floor));
    }
  }

  for(const side of [-1,1]){
    for(const face of [-1,1]){
      const id=side*23+face*13;
      corner(side,face,id);
      // A pale projecting blade marks the junction of each utility
      // court and the blank part of the gable, continuing above the roof.
      const blade=face*(well+(b-well)*.36);
      block(side*(a+.067),foundation,blade,.134,roof+.82-foundation,.206,'#e3cfba');
      if(side<0&&face>0&&starWing(s))continue;
      const inner=face*well;
      const P=(u,y,d)=>[side*(a-cut*.64)-face*u,y,inner-face*d];
      for(let f=0;f<levels;f++){
        const y=f*pitch,job=wallSeed(seed,31+id,f);
        lights(P,Math.min(1.38,cut*.4),y+1.01,1.24,job);
        if(job%6!==0){
          const p=point(side*(a-.676),y+1.78,inner-face*.01);
          fits.push([3,...p,Math.atan2(-face*fx,-face*fz),1,1,job%4?[.9,.89,.83]:[.75,.74,.69]]);
        }
        if(f>0){
          const u=side*(a+.011),v=side*face>0?b:well,V=b+well-v;
          quad('plain',[[u,y,face*v],[u,y,face*V],[u,y+.029,face*V],[u,y+.029,face*v]],seam);
        }
      }
    }
    const P=(v,y,d)=>[side*(a-cut+d),y,-side*v];
    for(const sign of [-1,1])
      block(...P(sign*(well-.218),0,.067),.105,roof,.105,ledge);
    for(let f=0;f<levels;f++)
      lights(P,Math.min(1.83,well*1.26),pitch*f+.88,1.56,wallSeed(seed,50+side,f));
  }
}
