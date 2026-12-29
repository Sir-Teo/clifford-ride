// West side of 祈福大道 from the gate apron to the 七街 palm row.
// Coordinates are local metres. See docs/avenue-eight.md for the fit.
const start=-517,end=-342.25,grade=.124;
const edge=z=>-153.8+(z+243.4)*1.2/332.3-3.8;
export const eightCut=(x,z)=>x< -156&&z>=start&&z<end;
export function eightLift(x,z){
  if(z<start||z>=end||x< -168.55||x>edge(z))return 0;
  if(x<=-166.9)return .089;
  return x>=-166.06?grade+.082*Math.max(0,1-(z-start)/6):0;
}

// Retain car indices and paint order. The ten parallel placeholders
// occupied the reversing aisle. Leave a gap opposite the garden entrance.
const moves=new Map([
  [-4424,-442.1],[-4362,-427.6],[-4238,-418.9],[-4176,-416],[-4052,-407.3],
  [-3990,-398.6],[-3928,-389.9],[-3804,-381.2],[-3494,-360.9],[-3432,-346.4]
]);
export function eightVerge(items){
  for(const t of items){
    const {x,z,k}=t;
    if(x< -170||x> -145||z<start||z>=end)continue;
    if(k===4){
      if(x>=-157.2&&x<=-156.9&&t.s===0){
        const bay=moves.get(Math.round(z*10));
        if(bay!=null){t.x=-163.2;t.z=bay}
      }
      if(t.x!==-163.2)continue;
      t.s=-1.19;
      if(t.z===-450.8){t.silverCover=true;t.parkModel=0}
      const tint=t.z===-430.5?[.59,.02,.013]:t.z===-433.4?[.019,.022,.024]:null;
      if(tint){t.c=tint;t.parkModel=t.z===-430.5?2:0;t.samplePaint=1}
    }else if(k===3){
      if(x< -156)t.x=-166.31;
      else if(x> -151&&x< -149)t.x=-144.94;
    }else if(k===2&&x>=-166&&x< -159)t.x=-169.2;
    else if(k<=1&&x< -159&&x> -169){
      if(x>=-165.9)t.x=-166.5;
      else if(x< -166.8)t.x=-169.29;
    }
  }
}

export function eightParking({buf,ground,lin,solid,box}){
  const up=[0,1,0],white=lin('#dfddca'),grey=[.805,.791,.765];
  const point=(x,z,h=grade)=>[x,ground(x,z)+h+.082*Math.max(0,1-(z-start)/6),z];
  const strip=(k,a,b,c,d,col)=>{
    buf(k,a[0],a[2]).quad(a,b,c,d,up,[a,b,c,d].map(p=>[p[0]*.23,p[2]*.23]),col);
  };
  // Follow the changing width of the west shoulder and leave the
  // 1.65 m through path behind the trunks. No new textures.
  for(let z=start,Z;z<end;z=Z){
    // Short slabs follow the crest just south of the gate.
    Z=Math.min(z+(z>=-502&&z< -496?.5:1.5),end);
    const p=(u,v)=>point(-166.06+(edge(v)+166.10)*u,v);
    for(let j=0;j<4;j++)strip('lane',p(j/4,z),p(j/4,Z),p((j+1)/4,Z),p((j+1)/4,z),grey);
    const walk=(x,v)=>[x,ground(x,v)+.089,v];
    strip('pave',walk(-168.55,z),walk(-168.55,Z),walk(-166.9,Z),walk(-166.9,z),[.56,.543,.502]);
    const lip=(v,h)=>point(-166.06,v,h);
    buf('plain',-166,z).quad(lip(z,-.03),lip(z,.214),lip(Z,.214),lip(Z,-.03),
      [1,0,0],[[0,0],[0,1],[1,1],[1,0]],[.58,.57,.53]);
    strip('plain',point(-166.19,z,.214),point(-166.19,Z,.214),lip(Z,.214),lip(z,.214),[.63,.62,.58]);
  }
  // Diagonal white dividers terminate before the asphalt.
  for(let i=0;i<=56;i++){
    const z=-344.95-2.9*i;
    if(z< -468&&z> -457)continue;
    const m=(u,v)=>point(-163.2+u,z+u/Math.tan(-1.19)+v,grade+.009);
    for(let j=-2;j<2;j++){
      const a=j*1.17,b=a+1.17;
      strip('paint',m(a,-.047),m(a,.047),m(b,.047),m(b,-.047),white);
    }
  }
  const lid=(a,b)=>point(-160.24+a,-390.9+b,grade+.012);
  buf('laneIron',-160,-391).quad(lid(-.4,-.4),lid(-.4,.4),lid(.4,.4),lid(.4,-.4),
    up,[[0,0],[0,1],[1,1],[1,0]],[.82,.82,.81]);
  const x=-166.54,z=-392.55,y=ground(x,z);
  for(const side of [-1,1])box('plain',x,y-.07,z+side*.69,.37,.51,.17,'#969185');
  box('plain',x,y+.43,z,.455,.09,1.97,'#dbd9cd');
  solid(x,z,.455,1.97);
}
