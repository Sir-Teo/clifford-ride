// Details of the short, angled west forecourt. The gate-side opening
// faces the garden walk, the other stair faces a dark diamond grille.
import {bayFront} from './horizon-bays.js';
import {wingElevation} from './horizon-seven.js';

export function firstDetails(W){
  const row=W.D.buildings[1148];
  if(row?.[1]!==17||row[3]!=='1座')return;
  const p=W.pts(row[4]);
  if(!bayFront(row[3],p,9))return;
  const {pt,L,a,b}=wingElevation(W,p,9,27.0839143),mid=L*.5,angle=Math.atan2(-b,a);
  const {V,box,cyl,ground,beam,walls}=W;
  const at=(u,y,d)=>pt(mid+u,y,d);
  const ink='#3d3631';
  const bar=(A,B,t,c=ink)=>beam('metal',V(...at(...A)),V(...at(...B)),t,t,c);
  // The door grilles above the main steps have rings crossing the
  // eight spokes of horizon-west's transoms. Leave the side panel angular.
  const ring=W.buf('metal',...p[9]);
  for(const s of [-1,1]){
    const start=ring.nv;
    for(let i=0;i<20;i++){
      const t=i*Math.PI/10,j=start+2*i;
      for(const r of [.502,.539])
        ring.v(...at(1.883*s+r*Math.cos(t),.327+3.386+r*Math.sin(t),.147),
          -b,0,a,0,0,.038,.031,.022);
      if(i)ring.tri(j-2,j-1,j+1,j-2,j+1,j);
    }
    ring.tri(start+38,start+39,start+1,start+38,start+1,start);
  }
  // Closed lattice above the south landing with a nested tilted square.
  const pin=(x,y)=>[8.685+x,2.106+y,-2.383];
  for(const s of [-1,1]){
    bar(pin(s*.69,-.837),pin(-s*.69,.837),.041);
    bar(pin(-.617,0),pin(0,s*.669),.033);
    bar(pin(.617,0),pin(0,s*.669),.033);
    bar(pin(.616*s,0),pin(.718*s,0),.047);
  }
  // Low dark rails run along both grass beds, clear of the steps.
  for(const sign of [-1,1]){
    const rail=(x,h)=>[sign*(5.408+x),.309+h,.043];
    for(const h of [.113,1.029])bar(rail(-1.399,h),rail(1.399,h),.051);
    for(const u of [-1.299,0,1.299])bar(rail(u,0),rail(u,1.039),.041);
    for(const i of [-.653,.653])for(const s of [-1,1]){
      const arc=k=>rail(i+(k-4)*.161,.571+s*.364*Math.sin(k*Math.PI/4));
      // Points 3, 4 and 5 lie on the same diagonal through the crossing.
      for(let k=0;k<8;){
        const next=k===3?5:k+1;
        bar(arc(k),arc(next),.018);
        k=next;
      }
    }
  }
  // Small boxed bed beside the scooters inside the north arcade.
  const put=(m,y,w,h,d,c)=>box(m,...at(-10.219,y,-1.549),w,h,d,c,angle);
  put('plain',.293,.557,.237,1.158,'#8e6349');
  put('plain',.497,.595,.061,1.196,'#b08f6e');
  put('hedge',.541,.526,.79,1.072,[1.08,1.276,.764]);
  put('hedge',1.261,.393,.27,.623,[1.223,1.51,.798]);
  // Pendant lanterns hang from arms over the garden side of the walk.
  for(const [u,d,sign]of [[-5.117,3.114,-1],[5.13,4.302,1]]){
    const [x,,z]=at(u,0,d),y=ground(x,z),black='#353433';
    const v=y-27.0839143;
    cyl('metal',x,y-.12,z,.041,2.911,black,8);
    cyl('metal',x,y-.077,z,.098,.338,black,8,.069);
    cyl('metal',x,y+2.779,z,.061,.168,black,8,.014);
    const U=u+sign*.539;
    bar([u,v+2.607,d],[U,v+2.607,d],.044,black);
    bar([u,v+2.391,d],[u+.293*sign,v+2.607,d],.027,black);
    const [X,,Z]=at(U,0,d);
    cyl('metal',X,y+2.437,Z,.025,.183,black,8);
    cyl('metal',X,y+2.303,Z,.241,.157,black,9,.057);
    cyl('shoreLens',X,y+2.034,Z,.116,.28,'#efe0b7',9,.166);
    cyl('metal',X,y+1.98,Z,.051,.063,black,8,.096);
    walls.push([x-.054,z,x+.054,z]);
  }
}
