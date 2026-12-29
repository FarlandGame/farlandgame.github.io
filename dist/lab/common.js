(() => {
  const languages = ['fa','en','ja','ru'];
  const selected = new URLSearchParams(location.search).get('lang');
  const lang = languages.includes(selected) ? selected : 'fa';
  const col = languages.indexOf(lang);
  const names = ['فارسی','English','日本語','Русский'];
  const t = values => values[col];
  const by = id => document.getElementById(id);
  const shared = {
    language:['زبان','Language','言語','Язык'],
    back:['بازگشت به استودیو','Back to the studio','スタジオに戻る','Назад в студию'],
    credit:['به سفارش فارلند گیم (کبیر)، ساخته‌شده با Codex','Built with Codex for Farland_game (Kabir)','Farland_game（Kabir）の依頼で Codex と制作','Создано с Codex по заказу Farland_game (Кабир)'],
    save:['ذخیرهٔ PNG','Export PNG','PNG を保存','Сохранить PNG'],
    failed:['ذخیره انجام نشد. دوباره امتحان کنید.','Export failed. Try again.','保存できませんでした。もう一度お試しください。','Не удалось сохранить. Попробуйте ещё раз.']
  };
  function setup(copy) {
    Object.assign(shared,copy);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-t]').forEach(el => el.textContent=t(shared[el.dataset.t]));
    by('home').href = '/?lang='+lang;
    by('back').href = '/?lang='+lang+'#labs';
    const select=by('locale');
    languages.forEach((code,i) => select.add(new Option(names[i],code,false,code===lang)));
    select.setAttribute('aria-label',t(shared.language));
    select.addEventListener('change',()=>{const u=new URL(location.href);u.searchParams.set('lang',select.value);location.assign(u)});
    document.title=t(copy.title)+' · Farland_game (Kabir)';
  }
  function save(canvas,name) {
    canvas.toBlob(blob=>{
      if(!blob){by('status').textContent=t(shared.failed);return}
      const url=URL.createObjectURL(blob), a=document.createElement('a');
      a.href=url; a.download=name+'.png'; a.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
    },'image/png');
  }
  window.lab={t,lang,by,setup,save};
})();
