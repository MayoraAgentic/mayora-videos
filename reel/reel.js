(async () => {
  await document.fonts.ready;
  await Promise.all(Array.from(document.images, image => image.decode()));
  const timeline = gsap.timeline({ paused: true });
  const { labels } = timeline;
  timeline.addLabel('hook', 0).addLabel('inquiry', 0.95).addLabel('waiting', 3.35)
    .addLabel('intro', 5.4).addLabel('proof', 10.15)
    .addLabel('chat', 11.12).addLabel('answer', 14.15).addLabel('reply', 17.2)
    .addLabel('request', 21.05).addLabel('closing', 25).addLabel('end', 30);

  const enter = (target, at, y = 30, duration = 0.55) => {
    timeline.fromTo(target, { autoAlpha: 0, y }, { autoAlpha: 1, y: 0, duration, ease: 'power3.out' }, at);
  };
  timeline.fromTo('#hook h1', { y: 32 }, { y: 0, duration: 0.65, ease: 'power3.out' }, 0);
  enter('#inquiry', 'inquiry');
  enter('#waiting', 'waiting', 0, 0.38);

  const uncover = (target, origin, at, duration) => {
    timeline.set(target, { autoAlpha: 1 }, at);
    timeline.fromTo(target, { clipPath: `circle(0% at ${origin})` }, {
      clipPath: `circle(135% at ${origin})`, duration, ease: 'power2.inOut',
    }, at);
  };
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

  const camera = (at, focusX, focusY, zoom, duration) => {
    timeline.to('#world', {
      x: 540 - focusX * zoom, y: 960 - focusY * zoom, scale: zoom,
      transformOrigin: '0 0', duration, ease: 'power2.inOut',
    }, at);
  };
  enter('#first', 'chat', 13, 0.38);
  camera(13.2, 530, 994, 1.12, 0.85);
  enter('#answer', 'answer', 13, 0.38);
  enter('#reply', 'reply', 13, 0.38);
  camera(19.92, 540, 960, 1, 0.98);
  enter('#request', 'request', 26, 0.55);

  uncover('#closing', '50% 50%', 'closing', 0.82);
  timeline.set('#proof', { autoAlpha: 0 }, labels.closing + 0.83);
  enter('#closing h2', labels.closing + 0.48, 27, 0.58);
  enter('.cta', labels.closing + 0.83, 18, 0.44);
  timeline.set('#film', { opacity: 1 }, 'end');

  window.reelCueTimes = {
    message: [labels.inquiry + 0.1, labels.chat + 0.1, labels.answer + 0.1, labels.reply + 0.1],
    pending: [labels.waiting + 0.1],
    confirm: [labels.request + 0.13],
  };
  window.__renderFrame = seconds => { timeline.seek(seconds, false); };
  if (!new URLSearchParams(location.search).has('render')) timeline.play();
})();
