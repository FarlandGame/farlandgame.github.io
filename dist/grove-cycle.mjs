// Memory belongs to one tab's current game. Nothing is restored on reload.
let receipt=null;
export function resetCycle(){receipt=null}
export function violetOffer(){
 if(!receipt)return null;
 const {coronation,violetKey}=receipt;
 return {coronation,violetKey,available:coronation&&violetKey}
}
export function ruinChance(deaths){
 return Math.min(100,Math.max(0,deaths-2)*9)/100
}
export function beginVisit(useViolet=false,previewCrown=false){
 const crowned=previewCrown||!!(useViolet&&violetOffer()?.available);
 const memory={
  path:'',note:null,goldenKey:false,crowned,safeOpened:false,lilac:false,
  // The crown and the violet passage use their keys. Only the forest
  // preview supplies a borrowed emerald, never an ordinary playthrough.
  violetKey:!crowned&&!!receipt?.violetKey,
  greenKey:previewCrown||!!receipt?.greenKey,
  refuse(coronationComplete){
   if(crowned)return;
   receipt={
    coronation:!!(receipt?.coronation||(memory.goldenKey&&coronationComplete)),
    violetKey:memory.violetKey,greenKey:memory.greenKey
   }
  }
 };
 return memory
}
