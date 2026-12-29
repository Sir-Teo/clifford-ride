// Secondary canopy behind the existing palms and along the two E courts.
// Fixed attributes avoid drawing from the estate-wide placement sequence.
export function equBelts(){
  const out=[];
  function row(x,zs,scale){
    for(const z of zs){
      const i=out.length;
      out.push({x:x+.42*Math.sin(z),z,k:0,s:scale+.07*Math.cos(z),
        c:i%3?[.79,.96,.72]:[.94,1.05,.72],azimuth:i*2.4,stretch:.94+.08*Math.cos(i)});
    }
  }
  row(134.3,[160,167,174,181,189,195,201,211,218,232,240,249,265,283],1.01);
  row(322.9,[304,312,321],.83);
  row(331.08,[307,316,324],.81);
  row(404.18,[139,147,155,164,170,184,191,199,207,214],.94);
  // The road-facing ends of W2 to W5. Keep the two tall trees in
  // the deeper setback at W3, outside the parallel parking pockets.
  row(145.64,[159.2,166.1],.51);
  row(146.31,[183.6,208.9],.78);
  row(145.6,[233.6,242.2],.52);
  row(145.81,[266.5,274.1,282,289.4],.61);
  return out;
}
