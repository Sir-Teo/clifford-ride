// Decode before the world builder edits the survey. Keep independent
// point pairs even when adjacent roofs share a shape or survey ring.
export function unpackOutlines({shapes,refs,dx,dz,base,height,style,meta},buildings){
  let originX=0,originZ=0,next=0;
  return refs.map((ref,i)=>{
    const p=[];
    if(ref<0){
      const ring=buildings[-1-ref][4];
      for(let j=0;j<ring.length;j+=2)p.push([ring[j]/10,ring[j+1]/10]);
    }else{
      const edges=shapes[ref];
      originX+=dx[next];originZ+=dz[next++];
      let x=originX,z=originZ;
      p.push([x/100,z/100]);
      for(let j=0;j<edges.length;j+=2){
        x+=edges[j];z+=edges[j+1];
        p.push([x/100,z/100]);
      }
    }
    return {p,lo:base[i]/100,top:(base[i]+height[i])/100,st:style[i],...meta[i]};
  });
}
