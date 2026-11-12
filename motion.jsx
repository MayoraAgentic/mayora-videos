// GSAP scene choreography. Each chapter has a distinct composition and transition.
const MOTION=Object.freeze({enter:'power3.out',move:'power2.inOut',exit:'power2.in',settle:'back.out(1.12)'});
function createSalesTimeline(root){
  const q=gsap.utils.selector(root),tl=gsap.timeline({id:'55-second-sales-story'});
  const el=s=>q(s), scene=name=>el(`[data-scene="${name}"]`);
  const enter=(target,from,at,duration=.7,ease=MOTION.enter)=>{
    tl.fromTo(target,{opacity:0,...from},{opacity:1,x:0,y:0,rotation:0,scale:1,duration,ease,immediateRender:false},at);
  };
  const chapter=(name,start,end)=>{
    tl.set(scene(name),{autoAlpha:1},start);
    if(end)tl.to(scene(name),{autoAlpha:0,duration:.3,ease:'power1.in'},end-.3);
  };
  gsap.set(el('[data-scene], [data-opportunity]'),{autoAlpha:0});
  gsap.set(el('.section-title, [data-brand], [data-hook-word], [data-hook-sub], [data-hook-eyebrow], [data-hook-clock], [data-notification], [data-discovery-chat], [data-document-tray], [data-source], [data-source-note], [data-message], [data-knowledge], [data-agent-blueprint], [data-agent-ready], [data-approval], [data-agent-node], [data-whatsapp-node], [data-connecting], [data-connected], [data-connection-signal], [data-phone], [data-conversation-aside], [data-conversation-caption], [data-phone-typing], [data-outcome-line], [data-outcome-check], [data-team-notification], [data-opportunity-card], [data-ticket-field], [data-closing-mark], [data-closing-price], [data-closing-line], [data-closing-cta]'),{opacity:0});
  enter(el('[data-brand]'),{y:-8},.05,.6);

  // 0–4: an actual incoming message interrupts the quiet, oversized clock.
  chapter('hook',0,4.15);
  enter(el('[data-hook-eyebrow]'),{y:10},.1,.5);
  tl.fromTo(el('[data-hook-word]'),{y:45,opacity:0},{y:0,opacity:1,stagger:.12,duration:.85,ease:'power4.out',immediateRender:false},.18);
  enter(el('[data-hook-clock]'),{scale:.95},.35,1.1);
  enter(el('[data-hook-sub]'),{y:14},1.05,.65);
  enter(el('[data-notification]'),{x:160,rotation:3},1.35,.9,'back.out(1.05)');
  tl.to(el('[data-notification]'),{y:-18,duration:1.1,ease:'sine.inOut'},2.4)
    .to(el('[data-hook-word], [data-hook-sub]'),{y:-22,opacity:0,stagger:.04,duration:.35,ease:MOTION.exit},3.7);

  // 4–12: discovery in a real product window; source files peel out toward preparation.
  chapter('discovery',3.85,12.2);
  enter(el('[data-scene="discovery"] .section-title'),{y:18},4,.6);
  enter(el('[data-discovery-chat]'),{y:100,scale:.98},4.15,.8);
  enter(el('[data-message="business"]'),{x:35},4.75,.55);
  enter(el('[data-message="sources"]'),{y:18},6.75,.55);
  // Reveal the destination only once the camera has arrived (7.9 + 1.35).
  enter(el('[data-document-tray]'),{y:0},9.25,.2);
  enter(el('[data-source="services"]'),{y:35,rotation:3},9.25,.55,MOTION.settle);
  enter(el('[data-source="policies"]'),{y:35,rotation:-3},9.75,.55,MOTION.settle);
  enter(el('[data-source-note]'),{x:-12},10.3,.4);
  tl.to(el('[data-source]'),{x:100,y:-90,scale:.8,opacity:0,stagger:.09,duration:.55,ease:'power2.in'},11.45)
    .to(el('[data-discovery-chat]'),{x:-100,opacity:0,duration:.5,ease:MOTION.exit},11.55);

  // 12–22: three sources assemble into an agent, with visible information flow.
  chapter('preparation',11.9,22.25);
  enter(el('[data-scene="preparation"] .section-title'),{x:-30},12.05,.7);
  el('[data-knowledge]').forEach((card,i)=>enter(card,{x:-110,rotation:(i-1)*2.5},12.65+i*.6,.85,MOTION.settle));
  enter(el('[data-agent-blueprint]'),{y:22,scale:.97},16.6,.65);
  const paths=el('[data-link]');
  gsap.set(paths,{strokeDasharray:600,strokeDashoffset:600});gsap.set(el('[data-particle]'),{opacity:0});
  paths.forEach((path,i)=>{
    tl.to(path,{strokeDashoffset:0,duration:.55,ease:'power2.inOut'},16.7+i*.2);
    const particle=el('[data-particle]')[i];
    tl.set(particle,{opacity:1},17+i*.18)
      .to(particle,{motionPath:{path,align:path,alignOrigin:[.5,.5]},duration:.7,ease:'power1.inOut'},17+i*.18)
      .set(particle,{opacity:0},17.7+i*.18);
  });
  tl.to(el('[data-agent-logo]'),{scale:1.045,repeat:1,yoyo:true,duration:.45,ease:'sine.inOut'},17.35)
    .to(el('[data-agent-working]'),{opacity:0,y:-6,duration:.3},17.9);
  enter(el('[data-agent-ready]'),{y:8},18.25,.55);
  enter(el('[data-approval]'),{y:20,scale:.97},20.35,.55,MOTION.settle);
  tl.to(el('[data-knowledge]'),{x:-60,opacity:0,stagger:.07,duration:.4,ease:MOTION.exit},21.55)
    .to(el('[data-agent-blueprint], [data-approval]'),{scale:.96,opacity:0,duration:.4,ease:MOTION.exit},21.8);

  // 22–28: a physical connection draws across the frame, then the inbox opens.
  chapter('activation',21.95,28.35);
  enter(el('[data-scene="activation"] .section-title'),{y:20},22.1,.65);
  enter(el('[data-agent-node]'),{x:-100},22.4,.8);
  enter(el('[data-whatsapp-node]'),{x:100},22.65,.8);
  const wire=el('[data-wire]');gsap.set(wire,{strokeDasharray:500,strokeDashoffset:500});
  enter(el('[data-connecting]'),{y:12},23.1,.4);
  tl.to(wire,{strokeDashoffset:0,duration:1.2,ease:'power2.inOut'},23.45)
    .set(el('[data-connection-signal]'),{x:710,y:519,opacity:1},23.6)
    .to(el('[data-connection-signal]'),{x:1210,duration:1.1,ease:'power2.inOut'},23.6)
    .to(el('[data-connection-signal]'),{opacity:0,duration:.2},24.7)
    .to(el('[data-connecting]'),{opacity:0,duration:.2},24.85);
  enter(el('[data-connected]'),{y:12,scale:.97},25.85,.5,MOTION.settle);
  tl.to(el('[data-whatsapp-node] .connection-circle'),{boxShadow:'0 0 0 24px rgba(143,163,30,0.12)',duration:.55,repeat:1,yoyo:true,ease:'sine.inOut'},25.85)
    .to(el('[data-agent-node]'),{x:-110,opacity:0,duration:.45,ease:MOTION.exit},27.65)
    .to(el('[data-whatsapp-node]'),{y:-160,scale:.8,opacity:0,duration:.55,ease:MOTION.move},27.65);

  // 28–43: a compact conversation, then a request visibly crosses into the business.
  chapter('conversation',27.95,43.5);
  enter(el('[data-conversation-caption]'),{x:-20},28.05,.6);
  tl.fromTo(el('[data-phone]'),{opacity:1,y:25,clipPath:'inset(0% 0% 100% 0% round 26px)'},{opacity:1,y:0,clipPath:'inset(0% 0% 0% 0% round 26px)',duration:.8,ease:'power3.out',immediateRender:false},28.1);
  enter(el('[data-conversation-aside]'),{x:60},28.55,.8);
  SHORT_MESSAGES.forEach(m=>enter(el(`[data-message="${m.id}"]`),m.who==='user'?{x:24}:{y:15},m.at,.48));
  const typing=el('[data-phone-typing]'),dots=el('[data-typing-dot]');
  for(const [at,y] of [[29.7,132],[35.6,342]]){
    tl.set(typing,{y:y-130,opacity:0},at).to(typing,{opacity:1,duration:.15},at)
      .to(dots,{y:-4,duration:.2,stagger:.08,repeat:1,yoyo:true,ease:'sine.inOut'},at+.04)
      .to(typing,{opacity:0,duration:.14},at+.65);
  }
  tl.to(el('[data-conversation-aside]'),{opacity:0,x:45,duration:.35,ease:MOTION.exit},30.85);
  tl.set(el('[data-opportunity]'),{autoAlpha:1},40.4);
  enter(el('[data-opportunity-card]'),{y:24,scale:.98},40.4,.6,MOTION.settle);
  el('[data-ticket-field]').forEach((field,i)=>enter(field,{y:12},40.6+i*.17,.4));
  enter(el('[data-team-notification]'),{y:-18,scale:.98},41.05,.6,MOTION.settle);
  tl.to(el('[data-phone]'),{x:-150,opacity:0,duration:.6,ease:MOTION.exit},42.75)
    .to(el('[data-conversation-caption]'),{opacity:0,duration:.3},42.8);

  // 43–49: the SAME request stays on screen; the story now shows the business result.
  chapter('outcome',43,49.35);
  tl.to(root,{backgroundColor:'#F0F1E7',duration:.6},43);
  tl.fromTo(el('[data-outcome-line]'),{y:26,opacity:0},{y:0,opacity:1,duration:.7,stagger:.13,ease:'power3.out',immediateRender:false},43.5);
  el('[data-outcome-check]').forEach((check,i)=>enter(check,{x:-22},44.55+i*.55,.65));
  tl.to(el('[data-opportunity-card]'),{borderColor:'#B8C48B',boxShadow:'0 24px 70px -28px rgba(39,43,0,.19)',duration:.8},44.5);

  // 49–55: olive brand reveal gives the price and invitation six readable seconds.
  tl.set(scene('closing'),{autoAlpha:1},48.9)
    .fromTo(scene('closing'),{clipPath:'circle(0% at 50% 50%)'},{clipPath:'circle(135% at 50% 50%)',duration:.8,ease:'power2.inOut',immediateRender:false},48.9)
    .to(el('[data-brand]'),{opacity:0,duration:.25},48.85);
  enter(el('[data-closing-mark]'),{y:35,rotation:-7},49.25,.9,MOTION.settle);
  enter(el('[data-closing-price]'),{y:28},49.4,.8);
  tl.fromTo(el('[data-closing-line]'),{opacity:0,y:12},{opacity:1,y:0,stagger:.1,duration:.6,ease:MOTION.enter,immediateRender:false},49.55);
  enter(el('[data-closing-cta]'),{x:30},50.25,.7);
  [
    ['[data-scene="discovery"] .section-title',7.65,null],
    ['[data-scene="preparation"] .section-title',14.95,null],
    ['[data-conversation-caption]',39.0,null],
  ].forEach(([selector,away,back])=>{
    tl.to(el(selector),{opacity:0,duration:.25},away);
    if(back!==null)tl.to(el(selector),{opacity:1,duration:.35},back);
  });
  return tl;
}
Object.assign(window,{createSalesTimeline});

