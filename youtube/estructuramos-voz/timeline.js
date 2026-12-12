const cues = Object.freeze({
  type_start: .4, type_end: 3.6, send_request: 4.5,
  details_title: 8, details_prompt: 11.5, details_reply: 21.5, photo_attach: 24,
  terrace_reveal: 26, width: 27, depth: 28.5, frame_build: 29, roof_land: 32,
  chat_return: 35.5, handoff_message: 35.8, tile_depart: 39, inbox_land: 42,
  pending: 42.2, draft_start: 48.5, draft_end: 50.3, mayora_close: 53, cta: 54,
});

function drawPergola() {
  // The feet follow the floor grout and the roof rails recede to the same vanishing point.
  const frontLeft = { foot: [398, 883], top: [398, 238] };
  const frontRight = { foot: [1590, 883], top: [1590, 238] };
  const rearLeft = { foot: [557, 711], top: [557, 279] };
  const rearRight = { foot: [1357, 711], top: [1357, 279] };
  const pergola = document.querySelector('#pergola');
  const svgNS = 'http://www.w3.org/2000/svg';

  function member(start, end, weight, part) {
    const group = document.createElementNS(svgNS, 'g');
    group.classList.add(part);
    const weights = [weight + 3, weight, Math.max(1, weight / 7)];
    ['edge', 'body', 'glint'].forEach((layer, index) => {
      const offset = layer === 'glint' ? -weight * .24 : 0;
      const path = document.createElementNS(svgNS, 'path');
      path.classList.add('beam-' + layer);
      path.setAttribute('d', `M${start[0] + offset} ${start[1] + offset}L${end[0] + offset} ${end[1] + offset}`);
      path.setAttribute('pathLength', '1');
      path.setAttribute('stroke-width', weights[index]);
      group.append(path);
    });
    pergola.append(group);
  }

  member(rearLeft.foot, rearLeft.top, 11, 'post');
  member(rearRight.foot, rearRight.top, 11, 'post');
  member(rearLeft.top, rearRight.top, 14, 'rail');
  for (const step of [.083, .167, .25, .333, .416, .5, .584, .667, .75, .833, .917]) {
    const frontX = frontLeft.top[0] + step * (frontRight.top[0] - frontLeft.top[0]);
    const rearX = rearLeft.top[0] + step * (rearRight.top[0] - rearLeft.top[0]);
    member([rearX, rearLeft.top[1]], [frontX, frontLeft.top[1]], 6, 'slat');
  }
  member(rearLeft.top, frontLeft.top, 14, 'rail');
  member(rearRight.top, frontRight.top, 14, 'rail');
  member(frontLeft.foot, frontLeft.top, 16, 'post');
  member(frontRight.foot, frontRight.top, 16, 'post');
  member(frontLeft.top, frontRight.top, 19, 'rail');

  document.querySelector('#width-line').setAttribute('d', 'M398 908v29M398 923H1590M1590 908v29');
  document.querySelector('#depth-line').setAttribute('d', 'M369 870l14 13M375 877l156-174M525 697l14 13');
  document.querySelector('#width-value').setAttribute('transform', 'translate(945 900)');
  document.querySelector('#depth-value').setAttribute('transform', 'translate(403 764)');
}

