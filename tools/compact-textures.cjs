// Rebuild the small runtime assets with Node and sharp 0.35.5 after
// changing a source JPEG. No image processing dependency in the browser.
const sharp = require('sharp');
const {join} = require('node:path');
const tex = name => join(__dirname,'..','tex',name+'.jpg');
const surfaces = ['road','worn','tile','pave','bark','grass','plaster'];
const skies = ['sky_day','sky_dusk','sky_cirrus'];
async function build(){
  for(const name of [...surfaces,...skies]){
    const sky=skies.includes(name);
    await sharp(tex(name)).resize(sky?1024:256,256,{fit:'fill'})
      .jpeg({quality:sky?86:84,mozjpeg:true}).toFile(tex('compact-'+name));
  }
}
build().catch(error=>{console.error(error);process.exitCode=1});