// Virtual 2D camera: every shot transforms ONE shared world, preserving the
// spatial relationships between components. Focus is expressed in scene units.
const CAMERA_SHOTS=Object.freeze([
  {at:4.25,duration:1, cx:700,cy:600,zoom:1.17},
  {at:7.9,duration:1.35,cx:1340,cy:595,zoom:1.15},
  {at:10.55,duration:1,cx:960,cy:540,zoom:1},
  {at:12.5,duration:1,cx:690,cy:590,zoom:1.12},
  {at:15.2,duration:1.4,cx:1310,cy:600,zoom:1.2},
  {at:19.5,duration:.85,cx:1290,cy:650,zoom:1.18},
  {at:21.15,duration:.85,cx:960,cy:540,zoom:1},
  {at:31.2,duration:1,cx:600,cy:600,zoom:1.2},
  {at:39.25,duration:1.15,cx:1260,cy:620,zoom:1.15},
  {at:42.4,duration:1.1,cx:960,cy:540,zoom:1},
]);
function createCameraTimeline(world){
  const tl=gsap.timeline({id:'virtual-camera'});
  gsap.set(world,{x:0,y:0,scale:1,transformOrigin:'0 0',force3D:false});
  CAMERA_SHOTS.forEach(({at,duration,cx,cy,zoom})=>{
    tl.to(world,{x:960-cx*zoom,y:540-cy*zoom,scale:zoom,duration,
      force3D:false,ease:'power2.inOut'},at);
  });
  return tl;
}
Object.assign(window,{CAMERA_SHOTS,createCameraTimeline});
