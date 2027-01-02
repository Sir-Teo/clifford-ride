// The north-west corner of the school deck in December 2022, set out from
// columns, door and wall ends that stops 0820370606P, 0820546096P and
// 0820430466P share: the front over the open undercroft stands back from the
// older frontage, then a tiled wall rounds the corner. The circles put it
// about nine metres back. Seven leave room for the surveyed running track.
// Plain plan data, shared by the deck, the wall and the pavement below.
// See docs/street-view-hongfu.md.
export const cornerLine=[[251.3,-526.2],[258.3,-528.6],[258.5,-541],[259.9,-554.2],[260.8,-554.6],[261.9,-558.5],[262.5,-565.6],[264.7,-569.3],
  [267.4,-573.2],[269.2,-577.2],[269.25,-580.15]];
export const cornerEnd=269.25,cornerSouth=-526.2;
// The first segments carry the parapet of the undercroft, no wall.
export const openFront=3;
// Face of the wall on a given latitude.
export function cornerX(z){
  for(let i=1;i<cornerLine.length;i++){
    const [a,b]=cornerLine[i-1],[c,d]=cornerLine[i];
    if(z>=d)return a+(c-a)*Math.max(0,(b-z)/(b-d));
  }
  return cornerEnd;
}
export const offDeck=(x,z)=>z<cornerSouth&&x<cornerX(z);

// Clear distance from the parapet, for walkers and the camera.
export const cornerGap=(x,z)=>Math.min(...cornerLine.slice(1).map(([c,d],i)=>{
  const [a,b]=cornerLine[i],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));
  return Math.hypot(x-a-u*t,z-b-v*t);
}));

// Slab edge and paved top between the curve and the straight deck.
export function cornerDeck({buf,ground},deck,ceiling,white,stone){
  const edge=buf('white',260,-566),top=buf('pave',262,-566),low=buf('plain',260,-566);
  for(let i=1;i<cornerLine.length;i++){
    const [a,b]=cornerLine[i-1],[c,d]=cornerLine[i],L=Math.hypot(c-a,d-b),n=[(d-b)/L,0,-(c-a)/L];
    const face=(B,y,Y,tint)=>B.quad([c,y,d],[a,y,b],[a,Y,b],[c,Y,d],n,[[L,0],[0,0],[0,Y-y],[L,Y-y]],tint);
    face(edge,ceiling,deck-.035,white);
    if(i>openFront)face(low,Math.min(ground(a,b),ground(c,d))-.3,ceiling,white);
    const q=[[a,deck-.035,b],[cornerEnd,deck-.035,b],[cornerEnd,deck-.035,d],[c,deck-.035,d]];
    if(i<=openFront)buf('plain',262,b).quad([a,ceiling,b],[c,ceiling,d],[cornerEnd,ceiling,d],[cornerEnd,ceiling,b],[0,-1,0],[[0,0],[1,0],[1,1],[0,1]],stone,undefined,[.8,.8,.35,.35]);
    top.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.45,z*.45]),stone);
  }
}

// Small tiles up to the coping, with the thin posts and rails on top.
export function cornerWall({buf,box,ground,walls,lin},lip,top,face,coping,steel){
  for(let i=openFront+1;i<cornerLine.length;i++){
    const [a,b]=cornerLine[i-1],[c,d]=cornerLine[i],L=Math.hypot(c-a,d-b),ux=(c-a)/L,uz=(d-b)/L,nx=uz,nz=-ux;
    walls.push([a,b,c,d]);
    const yaw=Math.atan2(-uz,ux),mx=(a+c)/2,mz=(b+d)/2,end=i===cornerLine.length-1,foot=Math.min(ground(a,b),ground(c,d))-.24,low=end?lip:foot;
    const o=.2,p=(t,y)=>[a+ux*t+nx*o,y,b+uz*t+nz*o],s=i*6.3;
    buf('schoolTile',mx,mz).quad(p(L,low),p(0,low),p(0,top),p(L,top),[nx,0,nz],
      [[(s+L)*2,(low-lip)*2],[s*2,(low-lip)*2],[s*2,(top-lip)*2],[(s+L)*2,(top-lip)*2]],lin(face),0,[.8,.8,1,1]);
    buf('plain',mx,mz).quad([a,lip,b],[c,lip,d],[c,top,d],[a,top,b],[-nx,0,-nz],[[0,0],[1,0],[1,1],[0,1]],lin(face));
    // The last stretch is the end of the screen over 鸿福路. It overhangs a
    // shaded bay with dark openings.
    if(end){
      const B=buf('plain',mx,mz),q=(t,y,o)=>[a+ux*t-nx*o,y,b+uz*t-nz*o],face=(l,r,y,Y,o,c)=>B.quad(q(r,y,o),q(l,y,o),q(l,Y,o),q(r,Y,o),[nx,0,nz],[[0,0],[1,0],[1,1],[0,1]],lin(c));
      face(0,L,foot,lip,1.1,'#8d897e');face(.3,1.3,lip-1,lip-.1,1.06,'#2b2e2d');face(1.7,2.7,lip-1,lip-.1,1.06,'#2b2e2d');
      B.quad(q(0,foot,-.2),q(0,foot,1.1),q(0,lip,1.1),q(0,lip,-.2),[ux,0,uz],[[0,0],[1,0],[1,1],[0,1]],lin('#a8a397'));
      B.quad(q(0,lip,-.2),q(0,lip,1.1),q(L,lip,1.1),q(L,lip,-.2),[0,-1,0],[[0,0],[1,0],[1,1],[0,1]],lin('#77746b'));
    }
    box('white',mx,top,mz,L+.12,.07,.46,coping,yaw);
    for(const h of [.2,.46,.74,1])box('metal',mx,top+h,mz,L,.024,.038,steel,yaw);
    const n=Math.max(1,Math.round(L/2.7));
    for(let k=0;k<n;k++)box('metal',a+ux*L*k/n,top,b+uz*L*k/n,.05,1.3,.055,steel,yaw);
  }
}
