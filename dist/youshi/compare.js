'use strict';
// A temporary, on-device viewer for images chosen at the desk.
let localPhotos=[], selectionVersion=0;
function clearLocal(){
 ++selectionVersion;
 for(const url of localPhotos)URL.revokeObjectURL(url);
 localPhotos=[];
}
function openLocalCompare(){
 modal(t('مقایسهٔ دو عکس','Compare two photos'),`<div class="info local-note">
 <p>${t('دو عکس مجاز از یک زاویه انتخاب کنید. عکس‌ها فقط روی این دستگاه نمایش داده می‌شوند و با بستن پنجرهٔ مقایسه از صفحه حذف می‌شوند. از عکس قابل شناسایی بیمار بدون رضایت او استفاده نکنید.','Choose two photos you have permission to use, taken at the same angle. They stay on this device and leave the page when this dialog closes. Do not select identifiable patient photos without consent.')}</p>
 ${[t('عکس اول','First photo'),t('عکس دوم','Second photo')].map(title=>`<label>${title}<input type="file" accept="image/png,image/jpeg,image/webp"></label>`).join('')}
 <span class="local-status" role="status"></span>
 ${btn('local-use',t('نمایش مقایسه','View comparison'),'files','primary full')}</div>`)
}
async function useLocalCompare(){
 const chosen=$$('.local-note input').map(f=>f.files[0]),status=$('.local-status');
 if(chosen.length!==2||chosen.some(f=>!f||!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>15*1024*1024)){
 status.textContent=t('دو فایل JPG، PNG یا WebP تا ۱۵ مگابایت انتخاب کنید.','Select two JPG, PNG or WebP files up to 15 MB each.');return
 }
 const id=++selectionVersion,urls=chosen.map(f=>URL.createObjectURL(f));
 try{
 await Promise.all(urls.map(url=>{let img=new Image();img.src=url;return img.decode()}));
 if(id!==selectionVersion||!panel.open||!status.isConnected)throw Error();
 const labels=t(['عکس اول','عکس دوم'],['First photo','Second photo']);
 modal(t('مقایسهٔ خصوصی','Private comparison'),`<div class="info local-note">
 <div dir="ltr" class="wipe" style="--pos:50%"><div class="draws">
 ${labels.map((label,i)=>`<img src="${urls[i]}" alt="${label}">`).join('')}</div>
 <span class="wipe-tag first">${labels[0]}</span><span class="wipe-tag second">${labels[1]}</span>
 <div class="split"><i>${icon('left')}${icon('right')}</i></div>
 <input type="range" min="0" max="100" step="1" value="50" aria-label="${t('محل خط مقایسه','Comparison divider')}">
 </div><p class="note">${t('خط را بکشید تا دو عکس انتخابی را مقایسه کنید. این عکس‌ها ذخیره یا ارسال نمی‌شوند.','Drag to compare. These selected photos are neither saved nor sent.')}</p>
 ${btn('local-clear',t('پاک کردن و انتخاب دوباره','Clear and select again'),'undo','outline full')}</div>`);
 localPhotos=urls;
 const range=$('.wipe input');range.oninput=()=>$('.wipe').style.setProperty('--pos',range.value+'%');
 }catch{urls.forEach(u=>URL.revokeObjectURL(u));status.textContent=t('عکس خوانده نشد. یک فایل دیگر انتخاب کنید.','Could not open that image. Try another file.')}
}
window.addEventListener('pagehide',()=>{if(localPhotos.length||$('.local-note')){panel.close();clearLocal();document.body.append(notice);panel.replaceChildren()}});
