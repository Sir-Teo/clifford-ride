// The rounded north-west corner of the school wall, seen from the turning
// lane at 学院路 in December 2022. Plain plan data, shared by the deck, the
// wall and the pavement below. See docs/street-view-hongfu.md.
export const cornerLine=[[251.3,-550],[252.9,-555.5],[255,-561],[257.4,-566.5],[260,-571.4],
  [262.8,-575.6],[265.2,-578.6],[267.35,-580.15]];
export const cornerEnd=267.35,cornerSouth=-550;
// Face of the wall on a given latitude.
export function cornerX(z){
  for(let i=1;i<cornerLine.length;i++){
    const [a,b]=cornerLine[i-1],[c,d]=cornerLine[i];
    if(z>=d)return a+(c-a)*Math.max(0,(b-z)/(b-d));
  }
  return cornerEnd;
}
export const offDeck=(x,z)=>z<cornerSouth&&x<cornerX(z);

// Slab edge and paved top between the curve and the straight deck.
export function cornerDeck({buf,ground},deck,ceiling,white,stone){
  const edge=buf('white',260,-566),top=buf('pave',262,-566),low=buf('plain',260,-566);
  for(let i=1;i<cornerLine.length;i++){
    const [a,b]=cornerLine[i-1],[c,d]=cornerLine[i],L=Math.hypot(c-a,d-b),n=[(d-b)/L,0,-(c-a)/L];
    const face=(B,y,Y,tint)=>B.quad([c,y,d],[a,y,b],[a,Y,b],[c,Y,d],n,[[L,0],[0,0],[0,Y-y],[L,Y-y]],tint);
    face(edge,ceiling,deck-.035,white);
    face(low,Math.min(ground(a,b),ground(c,d))-.3,ceiling,white);
    const q=[[a,deck-.035,b],[cornerEnd,deck-.035,b],[cornerEnd,deck-.035,d],[c,deck-.035,d]];
    top.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.45,z*.45]),stone);
  }
}

// Small tiles up to the coping, with the thin posts and rails on top.
export function cornerWall({buf,box,ground,walls,lin},lip,top,face,coping,steel){
  for(let i=1;i<cornerLine.length;i++){
    const [a,b]=cornerLine[i-1],[c,d]=cornerLine[i],L=Math.hypot(c-a,d-b),ux=(c-a)/L,uz=(d-b)/L,nx=uz,nz=-ux;
    walls.push([a,b,c,d]);
    const yaw=Math.atan2(-uz,ux),mx=(a+c)/2,mz=(b+d)/2,low=Math.min(ground(a,b),ground(c,d))-.24;
    const o=.2,p=(t,y)=>[a+ux*t+nx*o,y,b+uz*t+nz*o],s=i*6.3;
    buf('schoolTile',mx,mz).quad(p(L,low),p(0,low),p(0,top),p(L,top),[nx,0,nz],
      [[(s+L)*2,(low-lip)*2],[s*2,(low-lip)*2],[s*2,(top-lip)*2],[(s+L)*2,(top-lip)*2]],lin(face),0,[.8,.8,1,1]);
    buf('plain',mx,mz).quad([a,lip,b],[c,lip,d],[c,top,d],[a,top,b],[-nx,0,-nz],[[0,0],[1,0],[1,1],[0,1]],lin(face));
    box('white',mx,top,mz,L+.12,.07,.46,coping,yaw);
    for(const h of [.135,.275,.407])box('metal',mx,top+h,mz,L,.024,.038,steel,yaw);
    const n=Math.round(L/2.7);
    for(let k=0;k<n;k++)box('metal',a+ux*L*k/n,top,b+uz*L*k/n,.042,.74,.047,steel,yaw);
  }
}
