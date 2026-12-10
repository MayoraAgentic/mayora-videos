(async () => {
  await document.fonts.ready;
  await Promise.all(Array.from(document.images, image => image.decode()));
  gsap.registerPlugin(SplitText, MotionPathPlugin, CustomEase, Flip);

  const lensEase = CustomEase.create('mayoraLens', '0.42,0,0.31,1');
  const film = gsap.timeline({paused: true});
  const timeline = () => gsap.timeline({defaults: {duration: .52, ease: 'power2.out'}});
  const cues = {
    businessPrompt: 3.2,
    businessCreated: 6.6,
    agentPrompt: 11.4,
    workQuestion: 17.32,
    workAnswer: 20.0,
    timeQuestion: 23.1,
    timeAnswer: 26.05,
    teamQuestion: 28.92,
    teamAnswer: 31.65,
    build: 34.4,
    compiled: 43.15,
    ready: 46.35,
    customer: 49.05,
    reply: 52.45,
    closing: 56.45,
    end: 60,
  };
  for (const [name, seconds] of Object.entries(cues)) film.addLabel(name, seconds);

  function enter(tl, target, at, {x = 0, y = 20, duration = .52} = {}) {
    tl.fromTo(target, {autoAlpha: 0, x, y}, {autoAlpha: 1, x: 0, y: 0, duration}, at);
  }

  function hide(tl, target, at, duration = .28) {
    tl.to(target, {autoAlpha: 0, duration, ease: 'power2.in'}, at);
  }

  function title(tl, target, at) {
    const split = SplitText.create(target, {type: 'lines', mask: 'lines', linesClass: 'title-line'});
    tl.fromTo(split.lines, {yPercent: 120}, {
      yPercent: 0, duration: .67, stagger: .12, ease: 'power3.out',
    }, at);
  }

  function camera(tl, world, at, x, y, scale, duration) {
    tl.to(world, {
      x: 960 - x * scale, y: 540 - y * scale, scale,
      transformOrigin: '0 0', duration, ease: lensEase,
    }, at);
  }

  function wipe(target, at, from, to, duration) {
    film.set(target, {autoAlpha: 1}, at);
    film.fromTo(target, {clipPath: from}, {clipPath: to, duration, ease: lensEase}, at);
  }

  const onboarding = timeline();
  enter(onboarding, '.brand, .simulation', .08, {y: 10});
  title(onboarding, '#create-title h1', .38);
  enter(onboarding, '#create-title p', .84);
  enter(onboarding, '#workspace', .85, {x: 100, y: 0, duration: .96});
  camera(onboarding, '#setup-world', 2.22, 945, 530, 1.105, 1.05);
  hide(onboarding, '#empty', 2.92);
  enter(onboarding, '#new-business', cues.businessPrompt, {x: 36, y: 9});
  enter(onboarding, '#business-created', cues.businessCreated, {x: -26, y: 9});
  enter(onboarding, '#workspace-name', cues.businessCreated + .15, {y: -8});
  hide(onboarding, '#create-title', 9.62);
  camera(onboarding, '#setup-world', 9.72, 960, 540, 1, 1.05);
  title(onboarding, '#request-title h2', 10.23);
  enter(onboarding, '#request-title p', 10.64);
  enter(onboarding, '#new-agent', cues.agentPrompt, {x: 36, y: 9});
  hide(onboarding, '#request-title, #creation', 16.48, .39);
  title(onboarding, '#discover-title h2', 16.95);
  film.add(onboarding, 0);

  const discovery = timeline();
  const exchanges = [
    {id: 'work', question: 'workQuestion', answer: 'workAnswer'},
    {id: 'time', question: 'timeQuestion', answer: 'timeAnswer'},
    {id: 'team', question: 'teamQuestion', answer: 'teamAnswer'},
  ];
  for (const [index, {id, question, answer}] of exchanges.entries()) {
    if (index > 0) {
      const previous = exchanges[index - 1].id;
      hide(discovery, `#${previous}, #topic-${previous}`, cues[question] - .30, .28);
    }
    enter(discovery, `#${id}-question`, cues[question], {x: -24, y: 8});
    enter(discovery, `#topic-${id}`, cues[question] + .15, {y: 10});
    enter(discovery, `#${id}-answer`, cues[answer], {x: 36, y: 8});
  }
  film.add(discovery, 0);

  wipe('#build', 'build', 'inset(0% 0% 0% 100%)', 'inset(0% 0% 0% 0%)', .95);
  film.set('#setup', {autoAlpha: 0}, 'build+=.96');
  const assembly = timeline();
  title(assembly, '.build-title h2', .55);
  enter(assembly, '.build-title p', .91);
  enter(assembly, '#build-agent', 1.1, {x: 48, y: 0, duration: .8});
  assembly.fromTo('.source', {autoAlpha: 0, x: -64}, {
    x: 0, autoAlpha: 1, duration: .59, stagger: .48,
  }, 1.25);
  const routes = [
    {path: '#services-line', signal: '#service-signal', at: 2.15},
    {path: '#hours-line', signal: '#hours-signal', at: 3.03},
    {path: '#handoff-line', signal: '#handoff-signal', at: 3.91},
  ];
  for (const {path, signal, at} of routes) {
    assembly.fromTo(path, {strokeDashoffset: 1}, {strokeDashoffset: 0, duration: 1.15, ease: lensEase}, at);
    assembly.fromTo(signal, {autoAlpha: 0}, {autoAlpha: 1, duration: .15}, at + .44);
    assembly.to(signal, {
      motionPath: {path, autoRotate: false}, duration: 1.12, ease: lensEase,
    }, at + .47);
    hide(assembly, signal, at + 1.55, .22);
  }
  film.add(assembly, 'build');
  hide(film, '#compiling', 'compiled');
  enter(film, '#compiled', 'compiled+=.21', {y: 11, duration: .49});

  const customerWindow = Flip.fit('#customer-chat', '#build-agent', {getVars: true, scale: true});
  wipe('#ready', 'ready', 'inset(0% 0% 100% 0%)', 'inset(0% 0% 0% 0%)', .91);
  film.set('#build', {autoAlpha: 0}, 'ready+=.92');
  title(film, '.ready-copy h2', cues.ready + .3);
  enter(film, '.ready-copy p', 'ready+=.83');
  film.fromTo('#customer-chat', {...customerWindow, autoAlpha: 0}, {
    x: 0, y: 0, scaleX: 1, scaleY: 1, autoAlpha: 1, duration: 1.01, ease: lensEase,
  }, 'ready+=.2');
  enter(film, '#customer-chat header', 'ready+=.77', {y: 7});
  enter(film, '#client-question', 'customer', {x: -32, y: 8});
  hide(film, '.ready-copy', 51.01, .3);
  camera(film, '#ready-world', 51.37, 1035, 551, 1.105, 1.06);
  enter(film, '#client-answer', 'reply', {x: 40, y: 8});

  wipe('#close', 'closing', 'circle(0% at 50% 50%)', 'circle(120% at 50% 50%)', .88);
  hide(film, '.brand, .simulation', 'closing', .34);
  film.set('#ready', {autoAlpha: 0}, 'closing+=.9');
  enter(film, '.closing img', 'closing+=.32', {y: 12});
  title(film, '.closing h2', cues.closing + .48);
  film.set('#film', {opacity: 1}, 'end');

  window.reelCueTimes = {
    message: ['businessPrompt', 'agentPrompt', 'customer', 'reply']
      .map(label => cues[label] + .15),
    confirm: ['businessCreated', 'compiled'].map(label => cues[label] + .28),
  };
  const ranges = film.getChildren(true, true, false).map(tween => ({
    start: tween.globalTime(0),
    end: tween.globalTime(tween.totalDuration()),
  }));
  window.__renderFrame = seconds => {
    film.seek(seconds, false);
    // Hold frames can reuse their previous screenshot in the renderer.
    let holdStart = 0;
    for (const {start, end} of ranges) {
      if (start <= seconds && seconds < end) return seconds;
      if (end <= seconds) holdStart = Math.max(holdStart, end);
    }
    return holdStart;
  };
  if (!new URLSearchParams(location.search).has('render')) film.play();
})();
