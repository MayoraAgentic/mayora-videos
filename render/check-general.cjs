const assert=require('node:assert/strict');
const {openFilm}=require('./browser.cjs');
(async()=>{
  const soundMotion=process.env.SOUND_MOTION==='1';
  const film=await openFilm({entry:'Mayora General.html',soundMotion}),{page}=film;
  const seek=t=>page.evaluate(t=>window.__renderFrame(t),t);
  const visible=selector=>page.$eval(selector,el=>{
    let opacity=1;for(let p=el;p;p=p.parentElement){const s=getComputedStyle(p);if(s.visibility==='hidden')return false;opacity*=Number(s.opacity);}return opacity>.99;
  });
  const opacity=selector=>page.$eval(selector,el=>{let a=1;for(let p=el;p;p=p.parentElement)a*=Number(getComputedStyle(p).opacity);return a;});
  const rect=selector=>page.$eval(selector,el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,cx:(r.left+r.right)/2,cy:(r.top+r.bottom)/2,right:r.right,bottom:r.bottom};});
  const snapshot=()=>page.evaluate(()=>Array.from(document.querySelectorAll('#film-root *')).map(el=>{
    let alpha=1;for(let p=el;p;p=p.parentElement){const s=getComputedStyle(p);if(s.visibility==='hidden')return null;alpha*=Number(s.opacity);}if(alpha<.001)return null;
    const r=el.getBoundingClientRect(),s=getComputedStyle(el);
    return [s.opacity,s.transform,s.clipPath,...[r.x,r.y,r.width,r.height].map(v=>Math.round(v*100)/100)];
  }));
  try{
    const info=await page.evaluate(()=>({duration:window.__filmTimeline.duration(),labels:window.__filmTimeline.labels,engine:window.__filmInfo.engine}));
    assert.equal(info.duration,55);assert.equal(info.engine,'GSAP');assert.equal(Object.keys(info.labels).length,7);
    for(const [t,selector] of [[2.4,'[data-wait-state]'],[5.7,'[data-problem="repeat"]'],[9.1,'[data-missing]'],[14.8,'[data-solution-description]'],[22.3,'[data-g-approval]'],[26.9,'[data-g-connected]'],[42.3,'[data-g-team]'],[46.5,'[data-g-check]'],[52,'[data-g-cta]']]){
      await seek(t);assert(await visible(selector),`${selector} not readable at ${t}s`);
    }
    if(soundMotion){
      for(const [t,beat] of [[2.4,'wait'],[5.7,'repeat'],[9.1,'lost']]){
        await seek(t);
        const title=`[data-problem="${beat}"] .g-title`;
        const bounds=await rect(title);
        assert(await visible(title) && bounds.x>=0 && bounds.right<=1920, `Opening title clipped at ${t}s`);
      }
      const cameraIsStatic=await page.evaluate(()=>{
        const world=document.querySelector('[data-camera-world]');
        for(let frame=0;frame<=11.2*60;frame++){
          window.__renderFrame(frame/60);
          if(!new DOMMatrix(getComputedStyle(world).transform).isIdentity)return false;
        }
        return true;
      });
      assert(cameraIsStatic,'Camera moves during the opening problem scenes');
    }
    for(const [t,selector] of [[19.8,'[data-g-agent]'],[40.3,'[data-g-request]']]){await seek(t);assert.equal(await opacity(selector),0,`Premature destination: ${selector}`);}
    await seek(22.3);const agent=await rect('[data-g-agent]'),ready=await rect('[data-g-ready]');assert(Math.abs(agent.cx-ready.cx)<.1,'Ready badge is not centered');
    await seek(24.9);const connecting=await rect('[data-g-connecting]');
    await seek(26.9);const active=await rect('[data-g-connected]');assert(Math.abs(connecting.cx-960)<.1&&Math.abs(active.cx-960)<.1&&Math.abs(active.cy-connecting.cy)<.1,'State replacement shifts position');
    assert.equal(await page.$eval('[data-camera-world]',el=>new DOMMatrix(getComputedStyle(el).transform).a),1,'Connection should be a static wide shot');
    await seek(39.2);
    const phone=await rect('[data-g-phone]'),input=await rect('.g-phone-input');
    for(const id of ['hello','options','interest','details','email','handoff']){
      const selector=`[data-g-message="${id}"]`;assert(await visible(selector),`Missing customer message: ${id}`);const r=await rect(selector);
      assert(r.x>=phone.x&&r.right<=phone.right&&r.bottom<=input.y&&r.y>=0&&r.bottom<=1080,`Clipped conversation: ${id}`);
    }
    for(const [t,selector] of [[2.4,'.g-wait-window'],[5.7,'.g-repeat-stack'],[9.1,'.g-lost-stack'],[22.3,'[data-g-approval]'],[26.9,'[data-g-connected]'],[39.2,'[data-g-phone]'],[42.3,'[data-g-ticket]'],[46.5,'.g-outcome-copy'],[52,'.g-closing-copy']]){
      await seek(t);const r=await rect(selector);assert(r.x>=0&&r.y>=0&&r.right<=1920&&r.bottom<=1080,`Focus outside frame: ${selector}`);
    }
    await seek(42.3);assert(await page.$eval('[data-g-ticket]',el=>el.textContent.includes('Por preparar')&&el.textContent.includes('Tu equipo confirma precio y entrega.')),'False sales completion claim');
    const localTicket=()=>page.$eval('[data-g-ticket]',el=>[el.offsetLeft,el.offsetTop,el.offsetWidth,el.offsetHeight]);const before=await localTicket();await seek(46.5);assert.deepEqual(await localTicket(),before,'Handoff replaces or moves the request locally');
    const text=await page.$eval('#film-root',el=>el.textContent);assert(!/domingo|21:07|500\.000|limpieza facial/i.test(text),'Old campaign details leaked into general film');
    await seek(49.05);assert(await page.$eval('[data-g-scene="closing"]',el=>getComputedStyle(el).clipPath.includes('at 50% 50%')),'Off-center closing reveal');
    const times=[0,2.4,3.6,5.7,9.1,14.8,18.5,19.6,21.9,24.9,26.9,30.1,34.2,39.2,40.2,42.3,46.5,49.05,52,54.9];
    const expected=new Map();for(const t of times){await seek(t);expected.set(t,await snapshot());}
    for(const t of [...times].reverse()){await seek(t);assert.deepEqual(await snapshot(),expected.get(t),`Reverse seek changes composition at ${t}s`);}
    assert.deepEqual(film.errors,[]);console.log(JSON.stringify({duration:55,chapters:7,problems:3,conversation:'six complete readable messages',handoff:'pending human quotation, same artifact retained',camera:'destination timing and centered statuses passed',reverseSeek:'passed',browserErrors:0},null,2));
  }finally{await film.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
