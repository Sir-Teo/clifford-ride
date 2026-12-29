// Graduation film, BV1w4411K7jb at 01:04.75–01:05.42. Two shallow
// rows suggest the auditorium beyond the concert apron. The dimensions
// and seat count are a fit to the available space, not a capacity plan.
const pitch=.589,half=(pitch-.068)/2;
const unit=[[0,0],[1,0],[1,1],[0,1]];
// Section from the underside of the seat round the nose, up the back
// cushion and down the wooden shell. The third value raises the centre
// of the crest alone, keeping the seat straight between the armrests.
const profile=[
  [.334,.032,0],[.428,.012,0],[.465,.048,0],[.433,.33,0],
  [.899,.431,.04],[.921,.516,.041],[.879,.563,.041],[.28,.425,0]
];

export function concertSeats({buf,box,plane,lin,V}){
  const b=buf('plain');
  const fabric=lin('#2456b0'),edge=lin('#183b78'),shadow=lin('#141223');
  const timber=lin('#8d4730'),varnish=lin('#b66539');
  // The hidden underside is below the camera even on the lowest step.
  const tones=[edge,fabric,fabric,fabric,fabric,edge,timber];
  const normals=tones.map((_,i)=>{
    const [y,z]=profile[i],[h,d]=profile[i+1];
    return V(0,d-z,y-h).normalize().toArray();
  });
  function chair(x,y,z){
    function point(i,s,n,c,t=1){
      const [h,d,rise]=profile[i];
      return b.v(x+half*s,y+h+(s?0:rise),z+d,...n,0,0,c[0]*t,c[1]*t,c[2]*t);
    }
    for(const s of [-1,1]){
      const ids=profile.map((_,i)=>point(i,s,[s,0,0],edge,i>=4&&i<7?1:.48));
      // The crease between the cushions sees the entire outline.
      for(const i of [4,5,6,7,0,1])b.tri(ids[3],ids[i],ids[(i+1)%8]);
    }
    for(let i=0;i<tones.length;i++){
      const j=i+1,n=normals[i],c=tones[i];
      const at=(k,s)=>point(k,s,n,c,(s ? .8 : 1)*(k===3||k===7 ? .52 : 1));
      const a=at(i,-1),d=at(j,1);
      const m=profile[i][2]?at(i,0):at(i,1),p=profile[j][2]?at(j,0):at(j,-1);
      b.tri(a,m,p,m,d,p);
      if(profile[i][2])b.tri(m,at(i,1),d);
      if(profile[j][2])b.tri(a,p,at(j,-1));
    }
  }
  // A shared wood arm on a tapered standard.
  function arm(x,y,z){
    const p=(u,h,d)=>[x+.035*u,y+h,z+d];
    function slab(a,h,d,r,c){
      b.quad(p(-1,a,d),p(1,a,d),p(1,h,r),p(-1,h,r),[0,0,-1],unit,c);
    }
    b.quad(p(-1,.624,.06),p(1,.624,.06),p(1,.624,.421),p(-1,.624,.421),[0,1,0],unit,varnish);
    slab(.58,.624,.06,.06,timber);
    slab(0,.58,.258,.06,shadow);
    for(const s of [-1,1]){
      b.quad(p(s,.58,.06),p(s,.58,.421),p(s,.624,.421),p(s,.624,.06),[s,0,0],unit,timber);
      b.quad(p(s,0,.258),p(s,0,.348),p(s,.58,.421),p(s,.58,.06),[s,0,0],unit,edge,undefined,[.12,.12,.8,.8]);
    }
    b.quad(p(-1,0,.348),p(1,0,.348),p(1,.58,.421),p(-1,.58,.421),[0,0,1],unit,shadow);
  }
  for(const side of [-1,1]){
    const mid=side*3.7195;
    box('plain',mid,-.58,10.795,5.371,.178,.584,'#302538');
    plane('plain',mid,-.571,10.212,5.371,.542,'#170f1e');
    for(const row of [0,1]){
      const y=-.58+row*.178,z=9.91+row*.59;
      for(let i=0;i<=9;i++){
        const x=mid+(i-4.5)*pitch;
        arm(x,y,z);
        if(i<9)chair(x+pitch/2,y,z);
      }
    }
  }
}
