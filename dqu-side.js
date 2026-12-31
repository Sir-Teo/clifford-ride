import {nurseryVents} from './dqu-nursery-ends.js';
import {funingVents} from './dqu-funing.js';

// Exposed service gables. The joint lines, pipe offsets, dark vents and paired
// condenser ledges follow the Sixteenth Street view in docs/dqu-site.md.
export function dquSide(edge,{bi,lo,base,buf,fits,rng,lin},floors=4,funing=false,park=false,nursery=null){
  if(edge.kind!=='side')return;
  const {x,z,dx,dz,length:L}=edge,n=[-dz,0,dx],up=[0,1,0],down=[0,-1,0];
  const point=(u,y,d=0)=>[x+dx*u-dz*d,y,z+dz*u+dx*d];
  const r=rng(bi*197+(dz>0?13:47)),roof=base+3.1*floors,cap=roof+.73;
  const at=m=>buf(m,x+dx*L/2,z+dz*L/2);
  const plaster=at('plain'),metal=at('metal'),glass=at('foyer'),white=at('white');
  const wall=lin(r()<.5?'#eeeae1':'#e9e8e0'),slab=lin('#b8b6a8'),dirty=lin('#7b796d');
  const steel=lin('#656663'),light=lin('#c2c3bc'),dark=lin('#46483f');
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  const face=(B,a,b,y,Y,d,c,tex=uv)=>
    B.quad(point(a,y,d),point(b,y,d),point(b,Y,d),point(a,Y,d),n,tex,c);
  // Keep plaster UVs continuous through tapered patches of staining.
  function wash(a,b,y,A,B,Y,d,lower,upper,right=lower){
    const coords=[[a,y],[b,y],[B,Y],[A,Y]];
    const tex=coords.map(([s,h])=>[s*.37,(h-base)*.37]);
    if(!plaster.v){
      plaster.quad(...coords.map(([s,h])=>point(s,h,d)),n,tex,upper);
      return;
    }
    const ids=coords.map(([s,h],i)=>plaster.v(...point(s,h,d),...n,...tex[i],...(i===0?lower:i===1?right:upper)));
    plaster.tri(ids[0],ids[1],ids[2],ids[0],ids[2],ids[3]);
  }
  const damp=lin('#b5925c'),stone=lin('#aaa995');
  const skirt=base+.56;
  let left=stone;
  for(let i=0;i<12;i++){
    const a=L*i/12,b=L*(i+1)/12;
    const right=r()<.28?damp:stone;
    wash(a,b,lo,a,b,skirt,0,left,wall,right);
    left=right;
  }
  wash(0,L,skirt,0,L,cap,0,wall,wall);
  plaster.quad(point(L,roof,-.18),point(0,roof,-.18),point(0,cap,-.18),point(L,cap,-.18),
    n.map(v=>-v),uv,slab);
  // Meet the front and rear parapets below their projecting cap course.
  plaster.quad(point(0,cap),point(L,cap),point(L,cap-.009,-.18),point(0,cap-.009,-.18),
    up,uv,slab);
  face(plaster,0,L,cap-.065,cap,.018,slab);
  for(let f=0;f<floors;f++){
    const y=base+.94+3.1*f;
    face(plaster,0,L,y,y+.022,.016,dirty);
  }

  // Model the exposed sides and underside of each blade as well as its lip.
  function shelf(s,y,w,h,d){
    const a=s-w/2,b=s+w/2;
    face(plaster,a,b,y-h,y,d,slab);
    plaster.quad(point(a,y,d),point(b,y,d),point(b,y),point(a,y),up,uv,slab);
    plaster.quad(point(b,y-h,d),point(a,y-h,d),point(a,y-h),point(b,y-h),down,uv,dirty);
    for(const k of [-1,1]){
      const t=k<0?a:b,v=k<0?0:d,V=d-v;
      plaster.quad(point(t,y-h,v),point(t,y-h,V),point(t,y,V),point(t,y,v),
        [k*dx,0,k*dz],uv,dirty);
    }
  }
  function vent(s,y,h,w){
    face(white,s-w/2-.05,s+w/2+.05,y-.04,y+h+.05,.025,dark);
    face(glass,s-w/2,s+w/2,y,y+h,.04,[.33,.39,.42]);
    face(metal,s-.022,s+.022,y,y+h,.055,steel);
  }
  function condenser(s,y){
    const [X,Y,Z]=point(s,y+.35,.012);
    fits.push([3,X,Y,Z,Math.atan2(-dz,dx),1,1,r()<.4?[.74,.72,.63]:[.91,.9,.86]]);
  }
  // The two white ends beside the park have recessed returns but no
  // visible external condenser stacks across their broad elevations.
  if(park&&(bi===1427||bi===1431)){
    const a=bi===1427?L-.38:.38;
    face(plaster,a-.122,a+.114,lo,roof,.026,slab);
    face(metal,a-.031,a+.031,lo,roof,.042,light);
    for(const h of [1.3,4.2,7.4])face(metal,a-.067,a+.069,base+h,base+h+.043,.053,steel);
    return;
  }
  if(funing)return funingVents(bi,L,base,{face,shelf,wash,condenser,plaster,metal,glass,point,n,lo});
  const end=nursery&&nurseryVents(nursery,L,base,{face,shelf,wash,condenser,metal,glass,lo,point,n,plaster});
  const A=L*.443,B=L*.587;
  if(!end)for(let f=0;f<floors;f++){
    const y=base+f*3.1;
    // Rain marks fan out under the ledge before fading into the plaster.
    const foot=Math.max(lo+.13,y-1.08-r()*.5);
    wash(A-.43,A+.37,foot,A-.55,A+.55,y+.93,.004,wall,lin('#a8a89d'));
    wash(B-.28,B+.3,foot+.35,B-.6,B+.6,y+1.64,.005,wall,lin('#86877a'));
    wash(B+.39,B+.42,foot+.82,B+.31,B+.55,y+1.64,.009,wall,dirty);
    vent(A,y+.96,1.65,.88);
    shelf(A,y+1.91,1.12,.105,.525);
    shelf(A,y+2.76,1.12,.09,.525);
    shelf(B,y+1.72,1.2,.095,.55);
    if(r()<.8)condenser(A,y+1.91);
    if(r()<.42)condenser(B,y+1.72);
    for(const k of [-1,1]){
      const s=B+k*.37;
      // Galvanised diagonal supports under the outer blade.
      metal.quad(point(s-.024,y+1.33,.01),point(s+.024,y+1.33,.01),
        point(s+.024,y+1.64,.49),point(s-.024,y+1.64,.49),
        [.543*n[0],-.84,.543*n[2]],uv,steel);
    }
  }
  // A trimmed corner at the Tianhu bend has room for the centre shelves
  // but no projecting hood on its road-facing end.
  const tight=edge.projectDepth[0]<.6;
  if(!end&&!tight){
    vent(L*.127,base+.97,.94,1.22);
    shelf(L*.127,base+2.02,1.62,.055,.46);
  }
  if(!end&&r()<.7){
    vent(L*.855,roof-2.11,1.34,1.15);
    shelf(L*.855,roof-2.11,1.36,.12,.26);
  }

  // Hexagonal pipe with two mitred turns into the service valve.
  const s=end?.pipe??L*(tight?.734:.286),u=end?.turn??s+.32,y=base+.68;
  face(plaster,s-.135,s-.026,y,roof+.35,.007,lin('#bab9ad'));
  const pipe=(a,h,turn)=>Array.from({length:6},(_,i)=>{
    const theta=i*Math.PI/3,q=.052*Math.cos(theta);
    return point(a+q,h+q*turn,.098+.052*Math.sin(theta));
  });
  // A mirrored service wall turns the other way. Reverse the mitre
  // slope and the vertical component of the short run's normals together.
  const turn=Math.sign(u-s);
  const bends=[pipe(u,lo,0),pipe(u,y,turn),pipe(s,y,turn),pipe(s,cap-.07,0)];
  for(let j=1;j<bends.length;j++){
    const bottom=bends[j-1],top=bends[j],flat=j===2;
    for(let i=0;i<6;i++){
      const k=(i+1)%6,a=(i+.5)*Math.PI/3,m=Math.cos(a),v=Math.sin(a);
      const normal=flat?[n[0]*v,m*turn,n[2]*v]:[dx*m+n[0]*v,0,dz*m+n[2]*v];
      metal.quad(bottom[k],bottom[i],top[i],top[k],normal,uv,j===1?dark:light);
    }
  }
  const lid=bends.at(-1);
  metal.quad(lid[3],lid[2],lid[1],lid[0],up,uv,light);
  metal.quad(lid[0],lid[5],lid[4],lid[3],up,uv,light);
  for(const h of [base+.93,base+3.8,base+7,...(floors>3?[base+10.2]:[]),roof+.34]){
    face(metal,s-.078,s+.078,h,h+.05,.154,steel);
    face(metal,s-.135,s-.04,h,h+.05,.047,steel);
  }
  // Yellow sleeve and short red handle below it, as on 福宁路.
  face(metal,u-.058,u+.058,base+.204,base+.374,.154,lin('#d9a238'));
  face(metal,u+.024,u+.116,base+.139,base+.191,.148,lin('#9f3024'));
}
