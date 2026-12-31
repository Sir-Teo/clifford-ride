// First to Sixteenth Street. The upper room is behind the arch and
// solid parapet. Keep the collision polygon and both roof colours intact.
import {wallSeed} from './architecture.js';
import {terraceGarden} from './bqu-gardens.js';

export function compactTerrace({s,door,west,east},t,B,R,ground,lin,cover){
  const {p,lo,top}=t,side=s.side,cap=lo+7.25,eave=top-1.45;
  const wall=lin('#f8f9f8'),deck=lin('#d1cabc');
  const base=Math.min(lo,s.foundation,...p.map(q=>ground(...q)))-.18;
  const pos=(i,v,y)=>{
    const [x,z]=p[i],[X,Z]=p[3-i];
    return [x+(X-x)*v/11.4,y,z+(Z-z)*v/11.4];
  };
  const left=(v,y)=>pos(0,v,y),right=(v,y)=>pos(1,v,y);
  const back=9.23,ridge=4.67,lip=11.4;
  for(const [v,d] of [[0,-side],[back,side]]){
    const run=Math.abs(ridge-v),length=Math.hypot(run,1.45);
    const tile=lin(cover[t.terrace[+(d>0)]]||cover['.']),w=s.width/2.5;
    R.quad(left(v,eave),right(v,eave),right(ridge,top),left(ridge,top),
      [0,run/length,d*1.45/length],[[0,0],[w,0],[w,length/2.5],[0,length/2.5]],
      tile,undefined,[.74,.74,1,1]);
  }
  // A level, capped deck approximates the coping and the recessed floor
  // together. Both corners also close the gable, so the reduced model
  // still fits in the original shell budget, including stepped party walls.
  const k=R.nv;
  R.quad(left(lip,cap),right(lip,cap),right(back,cap),left(back,cap),
    [0,1,0],Array(4).fill([.15,.15]),deck,undefined,[.99,.99,.72,.72]);
  for(const [i,next] of [[0,west],[1,east]]){
    if(next!=null&&next>=s.base)continue;
    const add=(v,y)=>R.v(...pos(i,v,y),i?1:-1,0,0,.15,.15,...wall);
    const a=add(0,base),b=add(lip,base),c=k+i,d=k+3-i,
      e=add(back,eave),f=add(ridge,top),g=add(0,eave);
    R.tri(a,b,c, a,c,d, a,d,e, a,e,g, g,e,f);
  }
  const n=[-s.slope*side,0,side],id=wallSeed(s.seed,2);
  function window(a,b,y,Y,u,U,v,V,shade){
    B.quad(a(y),b(y),b(Y),a(Y),n,[[u,v],[U,v],[U,V],[u,V]],wall,id,shade);
  }
  // Mirror the door column with the matching entrance. The larger
  // detached villas on Eighth have two arches above a single garden.
  const a=y=>left(lip,y),b=y=>right(lip,y);
  const twin=s.width>=7,flip=door>0;
  window(a,b,base,twin?lo+3.02:cap,flip?0:.5,flip?.5:0,.002,twin?.186:.374,
    [.66,.66,.99,.99]);
  if(twin){
    const m=y=>[s.x,y,s.z+lip*s.side];
    // The mirrored arch uses the same middle UVs, normals and room id.
    for(const end of [a,b])window(end,m,lo+3.02,cap,0,.25,.189,.374,[.84,.84,1,1]);
    const k=B.nv-4;
    // Move the outer top into the first free slot, retaining packed tint.
    for(const v of [B.P,B.N,B.U,B.C])if(v){
      const w=v===B.P?3:v===B.U?2:4;
      v.copyWithin(w*(k+1),w*(k+3),w*(k+4));
    }
    B.I.set([k,k-3,k-2,k,k-2,k+1],B.ni-6);
    B.nv-=2;
  }
  window(y=>left(back,y),y=>right(back,y),cap,eave,
    flip?.75:.25,flip?.25:.75,.413,.56,[.73,.73,.94,.94]);
  // A single tiled hood spans adjacent mirrored doors on level pairs.
  if(terraceGarden(s)&&(twin||flip&&s.index%3!==0)){
    const d=(s.width/2-Math.abs(door))-.01;
    const pair=!twin&&east!=null&&Math.abs(east-s.base)<.12&&s.j%2===0&&s.j+1<s.count;
    const end=door+d+(pair?2*(s.width/2-door):0);
    const q=(x,v,h)=>[s.x+x,lo+h,s.z+x*s.slope+side*v];
    R.quad(q(door-d,11.36,2.983),q(end,11.36,2.983),
      q(end,11.97,2.74),q(door-d,11.97,2.74),[0,.929,side*.37],
      [[0,.62],[pair?2:1,.62],[pair?2:1,0],[0,0]],lin('#bb7562'));
  }
}