function compose() {
  gsap.registerPlugin(CustomEase);
  const travel = CustomEase.create('travel', '.48,.04,.19,1');
  const film = gsap.timeline({paused: true, defaults: {ease: 'power2.out'}});
  Object.entries(cues).forEach(([label, seconds]) => film.addLabel(label, seconds));
  const at = (label, delta = 0) => cues[label] + delta;

  function show(target, time) { film.set(target, {visibility: 'visible'}, time); }
  function hide(target, time) { film.set(target, {visibility: 'hidden'}, time); }
  function enter(target, time, from, duration) {
    film.fromTo(target, {autoAlpha: 0, ...from}, {
      autoAlpha: 1, x: 0, y: 0, scale: 1, duration, immediateRender: false,
    }, time);
  }
  function camera(cx, cy, scale) {
    return {x: 960 - cx * scale, y: 540 - cy * scale, scale};
  }
  function moveCamera(cx, cy, scale, time, duration, ease = travel) {
    film.to('#world', {...camera(cx, cy, scale), duration, ease}, time);
  }
  function draw(target, time, duration, stagger = 0) {
    document.querySelectorAll(target).forEach((element, index) => {
      film.to(element.querySelectorAll('path'), {
        strokeDashoffset: 0, duration, ease: 'power1.inOut',
      }, time + index * stagger);
    });
  }

  drawPergola();
  const initialCamera = camera(960, 540, 1);
  const detailCamera = camera(975, 535, 1.14);
  const returnCamera = camera(975, 566, 1.20);
  const chatTile = {x: 1086, y: 536, scale: 420 / 624};
  const returnTile = {x: 1086, y: 536, scale: 420 / 624};
  const inboxPhoto = document.querySelector('.ticket-photo').getBoundingClientRect();
  const destinationTile = {x: inboxPhoto.left, y: inboxPhoto.top, scale: inboxPhoto.width / 624};
  const fullTile = {
    x: -detailCamera.x / detailCamera.scale,
    y: -detailCamera.y / detailCamera.scale,
    scale: 1920 / (624 * detailCamera.scale),
  };

  gsap.set('#world', initialCamera);
  gsap.set('#compose,#opening-plan,.send', {y: 0, x: 0, force3D: false});
  gsap.set('#sent,#prompt,#reply,#attachment-caption,#confirmation,#tile,#tile-data,#inbox,#route,.ticket-detail,.status,.draft,.touch,.measure-value,.reference-tag,.close-content', {autoAlpha: 0});
  gsap.set('#tile', chatTile);
  gsap.set('.editorial b', {yPercent: 106});
  gsap.set('.beam-edge,.beam-body,.beam-glint', {strokeDashoffset: 1});

  const typed = document.querySelector('#typed');
  const message = typed.textContent;
  const type = {count: 0};
  typed.textContent = '';
  film.to(type, {
    count: message.length, duration: cues.type_end - cues.type_start, ease: 'none',
    onUpdate: () => { typed.textContent = message.slice(0, Math.round(type.count)); },
  }, 'type_start');
  moveCamera(960, 565, 1.24, .08, 2.15);
  film.fromTo("#opening-plan path", {strokeDasharray: 8400, strokeDashoffset: 8400}, {strokeDashoffset: 0, duration: 3.7, ease: "sine.inOut"}, 0);
  film.to('#compose .caret', {opacity: 0, duration: .15}, 4.1);
  film.to('#compose .send', {scale: .86, duration: .085, ease: 'power2.in'}, at('send_request', -.085));
  film.to('#compose .send', {scale: 1, duration: .16}, 'send_request');
  film.fromTo('.touch', {autoAlpha: .8, scale: .8}, {
    autoAlpha: 0, scale: 1.44, duration: .33, immediateRender: false,
  }, 'send_request');
  film.to('#compose', {autoAlpha: 0, y: 28, duration: .32, force3D: false}, 'send_request');
  film.to('#opening-plan', {opacity: .48, duration: .36}, 'send_request');
  hide('#opening-plan', 'details_title');
  enter('#sent', cues.send_request, {y: 58, x: -21, scale: .97}, .42);
  film.to('#sent', {autoAlpha: 0, y: -29, duration: .23}, at('details_title', -.23));

  show('#bridge', 'details_title');
  film.to('.editorial b', {yPercent: 0, duration: .42, stagger: .07, ease: 'power3.out'}, 'details_title');
  film.to('.title-outline,.title-ticks', {strokeDashoffset: 0, duration: .88, stagger: .25}, at('details_title', .11));
  film.to('.editorial b', {yPercent: -106, duration: .28, stagger: .055, ease: 'power2.in'}, 10.68);
  film.set('#world', camera(630, 594, 1.87), 10.99);
  hide("#bridge", 11);
  film.set(".chat-head", {autoAlpha: 0}, 10.99);
  film.to(".chat-head", {autoAlpha: 1, duration: .28}, 21.22);
  film.to(".chat-head", {autoAlpha: 0, duration: .23}, 25.16);
  film.set(".chat-head", {autoAlpha: 1}, 35.49);
  film.to(".chat-head", {autoAlpha: 0, duration: .25}, 39.28);
  film.to(".inbox-head", {autoAlpha: 0, duration: .25}, 46.78);
  film.from('#requested span', {
    y: 17, opacity: 0, stagger: 1.22, duration: .45, ease: 'power2.out',
  }, 16.1);
  film.to('#requested', {autoAlpha: 0, duration: .28}, 20.35);
  moveCamera(975, 535, 1.14, 20.27, 1.23);
  enter('#prompt', at('details_prompt', -.26), {x: -28, y: 14}, .32);
  enter('#reply', at('details_reply', -.08), {y: 26}, .36);
  // Both positions of the attachment use the same 16:9 crop as the full-bleed photograph.
  film.fromTo('#tile', {...chatTile, y: chatTile.y + 30, autoAlpha: 0}, {
    ...chatTile, autoAlpha: 1, duration: .35, immediateRender: false,
  }, at('photo_attach', -.06));
  enter('#attachment-caption', at('photo_attach', .19), {y: 9}, .27);
  film.to('#prompt,#reply,#attachment-caption', {autoAlpha: 0, duration: .23}, 25.24);
  film.to('#tile', {...fullTile, borderRadius: 0, ease: travel, duration: .75}, 25.25);
  show('#reference', 'terrace_reveal');
  hide('#tile', 'terrace_reveal');

  const build = gsap.timeline();
  build.from('#floor', {opacity: 0, duration: .7}, .12)
    .to('.measure-path', {strokeDashoffset: 0, duration: .79, stagger: 1.5, ease: 'power1.inOut'}, .19)
    .to('.measure-value', {autoAlpha: 1, duration: .24, stagger: 1.5}, .88);
  film.add(build, 'terrace_reveal');
  enter('.reference-tag', 26.05, {y: -14}, .34);
  draw('.post', cues.frame_build, .83, .095);
  draw('.rail', 30, .64, .15);
  draw('.slat', 30.8, .34, (cues.roof_land - 30.8 - .34) / 10);

  film.set('#world', returnCamera, 35.49);
  film.set('#tile', {...returnTile, borderRadius: 26, visibility: 'visible'}, 35.49);
  film.set('#attachment-caption', {autoAlpha: 1}, 'chat_return');
  film.set('#reply', {autoAlpha: 1}, 'chat_return');
  hide('#reference', 'chat_return');
  enter('#confirmation', at('handoff_message', -.12), {x: -25, y: 18}, .42);
  moveCamera(957, 570, 1.27, 35.5, 1.22);

  // The shared camera traverses the workspace as the original attachment joins the team inbox.
  // The tile and its dimensions stay in the camera world throughout this move.
  enter('#inbox', 39.16, {y: 19}, .55);
  film.fromTo('#route', {autoAlpha: 0, scaleX: 0}, {
    autoAlpha: .63, scaleX: 1, duration: .8, ease: 'power2.out', immediateRender: false,
  }, 39.12);
  film.to('#attachment-caption', {autoAlpha: 0, duration: .18}, 'tile_depart');
  const departure = {x: 988, y: 427, scale: .91};
  film.to('#tile', {...departure, duration: .72, ease: 'power2.inOut'}, 'tile_depart');
  enter('#tile-data', at('tile_depart', .10), {y: 13}, .34);
  film.to('#chat-main .bubble', {autoAlpha: 0, duration: .35}, 39.44);
  moveCamera(2910, 538, 1.03, 39.62, 2.38);
  film.to('#tile', {...destinationTile, borderRadius: 19, duration: 2.38, ease: travel}, 39.62);
  enter('.ticket-detail', 41.27, {y: 21}, .58);
  film.to('#tile-data', {autoAlpha: 0, y: 10, duration: .32}, 41.76);
  enter('.status', at('pending', -.18), {scale: .96, y: 7}, .27);
  film.to('#route', {autoAlpha: 0, duration: .28}, 41.87);

  moveCamera(2910, 558, 1.21, 43.8, 1.6);
  moveCamera(2910, 659, 1.26, 46.9, 1.3);
  enter('.draft', 47.6, {y: 18}, .48);
  const draft = document.querySelector('#draft-text');
  const question = draft.textContent;
  const editor = {count: 0};
  draft.textContent = '';
  film.to(editor, {
    count: question.length, duration: cues.draft_end - cues.draft_start, ease: 'none',
    onUpdate: () => { draft.textContent = question.slice(0, Math.round(editor.count)); },
  }, 'draft_start');

  show('#close', 'mayora_close');
  film.fromTo('#close', {clipPath: 'circle(0% at 50% 50%)'}, {
    clipPath: 'circle(72% at 50% 50%)', duration: .65, ease: travel, immediateRender: false,
  }, 'mayora_close');
  enter('.close-content', 53.38, {y: 20}, .54);
  film.from('.close-line', {scaleX: 0, duration: .68}, 53.9);
  film.from('.close-content h1', {y: 22, opacity: 0, duration: .65}, 'cta');
  film.set('#stage', {'--duration': 60}, 60);

  window.reelCueTimes = cues;
  window.__renderFrame = seconds => film.pause().time(Math.max(0, Math.min(60, seconds)), false);
  window.__renderFrame(0);
  if (!new URLSearchParams(location.search).has('render')) film.play();
}

Promise.all([document.fonts.ready, ...Array.from(document.images, image => image.decode())]).then(compose);
