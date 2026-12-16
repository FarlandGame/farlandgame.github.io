'use strict';
const B=window.Bookings;
let draft,editId,stage=0,deskView='queue',deskDay,formOrigin,prepIndex=0;
const chosen=[new Set(),new Set(),new Set()];
const kinds=()=>[t('اولین ویزیت','First visit'),t('پیگیری ویزیت قبلی','Follow-up')];
const statusNames=()=>({pending:t('در انتظار تأیید','Pending'),approved:t('تأیید شده','Approved'),cancelled:t('لغو شده','Cancelled')});
const demoNote=()=>t('زمان‌ها آزمایشی‌اند. هیچ نوبت واقعی ثبت نمی‌شود و درخواستی به مطب نمی‌رسد.','Demo times only. Nothing is booked or sent to the practice.');
const warn=()=>t('این زمان در دسترس نیست. لطفاً زمان دیگری انتخاب کنید.','This time is unavailable. Please choose another.');
const visitTitle=()=>t('نوع مراجعه','Visit type');
const timesTitle=()=>t('انتخاب ساعت','Choose time');
const serviceTitle=()=>t('موضوع ویزیت','Consultation topic');
const dayFmt=(day,mode='full')=>!en&&mode==='full'?dayFmt(day,'name')+'، '+dayFmt(day,'short')+' '+new Intl.DateTimeFormat('fa-IR-u-ca-persian',{timeZone:'UTC',year:'numeric'}).format(new Date(day+'T12:00:00Z')):new Intl.DateTimeFormat(en?'en-GB':'fa-IR-u-ca-persian',{timeZone:'UTC',...({short:{day:'numeric',month:'short'},full:{weekday:'long',day:'numeric',month:'long',year:'numeric'},name:{weekday:en?'short':'long'}})[mode]}).format(new Date(day+'T12:00:00Z'));
function selectMenu(id,opts,selected,label){
 return `<label class="field"><b>${label}</b><span class="select">${icon(id==='service'?'visit':'calendar')}<select id="${id}">${opts.map(([val,txt])=>`<option value="${val}" ${selected===val?'selected':''}>${txt}</option>`).join('')}</select>${icon('down')}</span></label>`
}
const serviceMenu=(id,val)=>selectMenu(id,topics().map((entry,i)=>[i,entry[0]]),val,serviceTitle());
function chooseTopic(i){prepIndex=i;prep()}
function questions(i){
 return [
  [
    t('تغییر فرم بینی چه تأثیری ممکن است بر تنفسم داشته باشد؟','How might a change to my nose affect breathing?'),
    t('با توجه به شرایط من، چه گزینه‌هایی غیر از جراحی وجود دارد؟','What alternatives to surgery are available to me?'),
    t('چه تغییراتی برای من واقع‌بینانه است؟','What changes are realistic for me?'),
    t('خطرات احتمالی عمل و دورهٔ بهبودی آن چیست؟','What risks and recovery time should I consider?'),
    t('هزینهٔ اعلام‌شده شامل چه مواردی می‌شود؟','What is included in the quoted fee?')
  ],[
    t('برای بررسی شنوایی به چه معاینه‌ای نیاز دارم؟','How would you assess my hearing?'),
    t('چه اطلاعاتی دربارهٔ زمان شروع علائم مهم است؟','What should I tell you about when this started?'),
    t('آیا لازم است شنوایی‌سنجی انجام دهم؟','Would a hearing test be helpful?'),
    t('چه گزینه‌هایی برای پیگیری دارم؟','What are my options for follow-up?')
  ],[
    t('برای پیدا کردن علت تغییر صدایم چه بررسی‌هایی لازم است؟','What assessment could help explain my voice change?'),
    t('چه نکاتی دربارهٔ نحوهٔ استفاده از صدایم باید رعایت کنم؟','What should I know about using my voice?'),
    t('آیا مشکلات بلع من به بررسی جداگانه‌ای نیاز دارد؟','Do swallowing concerns need a separate evaluation?'),
    t('چه زمانی برای پیگیری مراجعه کنم؟','When should I follow up?')
  ]
 ][i]
}
function prep(){
 const i=prepIndex;
 modal(prepareText(),`<p class="note">${t('سؤال‌هایتان را انتخاب کنید. فهرست را می‌توانید در یادداشت‌های گوشی کپی کنید.','Choose your questions and copy the list to your notes.')}</p>
 ${serviceMenu('prepTopic',i)}<div class="q-list">${questions(i).map((q,n)=>`<label><input type="checkbox" value="${n}" ${chosen[i].has(n)?'checked':''}><span>${q}</span></label>`).join('')}</div>
 <div class="row evenly">${btn('copyq',t('کپی فهرست','Copy list'),'copy','outline')}${btn('prepbook',t('دریافت نوبت','Book visit'),'calendar')}</div>`);
 $('#prepTopic').onchange=e=>chooseTopic(+e.target.value);
 function countQ(){const copy=$('[data-action=copyq]'),count=chosen[i].size;copy.disabled=!count;copy.innerHTML=icon('copy')+(count?t('کپی فهرست ('+num(count)+')','Copy list ('+count+')'):t('کپی فهرست','Copy list'))}
 $$('.q-list input').forEach(box=>box.onchange=()=>{box.checked?chosen[i].add(+box.value):chosen[i].delete(+box.value);countQ()});countQ()
}
function showPrep(i){chooseTopic(i)}
function startBooking(service,id=null,origin='history'){
 editId=id;formOrigin=origin;
 const r=id?B.get(id):null;
 if(id&&(!r||r.status==='cancelled'))return historyView();
 const first=B.days().find(d=>B.times.some(tm=>B.free(d,tm)))||B.days()[0];
 draft=r?{...r}:{service,day:first,time:'',visit:0};
 booking(0)
}
function progress(step){
 return `<div class="progress">${[t('انتخاب زمان','Time'),...(editId?[]:[t('نوع مراجعه','Visit')]),t('بازبینی','Review')].map((s,i)=>`<div class="${i<=step?'reached':''}" ${step===i?'aria-current="step"':''}><span>${num(i+1)}</span>${s}</div>`).join('')}</div>`
}
function dateGrid(){
 let days=B.days(),pos=Math.max(0,days.indexOf(draft.day)),week=Math.floor(pos/5),offset=week*5;
 return `<div class="field"><div class="day-head"><b>${t('تاریخ مراجعه','Choose date')}</b><div class="week-switch">
 ${btn('backWeek',t('هفته قبل','Earlier'),'','text small',week===0?'disabled':'')}
 ${btn('nextWeek',t('هفته بعد','Later'),'','text small',week===2?'disabled':'')}</div></div>
 <div class="days">${days.slice(offset,offset+5).map(day=>`<button data-action="day" data-value="${day}" class="choice" aria-pressed="${draft.day===day}" aria-label="${dayFmt(day)}">${icon('calendar')}<span>${dayFmt(day,'name')}</span><b>${dayFmt(day,'short')}</b></button>`).join('')}</div></div>`
}
function timeGrid(){
 const available=B.times.some(tm=>B.free(draft.day,tm,editId));
 return `<div class="field"><b>${timesTitle()} <small>${t('به وقت تهران','Tehran time')}</small></b><div class="times">
 ${B.times.map(tm=>`<button class="choice" data-action="time" data-value="${tm}" aria-pressed="${tm===draft.time}" ${B.free(draft.day,tm,editId)?'':'disabled'}><bdi dir="ltr">${num(tm)}</bdi></button>`).join('')}</div>
 ${available?'':`<p class="note">${t('این روز تکمیل است. روز دیگری انتخاب کنید.','This day is full. Choose a different date.')}</p>`}</div>`
}
function summary(r){
 return `<dl class="summary">${[['visit',serviceTitle(),topics()[r.service][0]],['calendar',t('تاریخ','Date'),dayFmt(r.day)],['time',t('ساعت تهران','Tehran time'),num(r.time)],['person',visitTitle(),kinds()[r.visit]]].map(([ic,label,v])=>`<div><dt>${icon(ic)}${label}</dt><dd>${v}</dd></div>`).join('')}</dl>`
}
function booking(s,preserve=false){
 stage=s;
 const content=[
  ()=> (editId?'':serviceMenu('service',draft.service))+dateGrid()+timeGrid(),
  ()=>`<div class="field"><b>${t('قبلاً برای همین موضوع مراجعه کرده‌اید؟','Have you visited for this issue before?')}</b>
  <div class="visits">${kinds().map((k,i)=>`<button class="choice" data-action="visit" data-value="${i}" aria-pressed="${draft.visit===i}">${icon(i?'undo':'person')}${k}</button>`).join('')}</div>
  <p class="note">${t('برای این نمایش از کد آزمایشی استفاده می‌کنیم. نیازی به نام یا شمارهٔ شما نیست.','This preview uses a demo reference. No name or phone number is needed.')}</p></div>`,
  ()=>summary(draft)
 ];
 modal(editId?t('تغییر زمان مراجعه','Reschedule'):selectText(),`<p class="note">${demoNote()}</p>${progress(s)}${content[s]()}
 <div class="row step-actions">${s?btn('stepBack',t('بازگشت','Back'),'','outline'):''}
 ${btn(s===2?'submit':'stepNext',s===2?(editId?t('ثبت تغییر آزمایشی','Apply demo change'):t('ثبت درخواست آزمایشی','Submit demo request')):t('ادامه','Continue'),'','primary',!s&&!draft.time?'disabled':'')}</div>
 ${!s&&B.list().length&&!editId?btn('history',t('پیگیری درخواست‌های من','My requests'),'calendar','text full'):''}`,'booking',preserve);
 if($('#service'))$('#service').onchange=e=>draft.service=+e.target.value
}
function submitRequest(){
 if(stage!==2||!draft)return;
 const r=editId?B.move(editId,draft.day,draft.time):B.create(draft);
 if(!r){draft.time='';draft.day=B.days().includes(draft.day)?draft.day:B.days()[0];booking(0);toast(warn());return}
 draft=null;
 if(editId&&formOrigin==='desk'){desk();toast(t('زمان تغییر کرد و منتظر تأیید است','Rescheduled and awaiting approval'));return}
 receipt(r.id)
}
function receipt(id){
 const r=B.get(id);if(!r)return historyView();
 modal(t('درخواست آزمایشی','Demo request'),`<div class="success">${icon('check')}<strong>${t('کد پیگیری ','Reference ')+num(r.id)}</strong><span>${statusNames()[r.status]}</span></div>
 <p class="note">${t('این درخواست فقط در همین تب نمایش داده می‌شود. برای نوبت واقعی با مطب تماس بگیرید.','This request is only visible in this tab. Please call for a real appointment.')}</p>${summary(r)}
 <div class="row evenly">${btn('contact',contactText(),'phone')}${btn('history',t('پیگیری درخواست','Track request'),'calendar','outline')}</div>
 ${btn('desk',demoDesk(),'desk','text full')}`)
}
function statusRows(staff){
 const data=B.list();
 return data.length?`<div class="requests">${data.map(r=>`<article><div class="req-head"><b>${topics()[r.service][0]} · ${num(r.id)}</b><span class="flag ${r.status}">${statusNames()[r.status]}</span></div><p>${dayFmt(r.day)} · <bdi dir="ltr">${num(r.time)}</bdi></p><span>${kinds()[r.visit]}</span>
 ${r.status!=='cancelled'?`<div class="row tiny" data-id="${r.id}">${staff&&r.status==='pending'?btn('approve',t('تأیید','Approve'),'check','primary'):''}${btn('move',t('تغییر زمان','Reschedule'),'time','outline')+btn('cancelReq',t('لغو درخواست','Cancel request'),'','text')}</div>`:''}</article>`).join('')}</div>`:`<div class="empty">${icon('calendar')}<p>${t('هنوز درخواستی ثبت نشده است.','There are no requests yet.')}</p></div>`
}
function historyView(){
 formOrigin='history';
 modal(t('درخواست‌های من','My requests'),`<p class="note">${demoNote()}</p>${statusRows(false)}<div class="row evenly">${btn('book',t('درخواست جدید','New request'),'plus')}${btn('desk',demoDesk(),'desk','text')}</div>`)
}
function schedule(){
 if(!B.days().includes(deskDay))deskDay=B.days()[0];
 return `${selectMenu('deskdate',B.days().map(d=>[d,dayFmt(d)]),deskDay,t('روز کاری','Practice day'))}
 <p class="note">${t('با انتخاب هر ساعت آزاد می‌توانید آن را ببندید یا دوباره باز کنید.','Select an available time to block it. Select again to reopen it.')}</p>
 <div class="times block-grid">${B.times.map(tm=>{
 const free=B.free(deskDay,tm),blocked=B.blocked(deskDay,tm);
 return `<button data-action="block" data-value="${tm}" class="choice" aria-pressed="${blocked}" ${!free&&!blocked?'disabled':''}><bdi dir="ltr">${num(tm)}</bdi><small>${free?t('آزاد','Free'):blocked?t('بسته','Blocked'):t('رزرو','Taken')}</small></button>`
 }).join('')}</div>`
}
function desk(view='queue',keep=false){
 deskView=view;formOrigin='desk';
 const all=B.list(),pending=all.filter(r=>r.status==='pending').length;
 modal(demoDesk(),`<p class="note">${t('شبیه‌سازی پذیرش در همین تب مرورگر. هیچ‌یک از تغییرات به مطب یا بیمار ارسال نمی‌شود.','Reception simulation in this tab only. No changes are sent to patients or staff.')}</p>
 <div class="switch"><button data-action="queue" aria-pressed="${view==='queue'}">${t('در انتظار تأیید','Pending')} (${num(pending)}) · ${t('همه','All')} (${num(all.length)})</button>
 <button data-action="schedule" aria-pressed="${view==='schedule'}">${t('مدیریت ساعت‌ها','Availability')}</button></div>
 ${view==='queue'?statusRows(true):schedule()}
 <div class="row evenly">${btn('history',t('نمای مراجعه‌کننده','Patient view'),'person','outline')+btn('reset',t('پاک‌کردن دمو','Reset demo'),'undo','text')}</div>`,'desk',keep);
 if($('#deskdate'))$('#deskdate').onchange=e=>{deskDay=e.target.value;desk('schedule',true)}
}
function returnToList(){formOrigin==='desk'?desk():historyView()}
function confirmVisit(reset,id){
 modal(reset?t('پاک‌کردن دمو','Reset demo'):t('لغو درخواست','Cancel request'),`<p class="note">${reset?t('همهٔ درخواست‌ها و ساعت‌های بسته‌شدهٔ آزمایشی در این تب پاک شوند؟','Clear all demo requests and blocked times in this tab?'):t('درخواست آزمایشی '+num(id)+' لغو شود؟','Cancel demo request '+id+'?')}</p>
 <div class="row evenly" data-id="${id||''}">${btn('return',t('بازگشت','Back'),'','outline')+btn(reset?'clearAll':'removeReq',reset?t('پاک شود','Clear demo'):t('لغو شود','Cancel request'))}</div>`)
}
function visitAction(action,el){
 const id=el.closest('[data-id]')?.dataset.id,v=el.dataset.value;
 function redraw(){booking(stage,true);$('[data-action="'+action+'"][data-value="'+v+'"]')?.focus({preventScroll:true})}
 switch(action){
 case 'copyq':copyText([nameOfDoctor()+' · '+topics()[prepIndex][0],...questions(prepIndex).filter((_,i)=>chosen[prepIndex].has(i)).map(q=>'• '+q)].join('\n'));break;
 case 'prepbook':startBooking(prepIndex);break;
 case 'day':draft.day=v;draft.time='';redraw();break;
 case 'nextWeek':case 'backWeek':{const i=Math.floor(B.days().indexOf(draft.day)/5);draft.day=B.days()[(i+(action==='nextWeek'?1:-1))*5]||B.days()[0];draft.time='';booking(0,true);break}
 case 'time':draft.time=v;redraw();break;
 case 'visit':draft.visit=+v;redraw();break;
 case 'stepBack':booking(editId?0:stage-1);break;
 case 'stepNext':if(draft.time)booking(editId?2:stage+1);break;
 case 'submit':submitRequest();break;
 case 'history':historyView();break;
 case 'desk':case 'queue':desk();break;
 case 'schedule':desk('schedule');break;
 case 'block':B.toggleBlock(deskDay,v);desk('schedule',true);$('[data-action="block"][data-value="'+v+'"]')?.focus({preventScroll:true});break;
 case 'approve':B.setStatus(id,'approved');desk('queue',true);toast(t('درخواست آزمایشی تأیید شد','Demo request approved'));break;
 case 'move':startBooking(0,id,formOrigin);break;
 case 'cancelReq':confirmVisit(false,id);break;
 case 'removeReq':B.setStatus(id,'cancelled');returnToList();break;
 case 'return':returnToList();break;
 case 'reset':confirmVisit(true);break;
 case 'clearAll':B.reset();desk();break;
 }
}
