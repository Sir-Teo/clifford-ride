// 4 Nov 2019. Two people walking in front of the restaurant boards,
// beyond the stone spheres. See docs/gate-three-people.md.
export function gateThreePeople(D,add,circuit){
  if(!D?.suitesSite||D.buildings?.[925]?.[3]!=='祈福缤纷世界')return;
  // Stagger the pair through the narrow section by the planters.
  // Leave both parking lanes free, including the blind south turn.
  for(const [start,top,s] of [[2.22,'#3d4352',.98],[3.84,'#839eb6',.93]])
    add('gateThree',{...circuit(297.62,-747.5,6.24,.72,1.02,start),
      dodge:.26,day:true,dry:true,lift:.155},top,s);
}
