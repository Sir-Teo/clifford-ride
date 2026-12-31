// Follow static imports so each shared file counts once per cold visit.
import {readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';

const {outputs}=JSON.parse(readFileSync(process.argv[2],'utf8'));
const sizes=new Map();
function visit(path,files){
  if(files.has(path))return;
  files.add(path);
  if(!sizes.has(path))sizes.set(path,gzipSync(readFileSync(path)).length);
  for(const dep of outputs[path].imports)
    if(!dep.external&&dep.kind!=='dynamic-import')visit(dep.path,files);
}

function report(view,...entries){
  const files=new Set();
  for(const entry of entries){
    const path=Object.keys(outputs).find(k=>outputs[k].entryPoint===entry);
    if(!path)throw Error('Missing bundle for '+entry);
    visit(path,files);
  }
  let bytes=0;
  for(const path of files)bytes+=sizes.get(path);
  console.log(`| ${view} | ${files.size} | ${bytes} |`);
}

console.log('### Cold JavaScript downloads\n\n| View | Files | Estimated gzip bytes |\n| --- | ---: | ---: |');
report('Street map','tools/pages/map-ride.js');
report('Compact aerial','app.js');
report('Full aerial','app.js','landmarks-full.js');
report('Compact school','app.js','school-interior-bundle.js');
report('Full school','app.js','landmarks-full.js','school-interior-bundle.js');
