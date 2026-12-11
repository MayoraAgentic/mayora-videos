document.fonts.ready.then(() => {
  const duration = 20;
  const master = gsap.timeline({
    paused: true,
    defaults: { duration: 0.5, ease: 'power2.out', force3D: false },
  });

  const title = document.querySelector('.typed-title');
  const headline = title.textContent;
  const lastWordStart = headline.lastIndexOf(' ') + 1;
  const letters = Array.from(headline, (letter, index) => {
    const span = document.createElement('span');
    span.textContent = letter;
    span.setAttribute('aria-hidden', 'true');
    if (index >= lastWordStart) span.classList.add('title-accent');
    return span;
  });
  const caret = document.createElement('span');
  caret.className = 'typing-caret';
  caret.setAttribute('aria-hidden', 'true');
  title.replaceChildren(...letters, caret);

  // Measure after the title uses its final font and tracking.
  const titleBounds = title.getBoundingClientRect();
  const caretStops = letters.map((letter) => letter.getBoundingClientRect().right - titleBounds.left + 7);

  function camera(target, { centerX, centerY, zoom }, position, moveDuration) {
    master.to(target, {
      x: 960 - centerX * zoom,
      y: 540 - centerY * zoom,
      scale: zoom,
      duration: moveDuration,
      ease: 'sine.inOut',
    }, position);
  }

  function enter(target, position, offsetY = 22, offsetX = 0) {
    master.fromTo(target, { autoAlpha: 0, x: offsetX, y: offsetY }, {
      autoAlpha: 1,
      x: 0,
      y: 0,
      immediateRender: false,
    }, position);
  }

  function cut(from, to, position) {
    master.set(from, { autoAlpha: 0 }, position);
    master.set(to, { autoAlpha: 1 }, position);
  }

  gsap.set('.opening-world, .chat-camera', { transformOrigin: '0 0' });
  gsap.set(
    '#solution, #workflow, .notification, .waiting, #answer, #email, .team-view, .brand',
    { autoAlpha: 0 },
  );

  master.addLabel('problem', 0);
  enter('.notification', 0.18, 0, 44);
  enter('.waiting', 0.77, 13);
  master.addLabel('push', 1.52);
  master.to('h1', { autoAlpha: 0, x: -12, duration: 0.32, ease: 'sine.inOut' }, 'push-=0.15');
  camera('.opening-world', { centerX: 1344, centerY: 537, zoom: 1.62 }, 'push', 1.03);

  master.addLabel('solution', 4);
  cut('#problem', '#solution', 'solution');
  master.addLabel('titleStart', 4.07);
  master.set(caret, { opacity: 1, x: 0 }, 'titleStart');
  const characterInterval = 0.028;
  letters.forEach((letter, index) => {
    const time = master.labels.titleStart + characterInterval * index;
    master.to(letter, { opacity: 1, duration: 0.07, ease: 'none' }, time);
    master.set(caret, { x: caretStops[index] }, time);
  });
  master.addLabel('titleEnd', master.labels.titleStart + characterInterval * (letters.length - 1) + 0.07);
  master.to(caret, { opacity: 0, duration: 0.18 }, 'titleEnd+=0.18');

  master.addLabel('example', 6.6);
  cut('#solution', '#workflow', 'example');
  master.fromTo('.chat-camera', { y: 180 }, {
    y: 0, duration: 0.80, ease: 'sine.out', immediateRender: false,
  }, 'example');
  master.addLabel('chatOpen', 6.96);
  master.addLabel('answerFocus', 8.45);
  camera('.chat-camera', { centerX: 1106, centerY: 535, zoom: 1.17 }, 'answerFocus', 0.82);
  enter('#answer', 9.11, 0, 23);
  enter('#email', 11.98, 12);

  master.addLabel('handoff', 14);
  master.to('.workflow-world', { x: -1920, duration: 1.24, ease: 'sine.inOut' }, 'handoff');
  enter('.team-view', 14.94, 0, 36);
  enter('.brand', 18.24, 10);
  master.to({}, { duration: 0.1 }, duration - 0.1);

  window.reelCueTimes = {
    problem: master.labels.problem,
    notification: 0.32,
    waiting: 0.91,
    push: master.labels.push,
    solution: master.labels.solution,
    titleStart: master.labels.titleStart,
    titleEnd: master.labels.titleEnd,
    example: master.labels.example,
    chatOpen: master.labels.chatOpen,
    answer: 9.24,
    email: 12.11,
    handoff: master.labels.handoff,
    outcome: master.labels.handoff,
    request: 15.23,
    close: 18.41,
  };
  window.__renderFrame = (seconds) => {
    master.pause().time(Math.max(0, Math.min(duration, seconds)), false);
  };
  window.__renderFrame(0);
  if (!new URLSearchParams(location.search).has('render')) master.play();
});
