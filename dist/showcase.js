(function showcase(){
'use strict';
const copy = {
  zh: {
    inspect:'放大图片',
    context:'选择项目', overview:'全图', detail:'细节', view:'作品视图', close:'关闭',
    zoomIn:'放大', zoomOut:'缩小', fit:'适应窗口',
    short:{rokhdesk:'RokhDesk',nova:'NOVA TECH',book:'动画教程',apex:'THE APEX'},
    intro:'理发师可以用 RokhDesk 在伊朗历上安排预约、记录每位顾客的服务项目，并随时查看账户余额。'
  },
  fa: {
    inspect: 'بزرگ‌نمایی تصویر',
    context: 'انتخاب پروژه', overview: 'نمای کلی', detail: 'از نزدیک', view: 'نمای اثر', close: 'بستن', zoomIn: 'بزرگ‌تر', zoomOut: 'کوچک‌تر', fit: 'اندازهٔ کامل',
    short: {rokhdesk:'رخ‌دسک',nova:'NOVA TECH',book:'کتاب انیمیشن',apex:'THE APEX'},
    intro: 'رخ‌دسک را برای آرایشگاه «رخ به رخ» در مراغه ساختم. مدیر آرایشگاه نوبت‌ها را در تقویم شمسی ثبت می‌کند و خدمات و مانده‌حساب هر مشتری را همان‌جا می‌بیند.'
  },
  en: {
    inspect: 'Enlarge image',
    context: 'Choose a project', overview: 'Overview', detail: 'Close-up', view: 'Artwork view', close: 'Close', zoomIn: 'Zoom in', zoomOut: 'Zoom out', fit: 'Fit image',
    short: {rokhdesk:'RokhDesk',nova:'NOVA TECH',book:'Book',apex:'THE APEX'},
    intro: 'I built RokhDesk for a barbershop in Maragheh. The owner can book appointments on a Jalali calendar, record services and check each client’s balance.'
  },
  ja: {
    inspect: '画像を拡大',
    context: '作品を選ぶ', overview: '全体', detail: '詳細', view: '画像表示', close: '閉じる', zoomIn: '拡大', zoomOut: '縮小', fit: '全体を表示',
    short: {rokhdesk:'RokhDesk',nova:'NOVA TECH',book:'書籍',apex:'THE APEX'},
    intro: 'RokhDeskは理髪店向けのアプリです。イラン暦で予約を管理し、お客様ごとの施術内容や残高を一か所で確認できます。'
  },
  ru: {
    inspect: 'Увеличить изображение',
    context: 'Выбрать проект', overview: 'Общий вид', detail: 'Деталь', view: 'Вид изображения', close: 'Закрыть', zoomIn: 'Увеличить', zoomOut: 'Уменьшить', fit: 'Вписать в экран',
    short: {rokhdesk:'RokhDesk',nova:'NOVA TECH',book:'Книга',apex:'THE APEX'},
    intro: 'В RokhDesk мастер ведёт запись по иранскому календарю, сохраняет услуги каждого клиента и сразу видит состояние его счёта.'
  }
};
copy.es={inspect:'Ampliar imagen',context:'Elegir proyecto',overview:'Vista general',detail:'Detalle',view:'Vista de la obra',close:'Cerrar',zoomIn:'Acercar',zoomOut:'Alejar',fit:'Ajustar imagen',short:{rokhdesk:'RokhDesk',nova:'NOVA TECH',book:'Libro',apex:'THE APEX'},intro:'Con RokhDesk, el barbero organiza citas en el calendario iraní, registra servicios y consulta saldos de clientes en un mismo lugar.'};
copy.ko={inspect:'이미지 확대',context:'프로젝트 선택',overview:'전체 보기',detail:'자세히',view:'작품 보기',close:'닫기',zoomIn:'확대',zoomOut:'축소',fit:'이미지 맞춤',short:{rokhdesk:'RokhDesk',nova:'NOVA TECH',book:'애니메이션 책',apex:'THE APEX'},intro:'RokhDesk에서 이발사는 이란 달력으로 예약을 관리하고 고객별 서비스와 잔액을 한곳에서 확인할 수 있습니다.'};
const goldViews = {
  fa:['نشان گلدبرین','قابی از ویدیو'], en:['Logo','Video still'],
  ja:['ロゴ','映像の一場面'], ru:['Логотип','Кадр из видео'],
  es:['Logotipo','Fotograma'], ko:['로고','영상 장면'], zh:['标志','视频画面']
};
const colors = {
  rokhdesk: ['#adf7c5','#1c5247','#10312c'],
  goldbrain: ['#ffe19a','#805d26','#2c2219'],
  nova: ['#d6c0ff','#523575','#2f184a'],
  book: ['#ffa3df','#66355c','#361c3a'],
  apex: ['#ff8f9d','#522744','#2c1d38']
};
const glyph = {
  play: '<path d="M6 4v16l14-8z" fill="currentColor" stroke="none"/>',
  expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  plus: '<path d="M4 12h16m-8-8v16"/>',
  minus: '<path d="M4 12h16"/>',
  focus: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/><rect x="8.5" y="7" width="7" height="10" rx="1"/>',
  grid: '<path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/>',
  book: '<path d="M3 4h5c1.8 0 3.4 1 4 2.4C12.6 5 14.2 4 16 4h5v14h-5c-1.8 0-3.4 1-4 2.5-.6-1.5-2.2-2.5-4-2.5H3ZM12 6.4v14.1"/>'
};
const icon = key => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyph[key]}</svg>`;
const escape = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let currentId = 'goldbrain';
let currentView = 0;
let previousDialog = null;

window.mountShowcase = function mountShowcase(host, locale = 'fa') {
  if (!host) return;
  if (previousDialog?.open) previousDialog.close();
  const ui = copy[locale] || copy.fa;
  const strings = window.STUDIO_LANGUAGE[locale] || window.STUDIO_LANGUAGE.en;
  const projects = ['goldbrain','rokhdesk','nova','book','apex']
    .map(id=>(window.PORTFOLIO_PROJECTS||[]).find(p=>p.id===id))
    .filter(p=>p&&(!window.STUDIO_VISIBLE_CASES || window.STUDIO_VISIBLE_CASES.includes(p.id)));
  const tr = value => typeof value === 'string' ? value : value?.[locale] ?? value?.en ?? '';
  const category = id => strings[id] ?? id;
  let selected = Math.max(0, projects.findIndex(project => project.id === currentId));
  if (!projects.length) return;
  host.className = 'exhibition';
  host.style.setProperty('--ex-count',projects.length);
  host.innerHTML = `<div class="ex-layout">
    <header class="ex-header"><h2>${escape(strings.projectsTag)}</h2><a class="ex-archive" href="#archive">${icon('grid')}<span>${escape(strings.allWorks)}</span></a></header>
    <div class="ex-tabs" role="tablist" aria-label="${ui.context}">${projects.map((p,index) => {
      const key = p.id;
      return `<button class="ex-tab" role="tab" type="button" id="ex-tab-${escape(key)}" aria-controls="ex-panel" aria-selected="${selected === index}" tabindex="${selected === index ? 0 : -1}" data-ex-index="${index}">
        <img src="assets/${escape(p.image)}" alt="" loading="lazy" width="96" height="64">
        <span class="ex-tab-copy"><span>${escape(category(p.category))}</span><strong>${escape(ui.short[key] || tr(p.title))}</strong></span>
      </button>`;
    }).join('')}</div>
    <div class="ex-panel" role="tabpanel" id="ex-panel" tabindex="0"></div>
  </div>
  <dialog class="ex-lightbox" aria-labelledby="ex-lightbox-title">
    <div class="ex-lb-top"><h3 id="ex-lightbox-title"></h3><button class="ex-round" type="button" data-ex-close aria-label="${ui.close}">${icon('close')}</button></div>
    <div class="ex-lb-window" tabindex="0" dir="ltr"><div class="ex-lb-paper"><img alt="" draggable="false"></div></div>
    <div class="ex-lb-controls"><div class="ex-magnify-controls" dir="ltr"><button type="button" data-ex-zoom="-1" aria-label="${ui.zoomOut}">${icon('minus')}</button><output aria-live="polite"></output><button type="button" data-ex-zoom="1" aria-label="${ui.zoomIn}">${icon('plus')}</button></div><button type="button" class="ex-lb-fit" data-ex-fit>${icon('focus')}${ui.fit}</button></div>
  </dialog>`;

  const tabs = [...host.querySelectorAll('.ex-tab')];
  const panel = host.querySelector('.ex-panel');
  const dialog = host.querySelector('.ex-lightbox');
  const lightboxTitle = dialog.querySelector('h3');
  const viewport = dialog.querySelector('.ex-lb-window');
  const paper = dialog.querySelector('.ex-lb-paper');
  const largeImage = paper.querySelector('img');
  const output = dialog.querySelector('output');
  const zoomSteps = [1,1.5,2,3];
  let zoom = 0;
  let pointer = null;
  let scaleFrame = 0;
  let closeFocus = null;
  previousDialog = dialog;
  const sourceOf = p => currentView && p.gallery?.[0] ? p.gallery[0] : {image:p.image,caption:p.title};

  function changeArtwork(index, focusTab = false) {
    selected = index;
    const p = projects[index];
    currentId = p.id;
    if (!p.gallery?.length) currentView = 0;
    const art = sourceOf(p);
    const views = p.id === 'goldbrain' ? (goldViews[locale] || goldViews.en) : [ui.overview,ui.detail];
    const {section,label} = {
      apex:{section:'screening',label:'caseApex'},
      book:{section:'sample',label:'caseBook'},
      nova:{section:'chart',label:'caseNova'}
    }[p.id] || {section:'',label:'open'};
    const watch = p.category === 'software' ?
      `<a class="ex-watch" href="/portfolio/software/#${escape(p.id)}" data-film="software">
        ${window.FarlandFilms?.glyph || icon('play')}<span>${escape(strings.watchSoftware.replace('{title}',tr(p.title)))}</span>
      </a>` : '';
    const projectPath = 'work/' + p.id + '/' + window.FarlandWall.pageLocale(locale) + '/';
    const [accent,glow,shade] = colors[p.id] || colors.book;
    host.style.setProperty('--ex-tone',accent);
    host.style.setProperty('--ex-glow',glow);
    host.style.setProperty('--ex-shade',shade);
    tabs.forEach((tab,i) => {
      tab.setAttribute('aria-selected',String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby',tabs[index].id);
    panel.innerHTML = `<div class="ex-artboard" data-view="${currentView ? 'detail' : 'overview'}">
      <button class="ex-canvas" type="button" data-ex-inspect aria-label="${ui.inspect} · ${escape(tr(p.title))}">
        <img width="1200" height="750" src="assets/${escape(art.image)}" alt="${escape(tr(art.caption))}" decoding="async">
      </button>
      <div class="ex-artbar"><div class="ex-views" role="group" aria-label="${ui.view}">
      <button type="button" data-ex-view="0" aria-pressed="${!currentView}">${views[0]}</button>
      ${p.gallery?.length ? `<button type="button" data-ex-view="1" aria-pressed="${Boolean(currentView)}">${views[1]}</button>` : ''}
      </div><button type="button" class="ex-expand" data-ex-inspect aria-label="${ui.inspect}" title="${ui.inspect}">${icon('expand')}</button></div>
    </div><div class="ex-info">
      <div class="ex-info-main"><span class="ex-kind">${escape(p.id==='goldbrain'?strings.statuses.archived:category(p.category))}</span>
      <h3>${escape(tr(p.title))}</h3><p>${escape(p.id === 'rokhdesk' ? ui.intro : tr(p.summary))}</p></div>
      <div class="ex-info-foot"><div class="ex-tech">${p.tech.map(tag => `<span dir="auto">${escape(tag)}</span>`).join('')}</div>
      ${watch}<a class="ex-case" href="${projectPath}${section ? '#' + section : ''}">${icon(p.id==='apex' || p.id==='rokhdesk' ? 'expand' : 'book')}${escape(strings[label])}</a></div>
    </div>`;
    if (focusTab) tabs[index].focus({preventScroll:true});
    // Preserve vertical position when the selected tab is off-screen.
    const tab = tabs[index], strip = tab.parentElement;
    if (strip.scrollWidth > strip.clientWidth) {
      const a = tab.getBoundingClientRect(), b = strip.getBoundingClientRect();
      if (a.left < b.left || a.right > b.right) strip.scrollLeft += a.left < b.left ? a.left - b.left : a.right - b.right;
    }
  }

  function moveZoom(step, origin) {
    if (!largeImage.naturalWidth || !dialog.open) return;
    const oldRect = largeImage.getBoundingClientRect();
    const viewRect = viewport.getBoundingClientRect();
    const pointX = origin?.clientX ?? (viewRect.left + viewport.clientWidth / 2);
    const pointY = origin?.clientY ?? (viewRect.top + viewport.clientHeight / 2);
    const relativeX = Math.min(1,Math.max(0,(pointX - oldRect.left) / (oldRect.width || 1)));
    const relativeY = Math.min(1,Math.max(0,(pointY - oldRect.top) / (oldRect.height || 1)));
    zoom = Math.min(zoomSteps.length-1,Math.max(0,step));
    const baseScale = Math.min(viewport.clientWidth / largeImage.naturalWidth, viewport.clientHeight / largeImage.naturalHeight);
    const factor = baseScale * zoomSteps[zoom];
    const width = Math.max(1,Math.round(largeImage.naturalWidth * factor));
    const height = Math.max(1,Math.round(largeImage.naturalHeight * factor));
    largeImage.style.width = `${width}px`;
    largeImage.style.height = `${height}px`;
    paper.style.width = `${Math.max(width,viewport.clientWidth)}px`;
    paper.style.height = `${Math.max(height,viewport.clientHeight)}px`;
    viewport.dataset.zoomed = String(zoom > 0);
    if (zoom) {
      viewport.scrollLeft += largeImage.getBoundingClientRect().left + width * relativeX - pointX;
      viewport.scrollTop += largeImage.getBoundingClientRect().top + height * relativeY - pointY;
    } else {
      viewport.scrollTo(0,0);
    }
    output.value = new Intl.NumberFormat(locale,{style:'percent'}).format(zoomSteps[zoom]);
    dialog.querySelector('[data-ex-zoom="-1"]').disabled = zoom === 0;
    dialog.querySelector('[data-ex-zoom="1"]').disabled = zoom === zoomSteps.length - 1;
  }

  function openInspect(trigger) {
    const project = projects[selected];
    const art = sourceOf(project);
    closeFocus = trigger;
    largeImage.alt = tr(art.caption);
    lightboxTitle.textContent = tr(project.title);
    largeImage.onload = () => moveZoom(0);
    largeImage.src = `assets/${art.image}`;
    zoom = 0;
    dialog.showModal();
    document.body.classList.add('ex-inspecting');
    if (largeImage.complete && largeImage.naturalWidth) moveZoom(0);
    if (typeof ResizeObserver !== 'undefined') sizeObserver.observe(viewport);
  }

  const sizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => {
    cancelAnimationFrame(scaleFrame);
    scaleFrame = requestAnimationFrame(() => moveZoom(zoom));
  });
  dialog.addEventListener('close',() => {
    sizeObserver?.disconnect();
    cancelAnimationFrame(scaleFrame);
    document.body.classList.remove('ex-inspecting');
    if (closeFocus?.isConnected) closeFocus.focus({preventScroll:true});
    closeFocus = null;
  });
  let press = null;
  host.addEventListener('pointerdown',event => {
    if (event.target.closest('.ex-canvas') && event.pointerType === 'touch') press = [event.clientX,event.clientY];
  });
  host.addEventListener('pointercancel',() => {press=null;});
  let swipeUntil = 0;
  host.addEventListener('pointerup',event => {
    if (!press) return;
    const dx = event.clientX - press[0], dy = event.clientY - press[1];
    press = null;
    if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.35) return;
    const dir = locale === 'fa' ? 1 : -1;
    swipeUntil = performance.now() + 380;
    currentView = 0;
    changeArtwork((selected + (dx > 0 ? dir : -dir) + projects.length) % projects.length);
  });
  host.addEventListener('click',event => {
    const control = event.target.closest('button');
    if (!control) {
      if (event.target === dialog) {
        const box = dialog.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
      }
      return;
    }
    if (control.hasAttribute('data-ex-index')) {
      currentView = 0;
      changeArtwork(Number(control.dataset.exIndex));
    } else if (control.hasAttribute('data-ex-view')) {
      const newView = Number(control.dataset.exView);
      if (newView === currentView) return;
      currentView = newView;
      changeArtwork(selected);
      panel.querySelector(`[data-ex-view="${currentView}"]`)?.focus({preventScroll:true});
    } else if (control.hasAttribute('data-ex-inspect')) {
      if (performance.now() >= swipeUntil) openInspect(control);
    } else if (control.hasAttribute('data-ex-close')) {
      dialog.close();
    } else if (control.hasAttribute('data-ex-fit')) {
      moveZoom(0);
    } else if (control.hasAttribute('data-ex-zoom')) {
      moveZoom(zoom + Number(control.dataset.exZoom));
    }
  });
  host.addEventListener('keydown',event => {
    if (dialog.open) {
      if (['+','=','-','0'].includes(event.key)) {
        event.preventDefault();
        moveZoom(event.key === '0' ? 0 : zoom + (event.key === '-' ? -1 : 1));
      }
      return;
    }
    if (!event.target.closest('.ex-tab')) return;
    const nextKey = locale === 'fa' ? 'ArrowLeft' : 'ArrowRight';
    const prevKey = locale === 'fa' ? 'ArrowRight' : 'ArrowLeft';
    let target;
    if (event.key === 'Home') target = 0;
    else if (event.key === 'End') target = projects.length - 1;
    else if (event.key === nextKey) target = (selected+1) % projects.length;
    else if (event.key === prevKey) target = (selected+projects.length-1) % projects.length;
    else return;
    event.preventDefault();
    currentView = 0;
    changeArtwork(target,true);
  });
  viewport.addEventListener('dblclick',event => moveZoom(zoom ? 0 : 2,event));
  viewport.addEventListener('pointerdown',event => {
    if (!zoom || event.pointerType === 'touch' || event.button !== 0) return;
    pointer = {id:event.pointerId,x:event.clientX,y:event.clientY,left:viewport.scrollLeft,top:viewport.scrollTop};
    viewport.setPointerCapture(event.pointerId);
  });
  viewport.addEventListener('pointermove',event => {
    if (!pointer || event.pointerId !== pointer.id) return;
    viewport.scrollLeft = pointer.left + pointer.x - event.clientX;
    viewport.scrollTop = pointer.top + pointer.y - event.clientY;
  });
  viewport.addEventListener('lostpointercapture',()=>{pointer=null;});
  changeArtwork(selected);
};
})();
