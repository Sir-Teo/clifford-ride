import {fetchAsset} from './loading.js';
import {walkerModel} from './texture-copies.js';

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
  let scratch;
  for(const {geo,anim,part} of h.cars??h.who){
    if(h.part!=null&&part!==h.part)continue;
    if(anim){
      // Reuse one temporary array across all actors. Reconstruct the
      // original half-float words before creating GPU texture views.
      const [start,n]=anim,stride=h.bones*12;
      const bytes=new Uint8Array(b,start,n*2);
      if(!scratch||scratch.length<n)scratch=new Uint16Array(n);
      let k=0;
      for(let j=0;j<stride;j++){
        let word=0;
        for(let i=j;i<n;i+=stride,k++)scratch[i]=word+=bytes[k]|bytes[k+n]<<8;
      }
      new Uint16Array(b,start,n).set(scratch.subarray(0,n));
    }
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
    if(packedModels)return loadModel(compact?'walker':'people-base');
    const [h,b]=await Promise.all([
      fetchAsset('./models/people-index.json',r=>r.json()),
      fetchAsset('./models/people-base.bin',r=>r.arrayBuffer())
    ]);
    if(b.byteLength!==h.sizes[0])throw Error('Incomplete avatar pack');
    return {h,b,size:b.byteLength};
  }
  const base=()=>pending??=read().catch(error=>{
    pending=null;
    throw error;
  });
  // Seven people are in the second pack. The crowd reads it in full mode,
  // so a resident from it shares the same buffer.
  let second;
  base.extra=()=>second??=(packedModels?loadModel('people-extra'):
    fetchAsset('./models/people-extra.bin',r=>r.arrayBuffer()).then(b=>({b,size:b.byteLength}))
  ).catch(error=>{
    second=null;
    throw error;
  });
  // One person's mesh and clips. The compact release has a small file each.
  base.resident=async name=>{
    if(packedModels&&compact&&name!==walkerModel)return loadModel('walker-'+name);
    const {h,b}=await base(),w=h.who.find(p=>p.name===name);
    if(!w?.part)return {h,b};
    const extra=await base.extra();
    if(extra.size!==h.sizes[1])throw Error('Incomplete avatar pack');
    if(compact)second=null; // No crowd will ask for it.
    return {h,b:extra.b};
  };
  return base;
}
