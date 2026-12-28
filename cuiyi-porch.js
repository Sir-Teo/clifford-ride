// Dark reveal under the lanterns, coarser floor tiles inside the opening,
// narrow brown sill and returns. Keep the far wall closed to traffic.
const uv=[[0,0],[1,0],[1,1],[0,1]];
const up=[0,1,0];

export function porchEntry({buf,e,pt,front,block}){
  const {x,z,dx,dz}=e,Q=buf('plain',x,z);
  for(const [j,t] of (visible.get(e.sill)||[]).entries())if(t)porchNumber(buf,e,j,t);
  front('plain',0,0,.135,1.92,2.57,[.012,.009,.007]);
  // Shadows at the return of the internal wall and the underside of
  // the header, behind the lighter tiled reveals.
  front('plain',.642,0,.139,.594,2.563,[.04,.035,.029]);
  front('plain',-.292,2.425,.141,1.28,.14,[.047,.042,.036]);
  front('plain',0,0,.142,1.886,.073,[.061,.054,.047]);
  for(const side of [-1,1]){
    const u=side*.938;
    const q=[pt(u,0,.124),pt(u,0,1.27),pt(u,2.565,1.27),pt(u,2.565,.124)];
    Q.quad(...(side>0?q:q.reverse()),[-side*dx,0,-side*dz],uv,[.32,.285,.232]);
  }
  const head=[pt(-.94,2.56,.12),pt(.94,2.56,.12),pt(.94,2.56,1.35),pt(-.94,2.56,1.35)];
  Q.quad(...head,[0,-1,0],uv,[.128,.105,.082]);
  // Sit directly on the last tread when the approach is stepped.
  // The lower treads remain visible all the way across the opening.
  const broadEast=e.nz===-1&&e.z===-490.2&&e.x===78.25;
  if(broadEast){
    // A small red hanging square over a tablet in the shadow of the
    // entrance, without attempting to transcribe lettering in the dark.
    const red=[.257,.018,.009],gold=[.506,.272,.087];
    const square=(d,w,c)=>Q.quad(pt(-w,2.048,d),pt(0,2.048-w,d),pt(w,2.048,d),
      pt(0,2.048+w,d),[0,0,-1],uv,c);
    square(.151,.202,red);
    square(.154,.096,gold);
    front('plain',0,1.58,.152,.56,.22,red);
    front('plain',0,1.595,.156,.527,.016,gold);
  }
  const edge=e.sill?1.38:1.37-.26*(e.steps-1);
  const p=(x,d)=>pt(x,e.sill?0:.007,.136+(edge-.136)*(d-.136)/1.244);
  if(e.sill)block(0,-.31,.694,1.897,.306,1.372,'#887362');
  front('plain',0,-.044,edge+.003,1.887,.037,[.235,.159,.104]);
  for(let j=0;j<3;j++){
    const a=.136+j*.4,shade=.33+j*.113;
    for(let i=0;i<5;i++){
      const b=-.938+i*.376;
      Q.quad(p(b,a),p(b,a+.394),p(b+.37,a+.394),p(b+.37,a),
        up,uv,[shade,shade*.889,shade*.772]);
    }
  }
  Q.quad(p(-.946,1.33),p(-.946,1.38),p(.946,1.38),p(.946,1.33),
    up,uv,[.318,.231,.145]);
}

// Left-hand number at 48 is hidden in the May 2017 views.
const visible=new Map([[49,['27','25']],[48,[null,'21']],[42,['23','21']]]);
const strokes={
  1:[[.12,.76,.48,1,.48,0],[.1,0,.86,0]],
  2:[[0,.72,.16,.95,.46,1,.79,.95,.95,.77,.87,.54,0,0,1,0]],
  3:[[0,.9,.33,1,.75,.95,.92,.78,.8,.58,.4,.51,.8,.45,.98,.25,.84,.06,.38,0,0,.1]],
  5:[[.94,1,.14,1,.05,.54,.56,.62,.9,.49,.98,.29,.88,.11,.55,0,.16,.04,0,.18]],
  6:[[.8,1,.4,.9,.1,.68,0,.32,.14,.08,.53,0,.83,.1,1,.32,.86,.53,.52,.62,0,.46]],
  7:[[0,1,1,1,.29,0]],
  9:[[.92,.51,.44,.4,.12,.47,0,.7,.14,.94,.45,1,.82,.93,.98,.7,.87,.36,.68,.1,.27,0]]
};
// Small relief numerals on the lantern band. Follow the local normal
// even where the court faces a slightly oblique garden.
export function porchNumber(buf,e,j,label){
  const {x,y,z,dx,dz,nx,nz}=e,Q=buf('white',x,z);
  const p=(u,v)=>{
    const s=(j?1.165:-1.165)+.13*u;
    return [x+s*dx+1.463*nx,y+2.637+v*.13,z+s*dz+1.463*nz];
  };
  for(const [k,d] of [...label].entries()){
    const start=.91*(k-(label.length-1)/2)-.319;
    for(const row of strokes[d])for(let j=2;j<row.length;j+=2){
      const a=start+.638*row[j-2],b=row[j-1],c=start+.638*row[j],e=row[j+1];
      const r=.068/Math.hypot(c-a,e-b),u=r*(b-e),v=r*(c-a);
      Q.quad(p(a-u,b-v),p(c-u,e-v),p(c+u,e+v),p(a+u,b+v),[nx,0,nz],uv,[.031,.024,.02]);
    }
  }
}
