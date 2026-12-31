// Street-level openings under the shopping podium only. See docs/binfen-walk.md.
// Trace one clear walking line beside each divider, stopping at the shops.
export function binfenWalks(){
  return [
    [[237.19,-748.6],[298,-748.6]],
    [[477.65,-612.83],[477.65,-658]]
  ].map(p=>({p,w:1.4,c:8,foot:true,binfen:true}));
}
