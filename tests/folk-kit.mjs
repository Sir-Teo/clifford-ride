// Loads the real crowd in Node: files from disk, pictures without pixels.
import {readFileSync} from 'node:fs';
import {Scene} from '../lib/three.module.min.js';
import {loadFolk} from '../folk.js';

const root=new URL('../',import.meta.url);
export async function crowd({few=false,missing=/^$/,cap=24,scan=true,scene=new Scene()}={}){
  const {Image:image,fetch:get}=globalThis,asked=[];
  globalThis.Image=class{set src(path){asked.push(path);if(missing.test(path))this.onerror();else this.onload()}};
  globalThis.fetch=async path=>{asked.push(path);return missing.test(path)?new Response('',{status:404}):new Response(readFileSync(new URL(path,root)))};
  const warn=console.warn;console.warn=()=>{};
  const restore=()=>{globalThis.fetch=get;console.warn=warn;if(image)globalThis.Image=image;else delete globalThis.Image};
  try{const folk=await loadFolk(scene,few,cap,scan);return {folk,scene,asked,restore}}
  catch(error){restore();throw error}
}
