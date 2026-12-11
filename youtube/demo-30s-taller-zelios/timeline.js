document.fonts.ready.then(() => {
  gsap.registerPlugin(MotionPathPlugin);
  const duration = 30;
  const master = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
  const cueTimes = {
    question: 0.52,
    reply: 4.66,
    customerDetail: 8.82,
    titleStart: 13.76,
    titleBeat2: 13.98,
    titleBeat3: 14.20,
    titleEnd: 14.43,
    extractStart: 17.00,
    extractBike: 17.42,
    extractDay: 17.84,
    transfer: 19.54,
    transferArrival: 22.45,
    confirmation: 23.66,
    close: 27.73,
  };
  Object.entries(cueTimes).forEach(([name, time]) => master.addLabel(name, time));

  function show(scene, at) {
    master.set(scene, { visibility: 'visible' }, at);
  }

  function hide(scene, at) {
    master.set(scene, { visibility: 'hidden' }, at);
  }

  function enter(target, at, from, seconds) {
    gsap.set(target, { autoAlpha: 0 });
    master.fromTo(target, { ...from, autoAlpha: 0 }, {
      autoAlpha: 1, x: 0, y: 0, scale: 1, duration: seconds, immediateRender: false,
    }, at);
  }

  const ring = document.querySelector('.workshop-rotor');
  gsap.set('.chat-world', { scale: 1.08, x: 108, y: 23 });
  gsap.set('.question', { transformOrigin: '0 0' });
  enter('.question', 'question-=0.34', { x: -45, y: 12, scale: .97 }, .48);
  master.to('.chat-world', { scale: 1.14, x: 150, y: -15, duration: 1.52, ease: 'sine.inOut' }, .21);
  master.to(ring, { rotation: 10, x: 35, y: -18, duration: 2, ease: 'sine.inOut' }, .15);
  master.to('.rear-left', { x: 70, y: -24, duration: 1.72, ease: 'sine.inOut' }, .16);

  master.to('.chat-world', { scale: .90, x: -101, y: -32, duration: 1.02, ease: 'power2.inOut' }, 4.02);
  master.to('.rear-right', { x: -95, y: 13, duration: 1.04, ease: 'sine.inOut' }, 4.02);
  master.to('.rear-left', { x: -42, y: 9, duration: 1.17, ease: 'sine.inOut' }, 4.05);
  master.to('.question', { scale: .84, autoAlpha: .68, duration: .52 }, 4.2);
  enter('.reply', 'reply-=0.24', { x: 40, y: 26, scale: .97 }, .55);

  master.to('.chat-world', { scale: 1.14, x: 96, y: -185, duration: 1.08, ease: 'power2.inOut' }, 8.25);
  master.to('.chat-header', { autoAlpha: 0, duration: .4 }, 8.15);
  master.to('.rear-right', { x: 56, y: -24, duration: 1.24, ease: 'sine.inOut' }, 8.28);
  master.to(ring, { rotation: 17, x: 64, y: -77, duration: 1.33, ease: 'sine.inOut' }, 8.25);
  enter('.answer', 'customerDetail-=0.23', { x: -36, y: 22, scale: .97 }, .53);
  master.to('.answer mark', { '--highlight': '100%', duration: .55, stagger: .36, ease: 'power1.inOut' }, 10.26);

  show('#statement', 13.33);
  master.fromTo('#statement', { clipPath: 'inset(68% 50% 17% 27% round 32px)' }, {
    clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: .67, ease: 'power3.inOut', immediateRender: false,
  }, 13.33);
  master.fromTo('.bridge-halo', { x: -160, y: 80 }, { x: 0, y: 0, duration: 1.42, ease: 'sine.out' }, 13.34);
  master.fromTo('.bridge-ring', { scale: .8 }, { scale: 1, duration: 1.28, ease: 'power2.out' }, 13.42);
  hide('#conversation', 14);
  const words = document.querySelectorAll('.statement b');
  ['titleStart', 'titleBeat2', 'titleBeat3', 'titleEnd'].forEach((label, index) => {
    enter(words[index], label, { y: 142 }, .43);
  });

  show('#handoff', 16.34);
  master.fromTo('#handoff', { clipPath: 'inset(100% 0% 0% 0%)' }, {
    clipPath: 'inset(0% 0% 0% 0%)', duration: .54, ease: 'power3.inOut', immediateRender: false,
  }, 16.34);
  hide('#statement', 16.88);
  enter('.data-heading', 16.41, { y: 35 }, .57);
  enter('.data-labels', 16.72, { y: 16 }, .54);
  enter('.ticket', 18.18, { x: 50, y: 26, scale: .94 }, .83);
  enter('.back-one', 18.21, { x: 59, y: -29, scale: .94 }, .80);
  enter('.back-two', 18.24, { x: 85, y: -47, scale: .94 }, .80);
  master.to('.back-one', { x: 21, y: -23, duration: .8, ease: 'sine.out' }, 19.09);
  master.to('.back-two', { x: 42, y: -45, duration: .8, ease: 'sine.out' }, 19.09);

  const routes = [
    { chip: '.chip-service', path: '#service-route', y: 526, extract: 'extractStart', launch: 19.54, arrival: 21.84 },
    { chip: '.chip-bike', path: '#bike-route', y: 608, extract: 'extractBike', launch: 19.85, arrival: 22.15 },
    { chip: '.chip-time', path: '#time-route', y: 690, extract: 'extractDay', launch: 20.15, arrival: cueTimes.transferArrival },
  ];
  for (const {chip, path, y, extract, launch, arrival} of routes) {
    const trace = document.querySelector(path);
    const length = trace.getTotalLength();
    gsap.set(trace, { strokeDasharray: length, strokeDashoffset: length });
    gsap.set(chip, { x: 361, y: y - 31, autoAlpha: 0 });
    master.fromTo(chip, { x: 329, autoAlpha: 0 }, {
      x: 361, autoAlpha: 1, duration: .42, immediateRender: false,
    }, extract + '-=0.15');
    master.to(trace, { strokeDashoffset: 0, duration: 1.24, ease: 'power1.inOut' }, launch - .27);
    master.to(chip, {
      motionPath: { path: trace, align: trace, alignOrigin: [.5, .5] },
      duration: arrival - launch, ease: 'sine.inOut',
    }, launch);
    master.to(chip, { scale: .69, duration: .37, ease: 'sine.inOut' }, launch);
    master.to(chip, { scale: 1, duration: .38, ease: 'sine.inOut' }, arrival - .38);
  }
  enter('.route-junction', 19.49, { scale: .7 }, .43);
  gsap.set('.route-orbit', { transformOrigin: '50% 50%', opacity: 0 });
  master.fromTo('.route-orbit', { opacity: 0, scale: .65 }, {
    opacity: .64, scale: 1.08, duration: .35, immediateRender: false,
  }, 20.78);
  master.to('.route-orbit', { opacity: 0, scale: 1.45, duration: .59 }, 21.13);

  master.to('.data-heading,.data-labels', { autoAlpha: 0, duration: .30 }, 21.83);
  master.to('.handoff-world', { scale: 1.40, x: -1001, y: -254, duration: 1.26, ease: 'power2.inOut' }, 21.98);
  master.to('.rails', { autoAlpha: 0, duration: .53 }, 22.46);
  master.to('.routing-glow', { x: -450, duration: 1.3, ease: 'sine.inOut' }, 21.98);
  enter('.ticket-status', 'confirmation-=0.22', { y: 13 }, .48);

  show('#closing', 27.44);
  master.fromTo('#closing', { clipPath: 'circle(0% at 50% 51%)' }, {
    clipPath: 'circle(80% at 50% 51%)', duration: .60, ease: 'power3.inOut', immediateRender: false,
  }, 27.44);
  hide('#handoff', 28.04);
  enter('.end-copy', 'close-=0.11', { y: 22, scale: .98 }, .48);

  master.set('#stage', { '--timeline-end': 1 }, duration);
  window.reelCueTimes = cueTimes;
  window.__renderFrame = (seconds) => master.pause().time(Math.max(0, Math.min(duration, seconds)), false);
  window.__renderFrame(0);
  if (!new URLSearchParams(location.search).has('render')) master.play();
});
