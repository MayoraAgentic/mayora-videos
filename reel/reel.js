(async () => {
  await document.fonts.ready;
  await Promise.all(Array.from(document.images, image => image.decode()));
  const timeline = gsap.timeline({ paused: true });
  const { labels } = timeline;
  const shortCut = document.querySelector('#film').dataset.cut === 'short';
  const timing = shortCut
    ? { hook: 0, inquiry: .65, waiting: 2.05, intro: 3.15, proof: 6.1, chat: 6.85,
        answer: 8.75, reply: 10.55, request: 12.45, closing: 15.5, end: 19 }
    : { hook: 0, inquiry: .95, waiting: 3.35, intro: 5.4, proof: 10.15, chat: 11.12,
        answer: 14.15, reply: 17.2, request: 21.05, closing: 25, end: 30 };
  for (const [name, seconds] of Object.entries(timing)) timeline.addLabel(name, seconds);

  const enter = (target, at, y = 30, duration = 0.55) => {
    timeline.fromTo(target, { autoAlpha: 0, y }, { autoAlpha: 1, y: 0, duration, ease: 'power3.out' }, at);
  };
  const uncover = (target, origin, at, duration) => {
    timeline.set(target, { autoAlpha: 1 }, at);
    timeline.fromTo(target, { clipPath: `circle(0% at ${origin})` }, {
      clipPath: `circle(135% at ${origin})`, duration, ease: 'power2.inOut',
    }, at);
  };
  const camera = (target, at, focusX, focusY, scale, duration, ease = 'power2.inOut') => {
    timeline.to(target, {
      x: 540 - focusX * scale, y: 960 - focusY * scale, scale,
      transformOrigin: '0 0', duration, ease,
    }, at);
  };
  if (shortCut) {
    const pop = (target, at, { x = 0, y = 0, scale = .94, origin = '50% 50%', duration = .51 } = {}) => {
      timeline.fromTo(target, { autoAlpha: 0, x, y, scale, transformOrigin: origin }, {
        autoAlpha: 1, x: 0, y: 0, scale: 1, duration, ease: 'power2.out',
      }, at);
    };

    // Arrive on the opening notification just as it lands, then hold the frame.
    enter('#hook .brand', .06, 10, .36);
    enter('#hook h1', .10, 28, .49);
    camera('#hook-shot', .16, 518, 870, 1.15, .83, 'sine.inOut');
    pop('#inquiry', 'inquiry', { x: -64, scale: .92, origin: '0% 50%' });
    enter('#waiting', 'waiting', 0, .34);
    timeline.fromTo('#waiting i', { scale: .78 }, { scale: 1, duration: .48, ease: 'power2.out' }, 'waiting');
    timeline.to('#hook-shot', { x: -145, duration: .74, ease: 'power2.inOut' }, 'intro');
    uncover('#intro', '15% 52%', 'intro', .81);
    timeline.set('#hook', { autoAlpha: 0 }, labels.intro + .82);
    pop('.intro-mark', labels.intro + .24, { scale: .78, duration: .61 });
    enter('#intro h2', labels.intro + .34, 42, .62);
    enter('#intro p', labels.intro + .48, 22, .50);
    timeline.to('#intro-shot', { y: -140, scale: .94, duration: .80, ease: 'sine.inOut' }, 'proof');

    // Slide the conversation into frame as a single spatial group.
    timeline.set('#proof', { autoAlpha: 1 }, 'proof');
    timeline.fromTo('#proof', { clipPath: 'inset(0% 0% 0% 100%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)', duration: .78, ease: 'sine.inOut',
    }, 'proof');
    timeline.fromTo('#world', { x: 185 }, { x: 0, duration: .80, ease: 'power2.out' }, 'proof');
    timeline.set('#intro', { autoAlpha: 0 }, labels.proof + .79);
    timeline.fromTo('#conversation', { autoAlpha: 0 }, {
      autoAlpha: 1, duration: .27, ease: 'power2.out',
    }, labels.proof + .50);
    pop('#first', 'chat', { x: -48, origin: '0% 75%', duration: .44 });
    camera('#world', 7.92, 520, 1010, 1.19, .86, 'sine.inOut');
    pop('#answer', 'answer', { x: 48, scale: .88, origin: '100% 75%', duration: .50 });
    pop('#reply', 'reply', { x: -38, origin: '0% 75%', duration: .46 });

    // Track down from the chat to the request. Keep the destination hidden during travel.
    timeline.to('#proof .brand, #proof h2', { autoAlpha: 0, duration: .34 }, 11.53);
    camera('#world', 11.55, 510, 1245, 1.15, .93, 'sine.inOut');
    pop('#request', 'request', { y: 56, scale: .94, origin: '50% 100%', duration: .53 });
    timeline.fromTo('#request .check', { scale: .80, autoAlpha: 0 }, {
      scale: 1, autoAlpha: 1, duration: .46, ease: 'power2.out',
    }, labels.request + .11);

    uncover('#closing', '50% 50%', 'closing', .83);
    timeline.set('#proof', { autoAlpha: 0 }, labels.closing + .84);
    enter('#closing h2', labels.closing + .34, 32, .55);
    pop('.cta', labels.closing + .60, { y: 23, scale: .90, origin: '0% 50%' });
    timeline.fromTo('.cta span', { x: -10, y: 8 }, { x: 0, y: 0, duration: .44, ease: 'power2.out' }, labels.closing + .69);
  } else {
    timeline.fromTo('#hook h1', { y: 32 }, { y: 0, duration: 0.65, ease: 'power3.out' }, 0);
    enter('#inquiry', 'inquiry');
    enter('#waiting', 'waiting', 0, 0.38);

    uncover('#intro', '24% 52%', 'intro', 0.8);
    timeline.set('#hook', { autoAlpha: 0 }, labels.intro + 0.81);
    enter('.intro-mark', labels.intro + 0.43, 0, 0.42);
    enter('#intro h2', labels.intro + 0.49, 54, 0.58);
    enter('#intro p', labels.intro + 0.72, 22, 0.55);

    timeline.set('#proof', { autoAlpha: 1 }, 'proof');
    timeline.fromTo('#proof', { clipPath: 'inset(100% 0% 0% 0%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)', duration: 0.72, ease: 'power2.inOut',
    }, 'proof');
    timeline.set('#intro', { autoAlpha: 0 }, labels.proof + 0.73);

    enter('#first', 'chat', 13, 0.38);
    camera('#world', 13.2, 530, 994, 1.12, 0.85);
    enter('#answer', 'answer', 13, 0.38);
    enter('#reply', 'reply', 13, 0.38);
    camera('#world', 19.92, 540, 960, 1, 0.98);
    enter('#request', 'request', 26, 0.55);

    uncover('#closing', '50% 50%', 'closing', 0.82);
    timeline.set('#proof', { autoAlpha: 0 }, labels.closing + 0.83);
    enter('#closing h2', labels.closing + 0.48, 27, 0.58);
    enter('.cta', labels.closing + 0.83, 18, 0.44);
  }
  timeline.set('#film', { opacity: 1 }, 'end');

  window.reelCueTimes = {
    message: [labels.inquiry + 0.1, labels.chat + 0.1, labels.answer + 0.1, labels.reply + 0.1],
    pending: [labels.waiting + 0.1],
    confirm: [labels.request + 0.13],
  };
  window.__renderFrame = seconds => { timeline.seek(seconds, false); };
  if (!new URLSearchParams(location.search).has('render')) timeline.play();
})();
