document.fonts.ready.then(() => {
  gsap.registerPlugin(MotionPathPlugin);
  const stage = document.querySelector('#stage');
  const duration = 30;
  const master = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
  const cues = {
    question: 0.76,
    titleStart: 4.35,
    titleBeat2: 4.53,
    titleBeat3: 4.79,
    titleEnd: 5.00,
    chatOpen: 7.18,
    reply: 8.82,
    customerDetail: 12.00,
    extractStart: 16.65,
    extractBike: 17.02,
    extractDay: 17.36,
    transfer: 18.58,
    transferArrival: 21.30,
    confirmation: 22.64,
    close: 27.48,
  };
  Object.entries(cues).forEach(([event, mark]) => master.addLabel(event, mark));

  function enter(selector, time, from = {}, seconds = 0.48) {
    master.fromTo(selector, { autoAlpha: 0, ...from }, {
      autoAlpha: 1, x: 0, y: 0, scale: 1, duration: seconds, immediateRender: false,
    }, time);
  }

  function show(scene, time) {
    master.set(scene, { visibility: 'visible' }, time);
  }

  function hide(scene, time) {
    master.set(scene, { visibility: 'hidden' }, time);
  }

  function registerStroke(selector) {
    [...document.querySelectorAll(selector)].forEach(path => {
      const length = path.getTotalLength();
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
    });
    return selector;
  }

  function draw(selector, time, seconds = 0.8, stagger = 0) {
    master.to(selector, { strokeDashoffset: 0, duration: seconds, stagger, ease: 'none' }, time);
  }

  gsap.set('.incoming,.sample-label,.statement-wrap h2 span,.chat .reply,.chat .answer,.field,.order-destination,.route-origin,.route-target,.route-orbit,.route-signal,.order-card,.end-copy', { autoAlpha: 0 });

  draw(registerStroke('.frame'), 0.04, 0.94);
  draw(registerStroke('.details'), 0.28, 0.72);
  draw(registerStroke('.brake-focus,.brake-guide'), 0.38, 0.84, 0.08);
  enter('.incoming', 'question-=0.22', { x: 65, scale: 0.96 }, 0.56);
  enter('.sample-label', 0.98, { y: 8 }, 0.40);
  master.to('.bike-rig', { scale: 1.16, x: -82, y: -22, ease: 'sine.inOut', duration: 1.46 }, 1.35);

  show('#statement', 4.2);
  hide('#opening', 4.2);
  const words = document.querySelectorAll('.statement-wrap h2 span');
  ['titleStart', 'titleBeat2', 'titleBeat3', 'titleEnd'].forEach((beat, index) => {
    enter(words[index], beat, { y: 19 }, 0.31);
  });
  draw(registerStroke('.title-stroke path'), 4.78, 0.48);

  show('#conversation', 6.84);
  master.fromTo('#conversation', { clipPath: 'inset(47% 38% 47% 38% round 160px)' }, {
    clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 0.65, ease: 'power3.inOut', immediateRender: false,
  }, 6.84);
  hide('#statement', 7.49);
  enter('.chat .reply', 'reply-=0.22', { x: 28, y: 26 }, 0.52);
  master.to('.chat-context', { x: -108, autoAlpha: 0, duration: 0.65 }, 9.9);
  master.to('.chat-world', { scale: 1.22, x: -246, ease: 'sine.inOut', duration: 1.22 }, 10.06);
  enter('.chat .answer', 'customerDetail-=0.22', { x: -20, y: 20 }, 0.54);

  show('#handoff', 16.2);
  hide('#conversation', 16.2);
  enter('.field:nth-child(1)', 'extractStart-=0.14', { x: -28 }, 0.41);
  enter('.field:nth-child(2)', 'extractBike-=0.14', { x: -28 }, 0.41);
  enter('.field:nth-child(3)', 'extractDay-=0.14', { x: -28 }, 0.41);
  enter('.order-destination', 18.01, { y: 20 }, 0.52);
  enter('.route-origin', 18.25, {}, 0.32);
  enter('.route-target', 18.08, {}, 0.42);
  draw(registerStroke('.route-branch'), 'extractStart+=0.08', 0.52, 0.30);
  const route = document.querySelector('.route-main');
  const signal = document.querySelector('.route-signal');
  const routeLength = route.getTotalLength();
  gsap.set(route, { strokeDasharray: routeLength, strokeDashoffset: routeLength });
  const routeTravel = cues.transferArrival - cues.transfer;
  master.to(route, { strokeDashoffset: 0, duration: routeTravel, ease: 'sine.inOut' }, 'transfer');
  master.to(signal, {
    motionPath: { path: route, align: route, alignOrigin: [0.5, 0.5] },
    duration: routeTravel, ease: 'sine.inOut',
  }, 'transfer');
  master.to(signal, { autoAlpha: 1, duration: 0.10 }, 'transfer+=0.06');
  master.to(signal, { autoAlpha: 0, duration: 0.20 }, 'transferArrival');
  master.fromTo('.route-orbit', { autoAlpha: 0, scale: 0.7, transformOrigin: '50% 50%' }, {
    autoAlpha: 1, scale: 1, duration: 0.36, immediateRender: false,
  }, 'transferArrival-=0.15');
  master.to('.route-orbit', { autoAlpha: 0, scale: 1.34, duration: 0.54 }, 'transferArrival+=0.19');

  show('#order', 21.85);
  master.to('#order', { clipPath: 'circle(1780px at 1495px 650px)', duration: 0.82, ease: 'power3.inOut' }, 21.85);
  enter('.order-card', 'confirmation-=0.34', { x: 42, y: 23, scale: 0.985 }, 0.47);
  hide('#handoff', 22.67);

  show('#closing', 27.12);
  hide('#order', 27.12);
  enter('.end-copy', 'close-=0.36', { y: 24 }, 0.57);
  master.to(stage, { '--timeline-end': 1, duration: 0.01 }, duration - 0.01);

  window.reelCueTimes = cues;
  window.__renderFrame = (seconds) => master.pause().time(Math.max(0, Math.min(duration, seconds)), false);
  window.__renderFrame(0);
  if (!new URLSearchParams(location.search).has('render')) master.play();
});
