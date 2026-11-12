const assert=require('node:assert/strict');
const {openFilm}=require('./browser.cjs');
(async()=>{
  const film=await openFilm(),{page}=film;
  const frame=async t=>{
    await page.evaluate(t=>window.__renderFrame(t),t);
    return page.evaluate(()=>Array.from(document.querySelectorAll('#film-root *')).map(el=>{
      const s=getComputedStyle(el),r=el.getBoundingClientRect();
      let opacity=1;
      for(let p=el;p&&p.id!=='root';p=p.parentElement)opacity*=Number(getComputedStyle(p).opacity);
      if(opacity<.001||s.visibility==='hidden')return [false];
      return [true,s.opacity,s.visibility,Array.from(new DOMMatrix(s.transform==='none'?undefined:s.transform).toFloat64Array()),s.clipPath,s.color,s.backgroundColor,...[r.x,r.y,r.width,r.height].map(v=>Math.round(v*100)/100)];
    }));
  };
  const visible=selector=>page.$eval(selector,el=>{
    let opacity=1;for(let p=el;p&&p.id!=='root';p=p.parentElement)opacity*=Number(getComputedStyle(p).opacity);
    return opacity>.99&&getComputedStyle(el).visibility!=='hidden';
  });
  try{
    const info=await page.evaluate(()=>({info:window.__filmInfo,duration:window.__filmTimeline.duration(),labels:window.__filmTimeline.labels}));
    assert.equal(info.info.engine,'GSAP');assert.equal(info.duration,55);assert.equal(Object.keys(info.labels).length,7);
    const times=[0,2.4,5.8,10.5,14,17,20.9,23.7,26.4,29.4,31.7,34.5,37.7,39.7,41.7,46.5,50.5,54.9];
    const expected=new Map();for(const t of times)expected.set(t,await frame(t));
    for(const t of [...times].reverse())assert.deepEqual(await frame(t),expected.get(t),`Seek changed visible composition at ${t}s`);
    await frame(10.5);for(const id of ['business','sources'])assert(await visible(`[data-message="${id}"]`),`Discovery message hidden: ${id}`);
    await frame(20.9);assert(await visible('[data-approval]'),'Owner approval missing');
    const centered=await page.evaluate(()=>{
      const card=document.querySelector('[data-agent-blueprint]').getBoundingClientRect();
      const ready=document.querySelector('[data-agent-ready]').getBoundingClientRect();
      return Math.abs((card.left+card.right-ready.left-ready.right)/2)<.1;
    });assert(centered,'Ready badge is not centered within the agent card');
    await frame(49.05);assert(await page.$eval('[data-scene="closing"]',el=>getComputedStyle(el).clipPath.includes('at 50% 50%')),'Closing circle does not originate at screen center');

    await frame(26.4);assert(await visible('[data-connected]'),'Activation missing');
    const statusCenter=selector=>page.$eval(selector,el=>{const r=el.getBoundingClientRect();return {x:(r.left+r.right)/2,y:(r.top+r.bottom)/2};});
    const activeCenter=await statusCenter('[data-connected]');
    await frame(23.7);assert(await visible('[data-connecting]'));
    const connectingCenter=await statusCenter('[data-connecting]');
    assert(Math.abs(connectingCenter.x-960)<.1&&Math.abs(activeCenter.x-960)<.1,'Connection status is not centered between the nodes');
    assert(Math.abs(connectingCenter.y-activeCenter.y)<.1,'Connecting and active statuses occupy different positions');

    await frame(37.7);
    for(const id of ['question','answer','request','confirmation'])assert(await visible(`[data-message="${id}"]`),`Customer message hidden: ${id}`);
    const bounds=await page.evaluate(()=>{
      const phone=document.querySelector('[data-phone]').getBoundingClientRect(),footer=document.querySelector('.phone-input').getBoundingClientRect();
      return Array.from(document.querySelectorAll('[data-phone] [data-message]')).map(el=>{const r=el.getBoundingClientRect();return r.left>=phone.left&&r.right<=phone.right&&r.bottom<=footer.top;});
    });
    assert(bounds.every(Boolean),'Conversation is clipped by phone frame or input');
    await frame(41.7);assert(await visible('[data-team-notification]'),'Team handoff missing');
    const ticket=()=>page.$eval('[data-opportunity-card]',el=>{return [el.offsetLeft,el.offsetTop,el.offsetWidth,el.offsetHeight];});
    const before=await ticket();await frame(46.5);assert.deepEqual(await ticket(),before,'Request moves during business-result handoff');
    assert(await visible('[data-opportunity-card]'),'Request missing from outcome');
    assert(await page.$eval('[data-opportunity-card]',el=>el.textContent.includes('Por confirmar')&&el.textContent.includes('confirma la disponibilidad')),'Appointment is presented as confirmed');
    for(const [time,selector] of [[2.95,'[data-notification]'],[9.6,'[data-document-tray]'],[20.9,'[data-approval]'],[26.4,'[data-connected]'],[37.7,'[data-phone]'],[41.7,'[data-opportunity-card]']]){
      await frame(time);
      assert(await page.$eval(selector,el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=1920&&r.bottom<=1080;}),`Camera clips focus ${selector} at ${time}s`);
    }
    assert(await page.evaluate(()=>document.querySelector('[data-camera-world]').contains(document.querySelector('[data-phone]'))&&!document.querySelector('[data-camera-world]').contains(document.querySelector('[data-scene="closing"]'))));
    for(const [time,selector] of [[8.9,'[data-document-tray]'],[15.8,'[data-agent-blueprint]'],[20.2,'[data-approval]'],[25.7,'[data-connected]'],[39.7,'[data-opportunity]']]){
      await frame(time);
      const opacity=await page.$eval(selector,el=>{let value=1;for(let p=el;p&&p.id!=='root';p=p.parentElement)value*=Number(getComputedStyle(p).opacity);return value;});
      assert.equal(opacity,0,`Destination appears before camera arrival: ${selector} at ${time}s`);
    }
    const camera=()=>page.$eval('[data-camera-world]',el=>Array.from(new DOMMatrix(getComputedStyle(el).transform).toFloat64Array()));
    await frame(1.1);assert.equal((await camera())[0],1,'Initial 2.5% zoom was not removed');
    for(const t of [2.6,3.05,3.8,22.5,23.7,25.4,26.4,27.5,45.3,46.5,48.5]){
      await frame(t);assert.deepEqual(await camera(),Array.from({length:16},(_,i)=>i%5===0?1:0),`Removed camera move remains at ${t}s`);
    }
    await frame(37.7);const closeup=await camera();assert(closeup[0]>1.1);
    await frame(48.8);assert.deepEqual(await camera(),Array.from({length:16},(_,i)=>i%5===0?1:0));
    await frame(52);assert(await visible('[data-closing-price]'));assert(await visible('.operating-cost'));assert(await visible('[data-closing-cta]'));
    await frame(30);await page.evaluate(()=>window.__filmTimeline.play());await new Promise(resolve=>setTimeout(resolve,120));
    assert(await page.evaluate(()=>window.__filmTimeline.time()>30),'Playback did not advance');
    await page.evaluate(()=>window.__seek(30));await new Promise(resolve=>setTimeout(resolve,80));
    assert.equal(await page.evaluate(()=>window.__filmTimeline.time()),30,'Pause or seek failed');
    assert.deepEqual(film.errors,[]);
    console.log(JSON.stringify({engine:info.info.version,duration:55,chapters:7,checkedFrames:times.length,backwardsSeek:'identical visible geometry and properties',conversation:'visible and unclipped',requestHandoff:'same ticket, pending human confirmation',playPause:'passed'},null,2));
  }finally{await film.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
