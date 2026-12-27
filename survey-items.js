// The survey stores [x, z, kind, scale/heading] as integers. Group matching
// bytes together for HTTP compression. Signed coordinate differences wrap
// modulo 65536, so jumps between distant streets also round-trip exactly.
export function unpackItems(encoded){
  const bytes=atob(encoded),n=bytes.length/7;
  if(!Number.isInteger(n))throw Error('Incomplete scenery data');
  const rows=new Array(n);
  let x=0,z=0;
  for(let i=0;i<n;i++){
    const dx=bytes.charCodeAt(i)|(bytes.charCodeAt(n+i)<<8);
    const dz=bytes.charCodeAt(2*n+i)|(bytes.charCodeAt(3*n+i)<<8);
    const s=bytes.charCodeAt(5*n+i)|(bytes.charCodeAt(6*n+i)<<8);
    x=(x+dx)<<16>>16;
    z=(z+dz)<<16>>16;
    rows[i]=[x,z,bytes.charCodeAt(4*n+i),s<<16>>16];
  }
  return rows;
}
