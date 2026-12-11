(async () => {
  await document.fonts.ready;
  await Promise.all(Array.from(document.images, image => image.decode()));

  gsap.registerPlugin(SplitText, Flip, MotionPathPlugin, CustomEase);
  const ease = CustomEase.create('mayoraShot', '0.42,0,0.32,1');
  const title = SplitText.create('.business-name h1', {type: 'lines', mask: 'lines'});
  const closingTitle = SplitText.create('#end-card h2', {type: 'lines', mask: 'lines'});
  const previewFit = Flip.fit('#thread', '#chat-preview', {scale: true, getVars: true});

  const film = gsap.timeline({ paused: true });
  const times = {
    conversation: 4.54,
    question: 5.6,
    answer: 8.12,
    followup: 10.95,
    hours: 13.68,
    closing: 16.7,
    end: 20,
  };
  for (const [name, time] of Object.entries(times)) film.addLabel(name, time);

  function enter(target, at, {x = 0, y = 22, duration = .52} = {}) {
    film.fromTo(target, {autoAlpha: 0, x, y}, {
      autoAlpha: 1, x: 0, y: 0, duration, ease: 'power2.out',
    }, at);
  }

  function camera(target, at, focusX, focusY, scale, duration) {
    film.to(target, {
      x: 540 - focusX * scale,
      y: 960 - focusY * scale,
      scale,
      transformOrigin: '0 0',
      duration,
      ease,
    }, at);
  }

  function reveal(target, at, start, end, duration) {
    film.set(target, {autoAlpha: 1}, at);
    film.fromTo(target, {clipPath: start}, {
      clipPath: end, duration, ease: 'sine.inOut',
    }, at);
  }

  const opening = gsap.timeline();
  opening.fromTo('#business-shot', {x: 90, y: 104, scale: .93}, {
    motionPath: {path: [{x: 90, y: 104}, {x: 44, y: 44}, {x: 0, y: 0}]},
    scale: 1, transformOrigin: '0 0', duration: 1.30, ease,
  }, 0);
  opening.fromTo(title.lines, {yPercent: 108}, {
    yPercent: 0, stagger: .14, duration: .76, ease: 'power2.out',
  }, .26);
  opening.fromTo('.wheel', {rotation: 24, x: 46}, {
    rotation: 0, x: 0, duration: 1.30, ease: 'power2.out',
  }, 0);
  opening.fromTo('.wheel', {autoAlpha: 0}, {autoAlpha: 1, duration: .48}, .08);
  film.add(opening, 0);
  enter('#business .brand', .08);
  enter('.business-name .eyebrow', .18, {y: 10});
  enter('.service', .69, {y: 24});

  camera('#business-shot', 3.96, 568, 925, 1.13, .96);
  reveal('#demo', 'conversation', 'circle(0% at 81% 53%)', 'circle(110% at 81% 53%)', .88);
  film.set('#business', {autoAlpha: 0}, 5.43);

  // Measure both layouts once and play the fitted transform on the master timeline.
  const chat = gsap.timeline();
  chat.fromTo('#thread', {...previewFit, autoAlpha: 0, borderRadius: 95}, {
    autoAlpha: 1, duration: .19,
  }, 0);
  chat.to('#thread', {
    x: 0, y: 0, scaleX: 1, scaleY: 1, borderRadius: 26, duration: .76, ease,
  }, .15);
  chat.fromTo('#chat-preview', {autoAlpha: 0}, {autoAlpha: 1, duration: .18}, 0);
  chat.to('#chat-preview', {autoAlpha: 0, y: -38, duration: .24, ease: 'power2.in'}, .38);
  chat.fromTo('#thread header', {autoAlpha: 0, y: 18}, {
    autoAlpha: 1, y: 0, duration: .42, ease: 'power2.out',
  }, .43);
  film.add(chat, 4.66);

  enter('#question', 'question', {x: -40, y: 8});
  camera('#chat-shot', 7.18, 532, 889, 1.15, .98);
  enter('#answer', 'answer', {x: 42, y: 8});
  enter('#followup', 'followup', {x: -34, y: 8});
  camera('#chat-shot', 12.72, 532, 984, 1.15, .98);
  enter('#hours', 'hours', {x: 42, y: 8});

  reveal('#end-card', 'closing', 'circle(0% at 50% 50%)', 'circle(112% at 50% 50%)', .91);
  film.set('#demo', {autoAlpha: 0}, times.closing + .92);
  enter('#end-card .brand', times.closing + .63, {y: 10});
  film.fromTo(closingTitle.lines, {yPercent: 105}, {
    yPercent: 0, duration: .56, stagger: .11, ease: 'power2.out',
  }, times.closing + .28);
  enter('#end-card p', times.closing + .57, {y: 18});
  film.set('#film', {opacity: 1}, 'end');

  window.reelCueTimes = {
    // The band's accent marks the final reply.
    message: ['question', 'answer', 'followup'].map(label => times[label] + .16),
  };
  window.__renderFrame = seconds => { film.seek(seconds, false); };
  if (!new URLSearchParams(location.search).has('render')) film.play();
})();
