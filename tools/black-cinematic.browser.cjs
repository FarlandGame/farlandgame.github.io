// Run against a built site served by tools/preview.mjs. Set FARLAND_CHROME if needed.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fixture = process.argv.includes('--fixture');
const base = process.env.FARLAND_URL || 'http://127.0.0.1:4197/';
const media = '.black-screen video';
const control = name => '[data-black-' + name + ']';

(async () => {
  const browser = await chromium.launch({executablePath:process.env.FARLAND_CHROME || undefined, headless:true, args:['--disable-gpu']});
  try {
    async function open({mobile, reduced, lang}) {
      const page = await browser.newPage({viewport:mobile ? {width:390,height:844} : {width:1280,height:720}, reducedMotion:reduced ? 'reduce' : 'no-preference'});
      const errors = [];
      const requests = [];
      page.on('pageerror', err => errors.push(err.message));
      page.on('request', req => requests.push(req.url()));
      if (fixture) {
        await page.route('**/assets/black-cinematic/*.mp4?*', route => route.continue({url:new URL('assets/reel-apex.mp4',base).href}));
        await page.route('**/assets/black-cinematic/*.jpg?*', route => route.continue({url:new URL('assets/identity-github.jpg',base).href}));
      }
      await page.goto(base + '?lang=' + lang);
      await page.locator('[data-language="' + lang + '"]').click({timeout:50000});
      await page.locator('[data-theme=black]').waitFor({timeout:25000});
      assert(!requests.some(u => u.includes('black-cinematic/')), 'no early black media');
      return {page,errors};
    }
    const {page,errors} = await open({lang:'fa'});
    const black = page.locator('[data-theme=black]');
    const btn = key => page.locator(control(key));
    await black.hover();
    assert.notEqual(await black.evaluate(b=>getComputedStyle(b,'::after').content),'none');
    await black.click();
    await page.waitForSelector('.black-screen.has-frame');
    assert.equal(await btn('enter').innerText(),'ورود به سایت');
    assert.match(await page.locator(media).getAttribute('src'),/desktop\.mp4/);
    await page.waitForFunction(s=>document.querySelector(s).currentTime > .5,media);
    const dimensions = await page.locator(media).evaluate(v=>[v.videoWidth,v.videoHeight,v.duration]);
    if (!fixture) assert(dimensions[0]>dimensions[1] && dimensions[2]>102 && dimensions[2]<103);
    await btn('mute').click();
    assert(await page.locator(media).evaluate(v=>v.muted));
    await btn('replay').evaluate(b=>b.addEventListener('click',()=>{
      b.dataset.replayPosition = String(document.querySelector('.black-screen video').currentTime);
    },{once:true}));
    await btn('replay').click();
    assert(Number(await btn('replay').getAttribute('data-replay-position')) < .05);
    // Emulated document visibility exercises the exact browser event handlers.
    await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});
    assert(await page.locator(media).evaluate(v=>v.paused));
    await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});
    await page.waitForFunction(s=>!document.querySelector(s).paused,media);
    await page.keyboard.press('Escape');
    await black.waitFor();
    assert.equal(await page.locator(media).count(),0);
    assert.equal(await page.locator('.opening-theme-title').innerText(),'تم رنگی خود را انتخاب کنید');
    assert.equal(await page.evaluate(()=>localStorage.getItem('farland-theme-v1')),null);
    await black.click();
    assert.equal(await page.locator(media).count(),1);
    assert(await page.locator(media).evaluate(v=>v.muted));
    await page.waitForSelector('.black-screen.has-frame');
    if (!fixture && process.env.FARLAND_CAPTURE_DIR) {
      await page.locator(media).evaluate(v=>{v.currentTime=60;});
      await page.waitForFunction(s=>!document.querySelector(s).seeking,media);
      await page.screenshot({path:process.env.FARLAND_CAPTURE_DIR+'/desktop-site.jpg'});
    }
    await page.locator(media).evaluate(v=>{v.currentTime=Math.max(0,v.duration-.25);});
    await page.locator('#farland-opening-v4').waitFor({state:'detached'});
    assert.equal(await page.evaluate(()=>document.documentElement.dataset.farlandTheme),'black');
    assert(await page.locator('#studio').evaluate(el=>!el.inert));
    assert.equal(await page.locator('body').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(16, 17, 20)');
    assert.deepEqual(errors,[]);
    await page.close();
    console.log('Desktop hover, first frame, mute persistence, replay, visibility, Escape, repeated entry and real media end passed',dimensions);
    if (process.argv.includes('--desktop-only')) return;

    const {page:m,errors:mobileErrors} = await open({lang:'en',mobile:true,reduced:true});
    const mobileBlack = m.locator('[data-theme=black]');
    await mobileBlack.click();
    assert.equal(await m.locator(media).getAttribute('src'),null);
    await m.waitForFunction(()=>document.querySelector('.black-screen img').naturalWidth>0);
    assert.match(await m.locator('.black-screen img').evaluate(i=>i.currentSrc),fixture ? /poster-mobile|identity-github/ : /poster-mobile/);
    await m.locator(control('back')).click();
    await m.locator('[data-theme=red]').click();
    await m.waitForFunction(()=>Boolean(document.querySelector('#farland-opening-v4').dataset.redPhase));
    await mobileBlack.click();
    assert.equal(await m.locator('#farland-opening-v4').getAttribute('data-red-phase'),null);
    let rejectRequest = true;
    await m.route('**/assets/black-cinematic/mobile.mp4?*', route=>rejectRequest ? route.abort() : route.fallback());
    await m.locator(control('play')).click();
    await m.getByRole('button',{name:'Retry',exact:true}).waitFor();
    assert(await m.locator(control('enter')).isVisible());
    rejectRequest = false;
    await m.getByRole('button',{name:'Retry',exact:true}).click();
    await m.waitForSelector('.black-screen.has-frame');
    const phone = await m.locator(media).evaluate(v=>[v.videoWidth,v.videoHeight,v.duration]);
    if (!fixture) assert(phone[0]<phone[1] && phone[2]>102 && phone[2]<103);
    if (!fixture && process.env.FARLAND_CAPTURE_DIR) {
      await m.locator(media).evaluate(v=>{v.currentTime=60;});
      await m.waitForFunction(s=>!document.querySelector(s).seeking,media);
      await m.screenshot({path:process.env.FARLAND_CAPTURE_DIR+'/mobile-site.jpg'});
    }
    await m.setViewportSize({width:844,height:390});
    assert.equal(await m.locator(media).evaluate(v=>getComputedStyle(v).objectFit),'contain');
    await m.locator(control('back')).click();
    await mobileBlack.focus();
    await m.keyboard.press('Enter');
    await m.keyboard.press('Tab');
    assert(await m.evaluate(()=>Boolean(document.activeElement.closest('.black-screen'))));
    // Hold the network at the start and reject a single autoplay request.
    // The retry comes from a new trusted click, as it would on a phone.
    await m.locator(media).evaluate(v=>{
      v.play = function () {delete this.play;return Promise.reject(new DOMException('Gesture required','NotAllowedError'));};
    });
    let releaseMedia;
    const hold = new Promise(resolve=>{releaseMedia=resolve;});
    await m.route('**/assets/black-cinematic/desktop.mp4?*', async r=>{await hold;await r.fallback();});
    await m.locator(control('play')).click();
    await m.getByText('Select Play film to start.').waitFor();
    await m.locator(control('play')).click();
    await m.getByText('Loading film…').waitFor();
    assert.equal(await m.locator(media).evaluate(v=>v.currentTime),0);
    assert(await m.locator(control('enter')).isVisible());
    releaseMedia();
    await m.waitForSelector('.black-screen.has-frame');
    await m.locator(control('enter')).click();
    assert(await m.locator('#studio').evaluate(el=>!el.inert));
    assert.deepEqual(mobileErrors,[]);
    await m.close();
    console.log('Mobile still route, poster, red selection and teardown, retry, rotation, keyboard focus, blocked play, slow loading and skip passed',phone);
    for (const [lang,enter] of Object.entries({ja:'サイトへ',ru:'На сайт',es:'Entrar al sitio',ko:'사이트 입장'})) {
      const {page:localized,errors} = await open({lang,reduced:true});
      await localized.locator('[data-theme=black]').click();
      assert.equal(await localized.locator(control('enter')).innerText(),enter);
      assert.equal(await localized.evaluate(()=>localStorage.getItem('farland-language')),lang);
      await localized.locator(control('back')).click();
      await localized.locator('[data-theme=green]').click();
      assert.equal(await localized.evaluate(()=>document.documentElement.dataset.farlandTheme),'green');
      assert.deepEqual(errors,[]);
      await localized.close();
    }
    console.log('All six selector languages and switching to a regular theme passed.');
  } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
