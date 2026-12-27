// Tufts in low public planters use the same eight cutouts as the balcony
// pots. The two sections of each shoot rise and then fan out, exposing
// leaves to both street-level and overhead views.
export function planterSprays(W,a,b,soil,width,height){
  const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),c=dx/L,s=dz/L;
  const out=W.buf('dquFoliage',...a);
  let seed=Math.round(a[0]*7919+a[1]*269);
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const count=Math.ceil(L/(W.compact?.46:.27)),rows=W.compact?2:width>1?3:2;
  const sprays=W.compact?3:5;
  const flower=rand()<.5?0:2;
  for(let i=0;i<count;i++)for(let j=0;j<rows;j++){
    const u=.17+(L-.34)*(i+.26+rand()*.48)/count;
    const v=(j/(rows-1)-.5)*width*.64+(rand()-.5)*.055;
    const x=a[0]+c*u-s*v,z=a[1]+s*u+c*v;
    const h=height*(.84+.24*rand()+.11*Math.sin(2.2*u)+.06*Math.cos(4*u));
    const phase=rand()*6.28,bloom=rand()<.125;
    for(let n=0;n<sprays;n++){
      const angle=phase+n*2.4,r=Math.cos(angle),t=Math.sin(angle);
      const reach=width*(.086+rand()*.113),rise=h*(.74+.34*rand());
      const half=.088+rand()*.063;
      const tile=bloom&&n<2?flower:4+Math.floor(rand()*4);
      const tint=.94+.35*rand();
      const point=(sign,d,y)=>[x+r*d-t*half*sign,soil+y,z+t*d+r*half*sign];
      const coord=(sign,k)=>[(tile%4+.5+sign*.485)/4,1-((tile>>2)+.99-.49*k)/2];
      const shape=[[0,-.017],[.23*reach,.66*rise],[reach,rise]];
      for(let k=0;k<2;k++){
        const [d,y]=shape[k],[D,Y]=shape[k+1],len=Math.hypot(D-d,Y-y);
        const normal=[-r*(Y-y)/len,(D-d)/len,-t*(Y-y)/len],lit=tint*(k?.99:.69);
        out.quad(point(-1,d,y),point(1,d,y),point(1,D,Y),point(-1,D,Y),normal,
          [coord(-1,k),coord(1,k),coord(1,k+1),coord(-1,k+1)],[lit,lit,lit*.97]);
      }
    }
  }
}
