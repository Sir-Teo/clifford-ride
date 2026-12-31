import {fetchAsset} from './loading.js';

export const packedModels=typeof PACKED_SURVEY!=='undefined'&&PACKED_SURVEY&&typeof DecompressionStream==='function';
export function loadModel(name){
  const url=new URL('./'+name+'.bin'+new URL(import.meta.url).search,import.meta.url);
  return fetchAsset(url,readModel);
}

// The Pages build appends a UTF-8 directory and its length to the original
// geometry buffer. Keep every attribute at its original aligned offset.
export async function readModel(response){
  const stream=response.body.pipeThrough(new DecompressionStream('gzip'));
  const b=await new Response(stream).arrayBuffer();
  const end=b.byteLength-4,size=new DataView(b).getUint32(end,true);
  const h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,end-size,size)));
  for(const {geo} of h.cars??h.who){
    for(const [offset,count] of geo.lod){
      const indices=new Uint16Array(b,offset,count);
      for(let i=1;i<count;i++)indices[i]+=indices[i-1];
    }
  }
  return {h,b,size:end-size};
}

// One lazy reader per game. In full mode the walker and the crowd use
// typed views of the same immutable buffer, even when they start together.
export function peopleSource(compact=false){
  let pending;
  async function read(){
    if(compact&&packedModels)return loadModel('walker');
    const [h,b]=await Promise.all([
      fetchAsset('./models/people-index.json',r=>r.json()),
      fetchAsset('./models/people-base.bin',r=>r.arrayBuffer())
    ]);
    if(b.byteLength!==h.sizes[0])throw Error('Incomplete avatar pack');
    return {h,b,size:b.byteLength};
  }
  return ()=>pending??=read().catch(error=>{
    pending=null;
    throw error;
  });
}
