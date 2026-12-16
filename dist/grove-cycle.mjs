// The same grove module is re-used across cube selections within one document.
// Only the two unspent keys cross the boundary. No inventory goes into storage.
let inheritance=null;
export function resetCycle(){inheritance=null}
export function beginVisit(){
 const memory={
  path:'',note:null,goldenKey:false,crowned:!!inheritance,
  violetKey:inheritance?.violetKey??false,greenKey:inheritance?.greenKey??false,
  refuseAfterCoronation(){
   if(!memory.goldenKey||memory.crowned)return;
   inheritance={violetKey:memory.violetKey,greenKey:memory.greenKey};
  }
 };
 return memory
}
