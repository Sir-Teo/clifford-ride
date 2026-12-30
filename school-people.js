// The films fix the paving, benches and shelter rows. Daytime foot
// traffic and conversations are inferred, with no likenesses or roster.
export function schoolPeople(circuit){
  const talk=(x,z,h,deck=false)=>({x,z,h,speed:0,deck});
  return [
    // 小广场, BV1w4411K7jb 02:00–02:05. Keep the International
    // doorway clear and follow the checks towards Secondary.
    circuit(306.75,-308,26,1.05,1.21,6),
    circuit(306.75,-308,26,1.05,1.21,32),
    talk(314.45,-318.3,1.31),
    talk(315.58,-318.06,-1.79),
    // BV1CJ41127ms 05:02. Talk in the break between the two rows
    // of class shelters. Walk the court apron outside their legs.
    talk(361.43,-476.63,.38,true),
    talk(361.86,-475.52,-2.77,true),
    circuit(364.21,-477.64,19,.72,1.14,4,true),
    // International west apron, BV1w4411K7jb 03:35. Turn back
    // before the doorway and stay south of the drainage channel.
    {...circuit(294,-317.8,14,.91,1.17,7),eastWest:true},
    {...circuit(294,-317.8,14,.91,1.17,24),eastWest:true}
  ].map(path=>({...path,day:true,dodge:.39}));
}
