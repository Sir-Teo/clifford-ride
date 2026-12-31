// The Pages survey keeps names and metadata in JSON. Consecutive binary
// planes hold elevations, building rings, road paths and scenery rows.
export async function readSurvey(body){
  const stream=body.pipeThrough(new DecompressionStream('gzip'));
  const buffer=await new Response(stream).arrayBuffer();
  const length=new DataView(buffer).getUint32(0,true);
  const data=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,length)));
  let offset=4+length;
  function plane(size){
    const bytes=new Uint8Array(buffer,offset,size);
    offset+=size;
    return bytes;
  }
  function paths(rows,key){
    const n=rows.reduce((sum,row)=>sum+row[key]/2,0);
    const bytes=plane(4*n);
    let i=0;
    for(const row of rows){
      const path=new Array(row[key]);
      let x=0,z=0;
      for(let j=0;j<path.length;j+=2,i++){
        x=(x+word(bytes,n,i))<<16>>16;
        z=(z+word(bytes,n,i+2*n))<<16>>16;
        path[j]=x;path[j+1]=z;
      }
      row[key]=path;
    }
  }
  const {nx,nz,h:n}=data.terrain;
  if(n!==nx*nz)throw Error('Invalid elevation grid');
  const bytes=plane(2*n),h=new Array(n);
  let slope=0;
  for(let i=0;i<n;i++){
    const v=word(bytes,n,i);
    slope+=(v>>>1)^-(v&1);
    h[i]=slope+(i<nx?0:h[i-nx]);
  }
  data.terrain.h=h;
  paths(data.buildings,4);
  paths(data.roads,5);
  data.items=items(plane(data.items*7),data.items);
  if(offset!==buffer.byteLength)throw Error('Unexpected survey data');
  return data;
}

const word=(bytes,n,i)=>bytes[i]|bytes[n+i]<<8;

function items(bytes,n){
  const rows=new Array(n);
  let x=0,z=0;
  for(let i=0;i<n;i++){
    x=(x+word(bytes,n,i))<<16>>16;
    z=(z+word(bytes,n,i+2*n))<<16>>16;
    rows[i]=[x,z,bytes[4*n+i],word(bytes,n,i+5*n)<<16>>16];
  }
  return rows;
}
