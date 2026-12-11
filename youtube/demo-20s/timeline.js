document.fonts.ready.then(() => {
  const duration = 20;
  const master = gsap.timeline({ paused: true, defaults: { duration: 0.48, ease: 'power2.out' } });

  function enter(target, position, offset = 24) {
    master.fromTo(target, { autoAlpha: 0, y: offset }, {
      autoAlpha: 1, y: 0, immediateRender: false,
    }, position);
  }

  function hideShot(target, position) {
    master.set(target, { autoAlpha: 0 }, position);
  }

  gsap.set('#solution, #example, #outcome, .inbox, .waiting, #answer, #email, .request, .status, .signal, #solution .copy, .connection, #outcome .copy, #example .copy, .thread', { autoAlpha: 0 });
  master.addLabel('problem', 0);
  enter('.inbox', 0.18, 35);
  enter('.waiting', 0.75, 12);
  master.addLabel('solution', 4);
  master.set('#solution', { autoAlpha: 1 }, 'solution');
  master.fromTo('#solution', { clipPath: 'inset(0 0 0 100%)' }, {
    clipPath: 'inset(0 0 0 0%)', duration: 0.66, ease: 'power2.inOut', immediateRender: false,
  }, 'solution');
  hideShot('#problem', 'solution+=0.66');
  enter('#solution .copy', 'solution+=0.44', 14);
  enter('.connection', 'solution+=0.30', 0);
  master.set('.signal', { autoAlpha: 1 }, 'solution+=0.72');
  master.to('.signal', { x: 180, duration: 0.94, ease: 'sine.inOut' }, 'solution+=0.72');
  master.to('.signal', { autoAlpha: 0, duration: 0.15 }, 'solution+=1.62');
  master.addLabel('example', 8);
  master.to('#solution .copy, .connection', { autoAlpha: 0, duration: 0.22, ease: 'power1.in' }, 'example');
  master.set('#example', { autoAlpha: 1 }, 'example+=0.22');
  enter('#example .copy, .thread', 'example+=0.22', 15);
  hideShot('#solution', 'example+=0.22');
  enter('#answer', 9, 18);
  enter('#email', 11.6, 18);
  master.addLabel('outcome', 14.5);
  master.to('#example .copy', { autoAlpha: 0, duration: 0.18, ease: 'power1.in' }, 'outcome');
  master.set('#outcome', { autoAlpha: 1 }, 'outcome');
  master.fromTo('#outcome', { clipPath: 'circle(0% at 50% 50%)' }, {
    clipPath: 'circle(110% at 50% 50%)', duration: 0.72, ease: 'sine.inOut', immediateRender: false,
  }, 'outcome');
  hideShot('#example', 'outcome+=0.72');
  enter('#outcome .copy', 'outcome+=0.32', 14);
  master.to('.brand', { color: '#fafaf7', duration: 0.25 }, 'outcome+=0.59');
  master.to('.brand img', { filter: 'brightness(0) invert(1)', duration: 0.25 }, 'outcome+=0.59');
  enter('.request', 'outcome+=0.45', 24);
  enter('.status', 'outcome+=0.66', 12);
  master.to({}, { duration: 0.1 }, duration - 0.1);

  window.reelCueTimes = {
    problem: 0,
    notification: 0.3,
    waiting: 0.86,
    solution: master.labels.solution,
    connected: 5.62,
    example: master.labels.example,
    answer: 9.12,
    email: 11.72,
    outcome: master.labels.outcome,
    request: 15.28,
  };
  window.__renderFrame = (seconds) => {
    master.pause().time(Math.max(0, Math.min(duration, seconds)), false);
  };
  window.__renderFrame(0);
  if (!new URLSearchParams(location.search).has('render')) master.play();
});
