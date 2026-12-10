export function createFilmTimeline(root, plugins) {
  const {gsap, SplitText, MotionPathPlugin, CustomEase} = plugins;
  gsap.registerPlugin(SplitText, MotionPathPlugin, CustomEase);
  let playback;
  const context = gsap.context(() => {
    playback = buildTimeline(root, plugins);
  }, root);
  return {...playback, dispose: () => context.revert()};
}

function buildTimeline(root, {gsap, SplitText, CustomEase}) {
  const lensEase = CustomEase.create('mayoraLens', '0.42,0,0.31,1');
  const film = gsap.timeline({paused: true});
  const timeline = () => gsap.timeline({defaults: {duration: .52, ease: 'power2.out'}});
  const cues = {
    businessPrompt: 3.6,
    businessCreated: 6.6,
    agentPrompt: 10.0,
    workQuestion: 14.7,
    workAnswer: 17.0,
    timeQuestion: 20.85,
    timeAnswer: 23.25,
    teamQuestion: 26.8,
    teamAnswer: 29.3,
    build: 32.95,
    compiled: 40.0,
    ready: 42.65,
    customer: 44.15,
    reply: 46.95,
    quote: 50.0,
    quoteReply: 52.45,
    forwarding: 53.1,
    delivered: 54.4,
    closing: 57.35,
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
    const split = SplitText.create(root.querySelector(target), {type: 'lines', mask: 'lines', linesClass: 'title-line'});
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
  const draft = root.querySelector('.compose-draft');
  const businessText = root.querySelector('#new-business').textContent;
  const typing = {characters: 0};
  onboarding.set('.compose-placeholder', {autoAlpha: 0}, 2.05);
  onboarding.to(typing, {
    characters: businessText.length, duration: 1.42, ease: 'none',
    onUpdate: () => { draft.textContent = businessText.slice(0, Math.round(typing.characters)); },
  }, 2.05);
  onboarding.set('.compose-draft', {autoAlpha: 0}, cues.businessPrompt);
  onboarding.set('.compose-placeholder', {autoAlpha: 1}, cues.businessPrompt);
  hide(onboarding, '#empty', 2.05);
  enter(onboarding, '#new-business', cues.businessPrompt, {x: 36, y: 9});
  enter(onboarding, '#business-created', cues.businessCreated, {x: -26, y: 9});
  enter(onboarding, '#workspace-name', cues.businessCreated + .15, {y: -8});
  hide(onboarding, '#create-title', 3.37, .32);
  camera(onboarding, '#setup-world', 3.58, 1260, 530, 1.29, 1.22);
  camera(onboarding, '#setup-world', 8.42, 960, 540, 1, 1.15);
  title(onboarding, '#request-title h2', 9.60);
  enter(onboarding, '#request-title p', 9.96);
  enter(onboarding, '#new-agent', cues.agentPrompt, {x: 36, y: 9});
  hide(onboarding, '#request-title, #creation', 14.10, .36);
  title(onboarding, '#discover-title h2', 14.59);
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
      hide(discovery, `#topic-${previous}`, cues[question] - .27, .25);
      if (index > 1) {
        hide(discovery, '#work', cues[question] - .58, .26);
        discovery.to('.exchange', {y: -141, duration: .58, ease: lensEase}, cues[question] - .43);
      }
    }
    enter(discovery, `#${id}-question`, cues[question], {x: -24, y: 8});
    enter(discovery, `#topic-${id}`, cues[question] + .15, {y: 10});
    enter(discovery, `#${id}-answer`, cues[answer], {x: 36, y: 8});
  }
  film.add(discovery, 0);

  camera(film, '#production-stage', cues.build, 2880, 540, 1, 1.22);
  const assembly = timeline();
  title(assembly, '.build-title h2', .94);
  enter(assembly, '.build-title p', 1.19);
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
      motionPath: {path: root.querySelector(path), autoRotate: false}, duration: 1.12, ease: lensEase,
    }, at + .47);
    hide(assembly, signal, at + 1.55, .22);
  }
  film.add(assembly, 'build');
  hide(film, '#compiling', 'compiled');
  enter(film, '#compiled', 'compiled+=.21', {y: 11, duration: .49});

  wipe('#ready', 'ready', 'inset(0% 0% 100% 0%)', 'inset(0% 0% 0% 0%)', .9);
  film.set('#production-stage', {autoAlpha: 0}, 'ready+=.91');
  title(film, '.ready-copy h2', cues.ready + .27);
  enter(film, '.ready-copy p', 'ready+=.59');
  enter(film, '#customer-chat', 'ready+=.31', {x: 60, y: 10, duration: .85});
  enter(film, '#client-question', 'customer', {x: 26, y: 7});
  enter(film, '#client-answer', 'reply', {x: -20, y: 7});
  hide(film, '.ready-copy', 47.82, .39);
  camera(film, '#ready-world', 48.11, 1191, 527, 1.48, 1.56);
  enter(film, '#quote-question', 'quote', {x: 23, y: 7});
  enter(film, '#quote-answer', 'quoteReply', {x: -17, y: 7});
  camera(film, '#ready-world', cues.forwarding, 1386, 527, 1.33, 1.20);
  enter(film, '#team-inbox', 'forwarding+=.57', {x: 32, y: 0, duration: .71});
  film.fromTo('#quote-route path', {strokeDashoffset: 1}, {
    strokeDashoffset: 0, duration: .66, ease: lensEase,
  }, 'forwarding+=.37');
  enter(film, '.routing-status', 'delivered', {y: 7, duration: .35});
  wipe('#close', 'closing', 'circle(0% at 50% 50%)', 'circle(120% at 50% 50%)', .88);
  hide(film, '.brand, .simulation', 'closing', .34);
  film.set('#ready', {autoAlpha: 0}, 'closing+=.9');
  enter(film, '.closing img', 'closing+=.32', {y: 12});
  title(film, '.closing h2', cues.closing + .48);
  film.set('#film', {opacity: 1}, 'end');

  const cueTimes = {
    message: ['businessPrompt', 'agentPrompt', 'customer', 'reply', 'quote', 'quoteReply']
      .map(label => cues[label] + .12),
    confirm: ['businessCreated', 'compiled', 'delivered'].map(label => cues[label] + .23),
    pending: [cues.forwarding + .65],
  };
  const ranges = film.getChildren(true, true, false).map(tween => ({
    start: tween.globalTime(0),
    end: tween.globalTime(tween.totalDuration()),
  }));
  function seek(seconds) {
    film.seek(seconds, false);
    // Hold frames can reuse their previous screenshot in the renderer.
    let holdStart = 0;
    for (const {start, end} of ranges) {
      if (start <= seconds && seconds < end) return seconds;
      if (end <= seconds) holdStart = Math.max(holdStart, end);
    }
    return holdStart;
  }
  return {cueTimes, seek, play: () => film.play()};
}
