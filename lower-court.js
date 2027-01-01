// Bright open walkways on three levels around the Lower Elementary yard.
// The curved classrooms project north from the south wall of footprint 767.
import {groundFinish} from './school-ground.js';
import {studyWindows} from './school-windows.js';
const chalk='#efefea',teal='#3eabb4',shade='#c3c4bf',metal='#bcc7cb';
const uv=[[0,0],[1,0],[1,1],[0,1]];

function paving(g,w,d){
  g.fillStyle='#bbb1a0';g.fillRect(0,0,w+1,d+1);
  g.fillStyle='#bda297';
  for(let i=0;i<10;i++)for(let j=0;j<12;j++)if((i+j)%3===0)g.fillRect(i*2.08,j*2,2.08,2);
  // Small warm-grey paving squares laid in larger salmon-coloured fields.
  g.beginPath();
  for(let i=0;i<=80;i++){g.moveTo(i*.26,0);g.lineTo(i*.26,d)}
  for(let i=0;i<=96;i++){g.moveTo(0,i*.25);g.lineTo(w,i*.25)}
  g.lineWidth=.021;g.strokeStyle='#968f81';g.stroke();
  // Repeated faded play markings below the colonnade.
  for(let row=0;row<3;row++){
    for(let i=0;i<7;i++){
      const x=9.1+i*.51,y=5.8+row*3.3;
      g.fillStyle=['#69988e','#ac7f72','#ac903f'][i%3];
      g.fillRect(x,y,.46,.53);
      g.strokeStyle='#b9c6bb';g.lineWidth=.037;g.strokeRect(x,y,.46,.53);
    }
  }
}

// Inside the arcade columns, with enough room to turn before the curved
// wall. The general road finder would snap a tap here across the school.
export const yardLanding=(x,z)=>x>=298&&x<=312&&z>=-92&&z<=-77;

export function makeLowerCourt(W,t){
  W=studyWindows(W,.2);
  const fh=(t.top-1-t.lo)/t.floors;
  const arc=t.p.filter(([x,z])=>x>=294.8&&x<=315.6&&z>=-74.5&&z<=-71.4);
  groundFinish(W.patch(294.8,-95.4,315.6,-71.4,W.compact?10:26,paving,.081),'acrylic',{sharp:true});
  function side([x,z],[X,Z],curve=false){
    const width=Math.hypot(X-x,Z-z),nx=(z-Z)/width,nz=(X-x)/width;
    const yaw=Math.atan2(nx,nz),midX=(x+X)/2,midZ=(z+Z)/2;
    const point=(u,h,v)=>[midX+u*nz+v*nx,t.lo+h,midZ-u*nx+v*nz];
    const box=(u,h,v,w,H,d,c=chalk,m='plain')=>W.box(m,...point(u,h,v),w,H,d,c,yaw);
    const panel=(u,h,d,w,H,col,m='plain')=>{
      const a=u-w/2,b=u+w/2;
      W.buf(m,x,z).quad(point(a,h,d),point(b,h,d),point(b,h+H,d),point(a,h+H,d),
        [nx,0,nz],uv,Array.isArray(col)?col:W.lin(col));
    };
    function pane(u,y,v,w,h,div){
      panel(u,y,v,w,h,[.64,.85,.88],'foyer');
      for(let i=0;i<=div;i++)panel(u+w*(i/div-.5),y,v+.019,.055,h,metal);
      for(const a of [0,.67,1])panel(u,y+h*a-.03,v+.023,w,.06,metal);
    }
    function pier(u,d,w,poster){
      box(u,-.56,d,w,3*fh+.78,.58);
      const [a,,b]=point(u,0,d);
      W.solid(a,b,w,.58,yaw);
      if(poster){
        // Only abstract colour panels. No faces or names from photographs.
        panel(u,.42,d+.297,w*.86,1.51,'#925358');
        panel(u,.49,d+.303,w*.76,1.36,'#edd9b6');
        for(let j=0;j<3;j++)panel(u,.64+j*.36,d+.309,w*(.61-.07*j),.21,
          ['#446482','#b26b52','#7c948d'][j]);
      }
    }
    const passage=z===-95.4&&Z===z;
    const depth=curve?1.02:1.64;
    box(0,-.51,depth/2,width,.33,depth,shade);
    box(0,-.19,depth/2,width,.09,depth+.04,'#d6c9b4');
    box(0,3*fh-.31,depth/2,width,.38,depth+.64);
    // The walk above the second gallery lines up with the roof fascia.
    // Cover the compact window atlas behind the actual courtyard bays.
    box(0,t.top-t.lo-.24,.15,width,.21,.31);
    if(W.compact&&!passage)box(0,-.56,.009,width+.006,t.top-t.lo+.55,.077);
    if(curve){
      // Each facet is a window bay, enclosed above the shaded ground floor.
      const w=width-.59;
      pane(0,.86,.09,w*.8,1.94,3);
      for(const sign of [-1,1]){
        const edge=(x===315.6&&sign<0)||(X===294.8&&sign>0);
        const u=sign*(width/2-(edge?.79:.19));
        box(u,-.48,.69,.4,3*fh+.48,.36);
        const [a,,b]=point(u,0,.69);
        W.solid(a,b,.4,.36,yaw);
      }
      box(0,fh-.23,.45,w,fh+.25,.87,teal);
      pane(0,fh+.8,.91,w*.86,1.95,3);
      box(0,fh*2,.42,w,.15,1.02);
      pane(0,fh*2+.85,.085,w,2.11,3);
      box(0,fh*2+.12,.82,w,.075,.075,metal,'metal');
      return;
    }
    const pitch=width/3;
    for(let i=-1;i<=1;i++){
      const u=i*pitch;
      for(let j=0;j<t.floors;j++){
        const y=j*fh;
        pane(u,y+.91,.082,pitch*.57,1.99,6);
        if(passage&&i===1&&!j)continue;
        const off=u-pitch*.38;
        panel(off,y,.062,1.06,2.65,'#354547');
        pane(off,y+.17,.075,.84,2.29,2);
      }
      for(const sign of [-1,1]){
        const col=passage&&i===0&&sign>0?1.28:u+sign*pitch*.344;
        pier(col,depth-.11,.83,sign===-1);
        box(col,fh*2+.81,depth+.29,.14,fh-.5,.34);
      }
    }
    // Occupied walkways are open behind turquoise fascias and twin rails.
    for(const y of [fh,2*fh]){
      box(0,y-.24,depth/2,width,.24,depth,shade);
      box(0,y-.27,depth-.12,width,1.18,.17,teal);
      for(const h of [1.02,1.18])box(0,y+h,depth-.11,width,.055,.055,metal,'metal');
      for(let j=-8;j<=8;j++)box(j*width/18,y+.9,depth-.11,.047,.30,.047,metal,'metal');
    }
    for(let i=0;i<=6;i++)box((i-3)*width/7,fh*3+.13,depth/2,.14,.21,depth+.66);
  }
  side([296.47,-95.4],[313.93,-95.4]);
  side([315.6,-95.4],[315.6,-72.39]);
  side([294.8,-72.39],[294.8,-95.4]);
  for(let i=1;i<arc.length;i++)side(arc[i-1],arc[i],true);
}
