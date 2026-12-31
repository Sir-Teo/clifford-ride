// Connect the tiles of Photos 2 and 3 in the same exterior scene.
// Neither photograph locates this passage. Borrow the court's ceramic
// finish, green doors, exposed conduit and grille above the door heads.
import {linkX as x,linkHalf as r,linkFront as a,linkBack as b,linkLift,linkLights} from './school-south-plan.js';

export function courtPassage(W){
  const mid=(a+b)/2,L=b-a,base=z=>W.ground(x,z)+linkLift(z);
  const floor=W.buf('dormFlags',x,mid),plain=W.buf('white',x,mid);
  const tile=W.buf('dormTile',x,mid),up=[0,1,0];
  const box=(u,v,z,w,h,d,c,m='plain')=>W.box(m,x+u,base(z)+v,z,w,h,d,c);
  const uv=(w,h)=>[[0,0],[w,0],[w,h],[0,h]];
  const p=(u,z,h=0)=>[x+u,base(z)+h,z];
  const rose=W.lin('#be99a6'),cream=W.lin('#dcd2c3'),cool=W.lin('#b5c1c8');
  // Two edge courses continue into a thinner grey margin under cover.
  // The surface falls slightly towards the lawn, as does the terrain.
  const span=(l,h,z,Z,c,m,n)=>{
    const u=t=>(t+r)/2.4,v=t=>(t-a)/2.4;
    floor.quad(p(l,z),p(l,Z),p(h,Z),p(h,z),up,
      [[u(l),v(z)],[u(l),v(Z)],[u(h),v(Z)],[u(h),v(z)]],c,undefined,[m,n,n,m]);
  };
  const grey=W.lin('#9b928b'),w=r-.3;
  for(const [z,Z,m,n] of [[-13.6,a,1,.78],[a,a+4,.78,.45],[a+4,b-4,.45,.45],[b-4,b,.45,.85]]){
    const edge=z<a?rose:grey;
    span(-r,-w,z,Z,edge,m,n);
    span(-w,w,z,Z,z<a?cool:cream,m,n);
    span(w,r,z,Z,edge,m,n);
  }
  const paint=[1.9,1.17,1.51];
  plain.quad(p(-r,a,3),p(r,a,3),p(r,b,3),p(-r,b,3),[0,-1,0],uv(1,1),paint);
  for(const s of [-1,1]){
    const u=s*r,normal=[-s,0,0];
    // Face the aisle on both sides. Reversed faces invert the lighting
    // even with the two-sided tile material.
    const A=s>0?a:b,B=s>0?b:a;
    // Extend below the paving and above the ceiling. The rectangular
    // panels also screen the unseen street from the passage camera.
    const l=base(a)-.03,H=base(b)+3.04;
    tile.quad([x+u,l,A],[x+u,l,B],[x+u,H,B],[x+u,H,A],normal,uv(L/3,1),
      W.lin('#dfdcd4'),undefined,[.53,.53,.82,.82]);
    for(const [h,d,c] of [[.01,.14,'#726957'],[.98,.056,'#839389'],[2.71,.044,'#e2dcd0']])
      plain.quad(p(u*.99,A,h),p(u*.99,B,h),p(u*.99,B,h+d),p(u*.99,A,h+d),normal,uv(1,1),W.lin(c));
    // Narrow green panels, a dark glazed transom and pale handle.
    for(let i=0;i<4;i++){
      const z=a+3.64+L*i/4;
      const sheet=(l,h,d,w,c,offset=0,shade)=>{
        const t=s*(r-d),q=z+offset-s*w/2,Q=z+offset+s*w/2;
        plain.quad(p(t,q,l),p(t,Q,l),p(t,Q,h),p(t,q,h),normal,uv(1,1),W.lin(c),undefined,shade);
      };
      // Borrow the dark red surround and bright kick plate from the
      // teaching corridor at 00:19–21 in the 2018 CA film.
      sheet(0,2.57,.024,1.33,'#693634');
      sheet(.015,2.06,.036,1.19,'#1c5d4c');
      // Narrow pane beside the lock in the opening leaf at 00:21.15.
      sheet(1.123,1.843,.043,.166,'#98b9bb',.242,[.58,.65,1.22,1.1]);
      sheet(.022,.198,.041,1.176,'#bbbec1');
      sheet(2.16,2.48,.036,1.175,'#5e7c79');
      sheet(2.16,2.48,.041,.053,'#243530');
      box(u*.952,1,z+.412,.056,.042,.177,'#c5c5bd','metal');
    }
  }
  for(const z of linkLights){
    // Ends meet the tiled walls and the top is behind the ceiling.
    const y=base(z)+2.912,c=W.lin('#dfdbd0');
    const q=(s,t,h=0)=>[x+s*r,y+h,z+t*.122];
    plain.quad(q(-1,-1),q(1,-1),q(1,1),q(-1,1),[0,-1,0],uv(1,1),c);
    for(const s of [-1,1])plain.quad(q(-s,s),q(s,s),q(s,s,.137),q(-s,s,.137),[0,0,s],uv(1,1),c);
    // Seat the diffuser in the crossbeam with four sloping edges.
    const tip=(s,d)=>[x+s*.497,y-.052,z+d*.073];
    const rim=(s,d)=>[x+s*.531,y,z+d*.094];
    plain.quad(tip(-1,-1),tip(1,-1),tip(1,1),tip(-1,1),[0,-1,0],uv(1,1),[1.99,1.94,1.87]);
    for(const s of [-1,1]){
      plain.quad(tip(-s,s),tip(s,s),rim(s,s),rim(-s,s),[0,-.374,s*.927],uv(1,1),c);
      plain.quad(tip(s,s),tip(s,-s),rim(s,-s),rim(s,s),[s*.837,-.547,0],uv(1,1),c);
    }
  }
  for(const [z,s] of [[a,-1],[b,1]]){
    for(const u of [-1,1])box(u*r,-.06,z+s*.046,.169,3.19,.275,'#ebe8da','dormTile');
    box(0,2.926,z+s*.035,2.62,.31,.294,'#dcd9cb','dormTile');
    box(0,3.19,z+s*.34,3.12,.134,.92,'#e9e8df');
  }
}
