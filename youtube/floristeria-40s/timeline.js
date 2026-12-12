const cues = {
  typeStart: .65, typeEnd: 2.85, send: 4.25,
  titleStart: 5.64, titleBeat2: 5.95, titleBeat3: 6.22, titleEnd: 6.53,
  catalog: 8.5, filter: 9.47, match: 10.25,
  bloom: 13, reply: 14.62, answer: 18.86, highlight: 21.34,
  note: 24.12, tag: 24.87, inbox: 28.5, receipt: 30, pending: 32.12,
  end: 36.5, logo: 37.05,
};

function makeFlowers() {
  document.querySelectorAll('.flower').forEach((flower, index) => {
    const petal = 'petal-' + index;
    const petals = Array.from({ length: 10 }, (_, step) =>
      '<use href="#' + petal + '" transform="rotate(' + step * 36 + ')"/>'
    );
    flower.innerHTML = '<svg viewBox="-100 -100 200 200" aria-hidden="true">' +
      '<defs><path id="' + petal + '" d="M0 -9C-21 -28 -41 -91 -10 -97Q0 -102 10 -97C41 -91 21 -28 0 -9Z"/></defs>' +
      petals.join('') + '<circle r="22"/></svg>';
  });
}

function compose() {
  const film = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
  Object.entries(cues).forEach(([label, seconds]) => film.addLabel(label, seconds));

  function show(target, at) {
    film.set(target, { visibility: 'visible' }, at);
  }

  function hide(target, at) {
    film.set(target, { visibility: 'hidden' }, at);
  }

  function appear(target, at, pose = {}, duration = .5) {
    gsap.set(target, { autoAlpha: 0 });
    film.fromTo(target, { autoAlpha: 0, ...pose }, {
      autoAlpha: 1, x: 0, y: 0, scale: 1, duration, immediateRender: false,
    }, at);
  }

  // Keep the same compositing layers on forward and reverse seeks.
  gsap.set('.intro-art .flower,.input,.send,.headline,.filter,.alt,.conversation,.bouquet img,.wipe circle', { scale: 1 });
  // The composer has a stable width. Advance its caret with the visible letters.
  const typed = document.querySelector('#typed');
  const message = typed.textContent;
  const type = { count: 0 };
  typed.textContent = '';
  film.to(type, {
    count: message.length, duration: cues.typeEnd - cues.typeStart, ease: 'none',
    onUpdate: () => { typed.textContent = message.slice(0, Math.round(type.count)); },
  }, 'typeStart');
  film.to('.caret', { opacity: 0, duration: .16 }, 3.20);
  film.fromTo('.composer', { scale: .87, y: 23 }, { scale: 1, y: 0, duration: 1.45, ease: 'sine.inOut' }, 0);
  film.fromTo('.intro-art', { scale: 1.37 }, { scale: 1, duration: 1.64, ease: 'power2.out' }, 0);
  film.to('.corner-a,.corner-d', { rotation: 24, duration: 4.78, ease: 'sine.inOut' }, 0);
  film.to('.corner-b,.corner-c', { rotation: -16, duration: 4.8, ease: 'sine.inOut' }, 0);
  appear('.pointer', 3.42, { x: 184, y: 211 }, .78);
  film.to('.send,.pointer', { scale: .89, duration: .11, yoyo: true, repeat: 1 }, 'send-=.09');
  film.to('.pointer', { autoAlpha: 0, y: 29, duration: .3 }, 4.44);
  film.to('.input', { backgroundColor: '#f0f4d2', y: -8, duration: .32 }, 'send');
  film.to('.composer', { y: -59, autoAlpha: 0, duration: .36, ease: 'power2.in' }, 5.05);

  show('#bridge', 5.12);
  film.fromTo('#bridge', { clipPath: 'circle(0% at 83% 49%)' }, {
    clipPath: 'circle(118% at 83% 49%)', duration: .6, immediateRender: false, ease: 'power2.inOut',
  }, 5.12);
  hide('#opening', 5.73);
  const beats = ['titleStart', 'titleBeat2', 'titleBeat3', 'titleEnd'];
  document.querySelectorAll('.headline span').forEach((word, index) =>
    appear(word, beats[index] + '-=.065', { y: 36, scale: .97 }, .38)
  );
  appear('.title-bloom', 6.20, { scale: .08 }, .65);
  film.fromTo('.title-bloom svg', { rotation: -73 }, { rotation: 30, duration: 1.68, ease: 'power2.out' }, 6.18);
  film.to('.title-bloom', { x: -522, y: 190, scale: 22, rotation: 38, duration: .75, ease: 'power2.inOut' }, 8.05);
  film.to('.headline', { autoAlpha: 0, scale: .87, duration: .31 }, 8.1);
  show('#catalog', 8.47);
  film.fromTo('#catalog', { clipPath: 'circle(0% at 58% 45%)' }, {
    clipPath: 'circle(90% at 58% 45%)', duration: .4, immediateRender: false, ease: 'power2.out',
  }, 8.47);
  hide('#bridge', 8.88);

  appear('.catalog-intro', 8.47, { y: 28 }, .53);
  film.fromTo('.collection', { y: 134, scale: .91 }, { y: 0, scale: 1, duration: .79, immediateRender: false }, 8.47);
  gsap.set('.filter svg', { opacity: 0 });
  film.fromTo('.filter svg', { opacity: 0 }, { opacity: 1, duration: .25, immediateRender: false }, 9.35);
  film.to('.filter', { backgroundColor: '#ffe592', duration: .4 }, 9.28);
  film.to('.filter', { scale: .94, yoyo: true, repeat: 1, duration: .13 }, 9.35);
  film.to('.alt', { opacity: .34, scale: .94, y: 25, duration: .65, ease: 'sine.inOut' }, 9.59);
  appear('.selection', 10.05, { scale: .3 }, .42);

  // One photo travels through catalog, agent response, note and inbox.
  const photo = '#photo';
  const catalogPhoto = { scale: 306 / 1080, x: 688, y: 353, clipPath: 'inset(0px 134px round 98px)' };
  const frame = { scale: 1, x: 0, y: 0, clipPath: 'inset(0px 0px round 0px)' };
  const leftPhoto = { scale: .79, x: -259, y: 113.4, clipPath: 'inset(0px 456px round 56px)' };
  const inboxPhoto = { scale: .55, x: 50, y: 313, clipPath: 'inset(0px 306px round 60px)' };
  gsap.set(photo, catalogPhoto);
  show(photo, 8.55);
  film.fromTo(photo, { opacity: 0 }, { opacity: 1, duration: .22, immediateRender: false }, 8.55);
  film.fromTo(photo, { x: 712.5, y: 509, scale: .2578 }, {
    ...catalogPhoto, duration: .79, immediateRender: false,
  }, 8.47);
  film.to('.alt,.catalog-intro', { autoAlpha: 0, y: -15, duration: .43 }, 12.05);
  film.to('.match', { autoAlpha: 0, duration: .24 }, 12.2);
  film.to(photo, { ...frame, duration: .98, ease: 'power2.inOut' }, 12.11);
  show('#dialog', 13.1);
  hide('#catalog', 13.1);
  film.to('.bouquet img', { scale: 1.085, duration: 1.25, ease: 'sine.inOut' }, 12.83);
  film.to(photo, { ...leftPhoto, duration: 1.04, ease: 'power2.inOut' }, 13.81);
  appear('.response', 'reply-=.18', { x: 42, y: 31, scale: .97 }, .52);
  film.to('.conversation', { y: -130, duration: .87, ease: 'sine.inOut' }, 18.13);
  film.to('.response', { opacity: .82, duration: .72 }, 18.34);
  appear('.customer', 'answer-=.2', { x: -32, y: 29, scale: .97 }, .55);
  film.fromTo('.customer mark', { '--highlight': '0%' }, { '--highlight': '100%', duration: .76, ease: 'sine.inOut' }, 'highlight-=.14');

  film.to('.conversation', { autoAlpha: 0, x: 80, duration: .4 }, 23.58);
  film.to(photo, { ...frame, duration: 1, ease: 'power2.inOut' }, 23.55);
  film.to('.bouquet img', { scale: 1, duration: 1.01, ease: 'sine.inOut' }, 23.55);
  hide('#dialog', 24.56);
  gsap.set('.tag-wrap', { autoAlpha: 0 });
  film.fromTo('.tag-wrap', { scale: .73, x: 187, y: -68, rotation: 11 }, {
    scale: 1, x: 0, y: 0, rotation: -6, autoAlpha: 1, duration: .86, ease: 'power2.out', immediateRender: false,
  }, 24.1);
  film.to('.tag-wrap', { rotation: -4, duration: 1.04, ease: 'sine.inOut' }, 24.96);
  gsap.set('.inscription p', { clipPath: 'inset(0% 100% 0% 0%)' });
  document.querySelectorAll('.inscription p').forEach((line, index) => {
    film.to(line, {
      clipPath: 'inset(0% 0% 0% 0%)', duration: index ? .71 : .45, ease: 'sine.inOut',
    }, index ? 'tag+=.20' : 'tag-=.22');
  });

  show('#orders', 28.21);
  film.to(photo, { ...inboxPhoto, duration: 1.24, ease: 'power2.inOut' }, 28.21);
  film.to('.tag-wrap', { scale: .74, rotation: -4, x: -36, y: 72, duration: 1.24, ease: 'power2.inOut' }, 28.21);
  appear('.case', 28.31, { scale: .93, y: 19 }, .96);
  appear('.context', 29.34, { y: 12 }, .48);
  appear('.details h1,.price', 'receipt-=.31', { y: 24 }, .57);
  document.querySelectorAll('.row').forEach((row, index) => appear(row, 30.41 + .38 * index, { y: 16 }, .49));
  appear('.status', 'pending-=.21', { y: 17 }, .52);

  // The flower's heart opens into a warm paper field and the unaltered brand.
  gsap.set('.wipe', { scale: 0 });
  show('.wipe', 36.04);
  film.to('.wipe', { scale: 10.3, rotation: 45, duration: .76, ease: 'power2.inOut' }, 36.04);
  show('#outro', 36.70);
  hide('#orders', 36.70);
  hide(photo, 36.70);
  film.to('.wipe circle', { scale: 4, transformOrigin: '50% 50%', duration: .38, ease: 'power2.inOut' }, 36.66);
  hide('.wipe', 37.04);
  appear('.end-title', 37.04, { y: 24, scale: .97 }, .6);
  film.set('#stage', { '--duration': 40 }, 40);

  window.reelCueTimes = cues;
  window.__renderFrame = seconds => { film.pause().time(Math.max(0, Math.min(40, seconds)), false); };
  window.__renderFrame(0);
  if (!new URLSearchParams(location.search).has('render')) film.play();
}

makeFlowers();
Promise.all([document.fonts.ready, ...[...document.images].map(image => image.decode())]).then(compose);
