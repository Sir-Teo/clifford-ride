// Single-storey garages in the side yards of the easternmost villas of
// 绿怡花园, between the house and the lane behind the wire of 学院路.
// Each row is [north, south, kind]. Sources: docs/street-view-school.md.
const X={back:214.95,front:218.35};
export const villaGarages=[
  [-487.6,-478.8,'wall'],[-478.8,-471,'tile'],[-426,-416,'flat'],[-416,-408.5,'blind'],[-390.8,-382.2,'tile'],[-382.2,-375,'wall'],
  [-367.5,-357.8,'tile'],[-346,-339.5,'tile'],[-339.5,-330.5,'flat'],[-326,-320.5,'flat'],[-320.5,-313,'tile'],
  [-302,-294.6,'tile'],[-294.6,-286.4,'wall'],[-281,-274.5,'flat'],[-274.5,-266.8,'lattice'],[-256.6,-249.6,'tile'],[-249.6,-240.8,'wall'],
  [-237,-226,'tile'],[-226,-219.5,'tile'],[-210.7,-203.4,'tile'],[-203.4,-195,'wall'],[-187,-179,'tile'],
  [-165.5,-158.5,'tile'],[-158.5,-152,'wall'],[-145.5,-138.9,'glass'],[-138.9,-130.5,'tile']];

// South of 八街 a full ground-floor extension takes the whole yard. Read
// off the circles at z −83, −61 and −36. The rest repeat the same plan.
// [middle, upper part, its offset and length, glazed stretch at the north end].
// 'teal' is a tiled canopy, 'wall' a terrace parapet.
export const yardWalls=[[-110.7,'wall'],[-83.6,'wall'],[-56.5,'teal'],[-28.9,'glass'],[1.5,'teal',2.8,7.7,1.9],[29.6,'teal'],[57.7,'pebble',-1.6,11.2,0,4.2]];
export const yardFront=222.5,yardHalf=7.6;
function extensions(W){
  const {box,cyl,ball,beam,V,ground,solid,compact}=W,back=217.6,w=yardFront-back,mid=(yardFront+back)/2;
  const wall='#d6d5cf',cap='#bcb9b0';
  for(const [Z,kind,at=-1.6,run=11.2,open=0,trim=0] of yardWalls){
    const z=Z+(open-trim)/2,a=Z-yardHalf+open,b=Z+yardHalf-trim,y=Math.max(ground(yardFront,a),ground(yardFront,b))-.1,l=b-a;
    const low=Math.min(ground(back,z),ground(back,a),ground(back,b))-.3;
    box('plain',mid,low,z,w,y+2.75-low,l,wall);
    box('plain',mid+.12,y+2.75,z,w+.3,.1,l+.3,'#cfcdc5');box('plain',mid+.2,y+2.85,z,w+.46,.16,l+.46,cap);
    solid(mid,z,w,l);
    if(kind==='teal'){
      box('plain',mid-.3,y+3.01,Z+at,w-.4,.42,run,'#1f7f78');box('plain',mid-.2,y+3.43,Z+at,w-.1,.12,run+.3,'#8db3ab');
      box('plain',yardFront-.5,y+3.01,at<0?Z+5.6:Z+at-run/2-1.9,.16,.72,3.6,wall);
    }else box('plain',yardFront-.3,y+3.01,z+(kind==='glass'?-2.3:0),.18,kind==='glass'?.55:.95,kind==='glass'?l-5:l-.4,kind==='pebble'?'#97907f':'#c9c7bf');
    if(kind==='pebble'){
      // Frosted panes on a pebble-dash parapet, a slot window below.
      box('metal',yardFront-.3,y+3.96,z,.05,.95,l-.5,'#8f9b98');box('metal',yardFront+.01,y+2.02,z+2.6,.03,.3,.95,'#1e2221');
    }
    if(kind==='glass')for(let i=0;i<3;i++)box('metal',yardFront-.6,y+3.01,z+3.2+1.7*i,.9,.5,1.6,'#a9bfc0');
    // A low wall with sheets of smoked glass runs on to the gate pier.
    if(open){
      const s=a-3.7,m=(a+s)/2;
      box('plain',yardFront-.15,y-.3,m,.24,1,a-s,wall);box('metal',yardFront-.15,y+.7,m,.03,1.15,a-s-.1,'#6d7c7a');
      for(let i=1;i<3;i++)box('metal',yardFront-.15,y+.7,s+(a-s)*i/3,.05,1.18,.05,'#d9d9d4');
      box('plain',yardFront-.1,y-.3,s,.85,2.7,.85,'#e2e1db');box('plain',yardFront-.1,y+2.4,s,1.1,.16,1.1,cap);
      solid(yardFront-.15,m,.3,a-s);solid(yardFront-.1,s,.85,.85);
    }
    if(compact)continue;
    // Meters with their cable loops, a globe lamp, an outdoor unit.
    for(const [u,c] of kind==='pebble'?[]:[[-5.1,'#a8adac'],[-5.9,'#a9bcae']]){
      box('metal',yardFront+.08,y+1.55,z+u,.16,.44,.6,c);
      for(let i=0;i<6;i++){const p=t=>V(yardFront+.05,y+1.38+.22*Math.sin(t),z+u+.22*Math.cos(t));beam('metal',p(i*1.05),p(i*1.05+1.05),.03,.03,'#3a3c3c')}
    }
    beam('metal',V(yardFront+.05,y+2.1,z-1),V(yardFront+.05,y+2.1,z+4),.03,.03,'#8a8b88');
    cyl('metal',yardFront+.3,y,z+2.2,.03,2.7,'#55595a',5);ball('white',yardFront+.3,y+2.82,z+2.2,.17,'#e6dcc2');
    box('metal',yardFront-.35,y+(open?3.01:kind==='teal'?3.72:3.96),z+6.4,.34,.62,.86,'#dcdcd6');
    for(const [s,t] of [[-.3,.5],[.3,.5]])box('white',yardFront+.02,y+.1,z+4.6*s*2,.012,2.5,t,'#c2c1ba');
  }
  // Three units one above the other on the house between 六街 and 七街.
  const y=ground(218,-60)-.1;
  for(let i=0;i<3;i++)box('metal',218.25,y+3.9+.78*i,-59.6,.36,.62,.9,'#e2e1db');
}

