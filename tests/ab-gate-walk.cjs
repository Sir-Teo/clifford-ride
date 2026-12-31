// Follow the same through street west across 福临路. Enter each garden
// about a metre beyond the gate line before returning to the roadway.
const checkWalk=require('./check-walk.cjs');
const start=[870.17,-208.344,0];
const path=[
  // A区 632 and 633 share a narrow pier. Cross to 682 opposite.
  [870.17,-212,true],[870.17,-215.19,true],[870.17,-208.344],
  [871.91,-208.35],[871.91,-215.20,true],[871.91,-208.35],
  [870.17,-208.344],[870.17,-204,true],[870.17,-201.50,true],
  [870.17,-208.344,true,['Fuxiang 11th Street','Zone A']],
  [857.2,-208.3,true],
  // B区 246 and 288 have wider frontages and opposite door offsets.
  [845.28,-208.258],[845.28,-215.11,true],[845.28,-208.258],
  [839.29,-208.237],[839.29,-201.39,true],[839.29,-208.237],
  // Pass between the facing pair 245 and 287.
  [835.78,-208.224],[835.78,-212,true],[835.78,-215.07,true],[835.78,-208.224],
  [835.84,-204,true],[835.84,-201.38,true],
  [835.84,-208.225,true,['Fulin 11th Street','Zone B']]
];
checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:133.6,max:133.9,limit:.15})
  .catch(e=>{console.error(e);process.exitCode=1});
