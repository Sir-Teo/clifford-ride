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
