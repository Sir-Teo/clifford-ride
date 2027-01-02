// Single-storey garages in the side yards of the easternmost villas of
// 绿怡花园, between the house and the lane behind the wire of 学院路.
// Each row is [north, south, kind]. Sources: docs/street-view-school.md.
const X={back:214.95,front:218.35};
export const villaGarages=[
  [-486.4,-471.2,'tile'],[-426,-416,'flat'],[-416,-408.5,'blind'],[-390.5,-376,'tile'],[-370.5,-357,'tile'],
  [-346,-338,'tile'],[-338,-330,'flat'],[-325,-321,'flat'],[-321,-310,'tile'],[-301.8,-296,'tile'],[-296,-286.7,'wall'],
  [-280.5,-266.5,'lattice'],[-256.6,-241,'wall'],[-237,-226,'tile'],[-226,-219.5,'tile'],[-211,-207,'tile'],
  [-207,-194.5,'wall'],[-193,-177.5,'tile'],[-166,-153,'tile'],[-147,-128.5,'lattice']];

export function villaYards(W,rows=villaGarages){
  const {buf,ground,box,lin,solid}=W,{back,front}=X,w=front-back,mid=(front+back)/2;
  const wall=lin('#e9e7df'),clay=lin('#a85b49'),uv=[[0,0],[1,0],[1,1],[0,1]];
  for(const [a,b,kind] of rows){
    const l=b-a,z=(a+b)/2,y=Math.max(...[a,z,b].map(v=>ground(front,v)))+.08,low=Math.min(...[a,z,b].map(v=>ground(mid,v)))-.3;
    const tiled=kind!=='flat',closed=kind==='wall'||kind==='lattice'||kind==='blind',eave=2.45,top=tiled?3.35:2.95;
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
      const n=Math.max(2,Math.round(l/(kind==='wall'?4.2:3.1))),wide=kind==='lattice'?2.5:.8,h=kind==='lattice'?1.15:.75;
      for(let i=0;i<n&&kind!=='blind';i++){
        const v=a+l*(i+.5)/n;
        box('metal',front+.01,y+1.05,v,.03,h,wide,'#333b3d');
        for(let j=0;j<=(kind==='lattice'?W.compact?3:6:1);j++)box('white',front+.03,y+1.05,v-wide/2+j*wide/(kind==='lattice'?W.compact?3:6:1),.03,h,.05,'#ecebe5');
        for(const t of kind==='lattice'&&!W.compact?[0,.5,1]:[0,1])box('white',front+.03,y+1.05+t*h-.02,v,.03,.05,wide,'#ecebe5');
      }
    }else for(let i=0;i<=bays;i++)box('plain',front-.15,y,a+.15+i*step,.3,eave-.25,.3,wall);
    box('plain',front-.15,y+eave-.25,z,.3,.27,l,wall);
    if(tiled){
      const n=Math.hypot(w+.45,top-eave),N=[(top-eave)/n,(w+.45)/n,0];
      buf('tile',mid,z).quad(q(front+.35,eave-.04,b+.3),q(front+.35,eave-.04,a-.3),q(back,top,a-.3),q(back,top,b+.3),N,
        [[0,0],[l/2.27,0],[l/2.27,n/2.27],[0,n/2.27]],[.476,.526,1.06]);
      box('white',front+.33,y+eave-.15,z,.08,.14,l+.6,'#a65a48');
      for(const [v,s] of [[a-.3,-1],[b+.3,1]]){
        const p=[q(front+.35,eave-.16,v),q(back,top-.12,v),q(back,top,v),q(front+.35,eave-.04,v)];
        buf('white',mid,z).quad(...(s>0?p:p.reverse()),[0,0,s],uv,clay);
      }
      // The gable ends close the wall up to the slope.
      for(const [v,s] of [[a,-1],[b,1]]){
        const p=[q(front,eave-.05,v),q(back,eave-.05,v),q(back,top-.1,v),q(front,eave-.03,v)];
        buf('plain',mid,z).quad(...(s>0?p:p.reverse()),[0,0,s],uv,wall);
      }
      if(!W.compact)box('white',front+.42,y+eave-.1,z,.11,.1,l+.5,'#d8d6cd');
    }else{
      box('plain',mid,y+eave,z,w,.14,l,wall);
      box('plain',front-.1,y+eave,z,.2,.5,l,wall);
      box('white',front-.1,y+eave+.5,z,.3,.07,l+.1,'#dedbd1');
    }
    solid(mid,z,w,l);
  }
  // The clipped cone at the corner of 十六街.
  const H=buf('hedge',217.2,-391.3),g=ground(217.2,-391.3),p=i=>[217.2+.75*Math.cos(i*Math.PI/4),g+.1,-391.3+.75*Math.sin(i*Math.PI/4)],t=[217.2,g+2.7,-391.3];
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4;
    H.quad(p(i+1),p(i),t,t,[.94*Math.cos(a),.33,.94*Math.sin(a)],[[0,0],[.6,0],[.3,2.6],[.3,2.6]],[.2,.34,.1]);
  }
}