export function villaYards(W,rows=villaGarages){
  extensions(W);
  const {buf,ground,box,lin,solid}=W,{back,front}=X,w=front-back,mid=(front+back)/2;
  const wall=lin('#e9e7df'),clay=lin('#a85b49'),uv=[[0,0],[1,0],[1,1],[0,1]];
  for(const [a,b,kind] of rows){
    const l=b-a,z=(a+b)/2,y=Math.max(...[a,z,b].map(v=>ground(front,v)))+.08,low=Math.min(...[a,z,b].map(v=>ground(mid,v)))-.3;
    const tiled=kind!=='flat'&&kind!=='wall'&&kind!=='glass',grid=kind==='lattice'||kind==='glass',closed=grid||kind==='wall'||kind==='blind',eave=2.45,top=tiled?3.35:2.95;
    // Floor slab, side walls and the shaded rear wall.
    box('plain',mid,low,z,w,y-low,l,wall);
    for(const v of [a+.09,b-.09])box('plain',mid,y,v,w,eave,.18,wall);
    box('plain',back+.1,y,z,.2,top-.1,l,wall);
    const q=(x,h,v)=>[x,y+h,v];
    buf('plain',mid,z).quad(q(back+.22,.02,b-.2),q(back+.22,.02,a+.2),q(back+.22,eave,a+.2),q(back+.22,eave,b-.2),[1,0,0],uv,lin('#9a8c72'),undefined,[.5,.5,.3,.3]);
    const bays=Math.max(1,Math.round(l/5)),step=(l-.3)/bays;
    if(closed){
      // A plain wall towards the lane, with small dark windows or wide
      // ones behind a white grille.
      box('plain',front-.12,y,z,.24,eave-.2,l,wall);
      const n=Math.max(2,Math.round(l/(kind==='wall'?4.2:3.1))),wide=grid?2.5:.8,h=grid?1.15:.75;
      for(let i=0;i<n&&kind!=='blind';i++){
        const v=a+l*(i+.5)/n;
        box('metal',front+.01,y+1.05,v,.03,h,wide,'#333b3d');
        for(let j=0;j<=(grid?W.compact?3:6:1);j++)box('white',front+.03,y+1.05,v-wide/2+j*wide/(grid?W.compact?3:6:1),.03,h,.05,'#ecebe5');
        for(const t of grid&&!W.compact?[0,.5,1]:[0,1])box('white',front+.03,y+1.05+t*h-.02,v,.03,.05,wide,'#ecebe5');
      }
    }else for(let i=0;i<=bays;i++)box('plain',front-.15,y,a+.15+i*step,.3,eave-.25,.3,wall);
    box('plain',front-.15,y+eave-.25,z,.3,.27,l,wall);
    if(tiled){
      const n=Math.hypot(w+.45,top-eave),N=[(top-eave)/n,(w+.45)/n,0],hip=Math.min(1.9,l*.3),e=1/2.27;
      buf('tile',mid,z).quad(q(front+.35,eave-.04,b+.3),q(front+.35,eave-.04,a-.3),q(back,top,a+hip),q(back,top,b-hip),N,
        [[0,0],[l*e,0],[(l-hip)*e,n*e],[hip*e,n*e]],[.476,.526,1.06]);
      for(const [v,s] of [[a-.3,1],[b+.3,-1]]){
        const r=Math.hypot(hip+.3,top-eave),p=[q(front+.35,eave-.04,v),q(back,eave-.04,v),q(back,top,v+s*(hip+.3)),q(back,top,v+s*(hip+.3))];
        buf('tile',mid,z).quad(...(s>0?p:[p[1],p[0],p[2],p[3]]),[0,(hip+.3)/r,-s*(top-eave)/r],[[0,0],[w*e,0],[w*e,r*e],[w*e,r*e]],[.476,.526,1.06]);
      }
      box('white',front+.33,y+eave-.15,z,.08,.14,l+.6,'#a65a48');
      for(const v of [a-.3,b+.3])box('white',mid+.17,y+eave-.15,v,w+.35,.14,.08,'#d8d6cd');
      if(!W.compact)box('white',front+.42,y+eave-.1,z,.11,.1,l+.5,'#d8d6cd');
    }else{
      box('plain',mid,y+eave,z,w,.14,l,wall);
      box('plain',front-.1,y+eave,z,.2,.5,l,wall);
      box('white',front-.1,y+eave+.5,z,.3,.07,l+.1,'#dedbd1');
    }
    solid(mid,z,w,l);
  }
  // The clipped cone in its brick planter at the corner of 十六街.
  const x=220.5,z=-390.7,g=ground(x,z),H=buf('hedge',x,z),n=W.compact?7:11;
  box('plain',x,g-.1,z,2.1,1.3,1.6,'#8f4f3c');box('plain',x,g+1.2,z,2.24,.08,1.74,'#a5644d');
  for(let i=0;i<5;i++)W.ball('hedge',x+.95,g+1.28,z-.64+.32*i,.16,'#c23a3c');
  solid(x,z,2.1,1.6);
  for(let j=0;j<3;j++)for(let i=0;i<n;i++){
    const r=[1,.72,.38,.03],h=[1.3,2.35,3.5,4.6],a=i*2*Math.PI/n,b=a+2*Math.PI/n,m=(a+b)/2;
    const p=(t,k)=>[x+r[k]*Math.cos(t),g+h[k],z+r[k]*Math.sin(t)];
    H.quad(p(b,j),p(a,j),p(a,j+1),p(b,j+1),[.95*Math.cos(m),.31,.95*Math.sin(m)],[[.6,h[j]],[0,h[j]],[0,h[j+1]],[.6,h[j+1]]],[.17,.33,.09]);
  }
}
