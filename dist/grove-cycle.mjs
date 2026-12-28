// This module lives only in the grove entry. A reload forgets the entire trip.
let receipt=null;
export function resetCycle(){receipt=null}
export function violetOffer(){
 if(!receipt)return null;
 const {coronation,violetKey}=receipt;
 return {coronation,violetKey,available:coronation&&violetKey}
}
export function beginVisit(useViolet=false,previewCrown=false){
 // The ordinary route stays playable, including after a declined offer.
 // An unlocked key opens a door, it isn't removed from the bag.
 const crowned=previewCrown||!!(useViolet&&violetOffer()?.available);
 const memory={
  path:'',note:null,goldenKey:false,crowned,
  // The direct film link borrows a violet key just for its own forest.
  violetKey:previewCrown||!!receipt?.violetKey,
  greenKey:!previewCrown&&!!receipt?.greenKey,
  refuse(coronationComplete){
   if(previewCrown)return;
   receipt={
    coronation:!!(receipt?.coronation||(memory.goldenKey&&coronationComplete)),
    violetKey:memory.violetKey,greenKey:memory.greenKey
   }
  }
 };
 return memory
}
