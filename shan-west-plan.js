// Three garden paths leading west from the Spring Garden spines. These
// names come from the hanging ovals, not the roof indices in shan-site.
export const westWalks={
  w1:{flare:2.46,offset:3.12,edge:'#787f80',tint:'#bf9987',number:'二',street:'2ND STREET',side:1,bins:['blue','ink'],walls:[3,8]},
  w6:{edge:'#747a7a',flare:2.46,number:'八',street:'8TH STREET',side:1,bins:['blue','ink'],walls:[29,35]},
  w8:{span:1.723,flare:.82,number:'九',street:'9TH STREET',side:1,bins:['blue','ink','ink','blue'],walls:[39,43]}
};

// Grey margin arcs away from each side of the brick path at the kerb.
export function westWidth(w,x,z=w.z){
  if(w.up==='w1'){
    // The brick edge curves in just behind the bins. The grass blocks on
    // the opposite side continue to the small row of scooters.
    const d=w.kerb(w.z)-x,end=z<w.z?18.55:12.45;
    return w.width/2+westWalks.w1.flare*Math.max(0,Math.min(1,(end-d)/4.6));
  }
  const d=Math.max(0,1-(w.kerb(w.z)-x)/9.5);
  return w.width/2+westWalks[w.up].flare*d*d;
}
