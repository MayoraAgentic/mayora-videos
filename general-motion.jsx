// Explicit cue times keep camera arrivals, reveals and sound accents aligned.
const GENERAL_CUES=Object.freeze({documents:[17.3,17.75,18.2],agent:20.1,ready:21.1,approval:21.4,connecting:24.2,connected:26.25,ticket:40.65,team:41.65,closing:48.9});
const GENERAL_SHOTS=Object.freeze([
  {at:17.5,duration:.9,cx:720,cy:570,zoom:1.14},
  {at:19,duration:1.1,cx:1280,cy:595,zoom:1.15},
  {at:22.45,duration:.8,cx:960,cy:540,zoom:1},
  {at:31.6,duration:1,cx:590,cy:610,zoom:1.14},
  {at:39.95,duration:.7,cx:1250,cy:600,zoom:1.14},
  {at:42.6,duration:.9,cx:960,cy:540,zoom:1},
]);
const GENERAL_EXPERIMENT = new URLSearchParams(window.location.search).has('sound-motion');
const SOLUTION_REVEAL = {at:15.98,duration:.97,cx:965,cy:540,zoom:.92};
function createGeneralCamera(world){
  const tl=gsap.timeline({id:'general-camera'});
  gsap.set(world,{x:0,y:0,scale:1,transformOrigin:'0 0',force3D:false});
  const shots = GENERAL_EXPERIMENT ? [SOLUTION_REVEAL, ...GENERAL_SHOTS] : GENERAL_SHOTS;
  shots.forEach(({at,duration,cx,cy,zoom})=>tl.to(world,{x:960-cx*zoom,y:540-cy*zoom,scale:zoom,duration,ease:'power2.inOut',force3D:false},at));
  return tl;
}
function createGeneralTimeline(root){
  const q=gsap.utils.selector(root),tl=gsap.timeline({id:'general-story'});
  const enter=(selector,at,from={y:20},duration=.6,ease='power3.out')=>{
    const target=q(selector);gsap.set(target,{opacity:0});
    tl.fromTo(target,{opacity:0,...from},{opacity:1,x:0,y:0,scale:1,rotation:0,duration,ease,immediateRender:false},at);
  };
  const fade=(selector,at,duration=.3)=>tl.to(q(selector),{opacity:0,duration,ease:'power2.in'},at);
  const chapter=(name,at,end)=>{
    const target=q(`[data-g-scene="${name}"]`);
    tl.set(target,{autoAlpha:1},at);
    if(end)tl.to(target,{autoAlpha:0,duration:.3,ease:'power1.in'},end-.3);
  };
  gsap.set(q('[data-g-scene],[data-problem],[data-g-request]'),{autoAlpha:0});
  enter('[data-brand]',.05,{y:-8},.6);
  chapter('problems',0,11.2);
  const beats=[['wait',0,3.7],['repeat',3.6,7.25],['lost',7.1,11.15]];
  beats.forEach(([name,start,end])=>{
    const selector=`[data-problem="${name}"]`;
    tl.set(q(selector),{autoAlpha:1},start);
    enter(`${selector} .g-title`,start+.12,{y:30},.65);
    tl.to(q(selector),{autoAlpha:0,y:-22,duration:.32,ease:'power2.in'},end-.32);
  });
  if (GENERAL_EXPERIMENT) {
    tl.to(q('[data-opening-blank]'),{autoAlpha:0,duration:.28,ease:'power1.inOut'},.22);
    const tones = ['#E9EFDA', '#F2F0E1', '#E3EBD2'];
    beats.forEach(([name, start], index) => {
      const panel = q(`[data-problem="${name}"]`);
      tl.to(root, {backgroundColor:tones[index], duration:.55, ease:'sine.inOut'}, Math.max(0,start-.16));
      tl.fromTo(panel, {'--backplate-opacity':0}, {'--backplate-opacity':1,duration:.45,ease:'power2.out',immediateRender:false},[.35,4.05,7.45][index]);
    });
    tl.to(root,{backgroundColor:'#F7F8F4',duration:.6,ease:'sine.inOut'},10.72);
    tl.to(q('.g-solution'),{autoAlpha:0,duration:.38,ease:'power2.in'},16.27);
  }
  enter('[data-problem-ui]',.35,{x:70},.7);
  enter('[data-wait-message]',.8,{y:15},.55);
  enter('[data-wait-state]',1.5,{y:9},.4);
  q('[data-repeat]').forEach((card,i)=>{
    gsap.set(card,{opacity:0});
    tl.fromTo(card,{opacity:0,x:75,rotation:GENERAL_EXPERIMENT ? 0 : 2-i},{opacity:1,x:0,rotation:0,duration:.6,ease:'back.out(1.08)',immediateRender:false},4.05+i*.38);
  });
  enter('[data-interest]',7.45,{x:55},.65);
  enter('.g-gap',8.05,{scaleY:0},.55);
  enter('[data-missing]',8.3,{y:22},.45);

  chapter('solution',10.95,17.1);
  enter('[data-solution-kicker]',11.1,{y:10},.4);
  enter('[data-solution-mark]',11.2,{y:25,scale:.92},.8);
  enter('[data-solution-name]',11.45,{y:28},.8);
  enter('[data-solution-sub]',12.05,{y:18},.6);
  enter('[data-solution-description]',12.55,{y:14},.65);
  q('[data-solution-chip]').forEach((chip,i)=>{
    gsap.set(chip,{opacity:0});tl.fromTo(chip,{opacity:0,y:18},{opacity:1,y:0,duration:.6,ease:'power3.out',immediateRender:false},13.5+i*.18);
  });

  chapter('knowledge',16.95,23.25);
  fade('[data-brand]',17.3,.15);
  tl.to(q('[data-brand]'),{opacity:1,duration:.3},23.25);
  enter('[data-knowledge-title]',17.05,{y:18},.6);
  q('[data-g-source]').forEach((card,i)=>{
    gsap.set(card,{opacity:0});tl.fromTo(card,{opacity:0,x:-65,rotation:GENERAL_EXPERIMENT ? 0 : (i-1)*1.5},{opacity:1,x:0,rotation:0,duration:.6,ease:'back.out(1.08)',immediateRender:false},GENERAL_CUES.documents[i]);
  });
  fade('[data-knowledge-title]',18.7,.3);
  enter('[data-g-agent]',GENERAL_CUES.agent,{y:20,scale:.98},.55);
  q('[data-g-link]').forEach((path,i)=>{
    gsap.set(path,{strokeDasharray:600,strokeDashoffset:600});
    tl.to(path,{strokeDashoffset:0,duration:.55,ease:'power2.inOut'},20.2+i*.16);
  });
  enter('[data-g-ready]',GENERAL_CUES.ready,{y:10},.45);
  enter('[data-g-approval]',GENERAL_CUES.approval,{y:12},.35);

  chapter('connection',23.2,28.25);
  enter('[data-g-scene="connection"] .g-title',23.3,{y:18},.6);
  q('[data-g-node]').forEach((node,i)=>{
    gsap.set(node,{opacity:0});tl.fromTo(node,{opacity:0,x:i?60:-60},{opacity:1,x:0,duration:.65,ease:'power3.out',immediateRender:false},23.4+i*.15);
  });
  const wire=q('[data-g-wire]');gsap.set(wire,{strokeDasharray:500,strokeDashoffset:500});
  enter('[data-g-connecting]',GENERAL_CUES.connecting,{y:8},.4);
  tl.to(wire,{strokeDashoffset:0,duration:1.15,ease:'power2.inOut'},24.45);
  fade('[data-g-connecting]',25.9,.2);
  enter('[data-g-connected]',GENERAL_CUES.connected,{y:8},.45);
  tl.to(q('.g-node-whatsapp>div'),{boxShadow:'0 0 0 20px rgba(143,163,30,0.12)',duration:.45,repeat:1,yoyo:true,ease:'sine.inOut'},26.3);

  chapter('example',27.95,43.4);
  enter('[data-example-caption]',28.05,{x:-20},.55);
  const phone=q('[data-g-phone]');gsap.set(phone,{opacity:0});
  tl.fromTo(phone,{opacity:0,y:20,clipPath:'inset(0% 0% 100% 0% round 26px)'},{opacity:1,y:0,clipPath:'inset(0% 0% 0% 0% round 26px)',duration:.7,ease:'power3.out',immediateRender:false},28.1);
  GENERAL_MESSAGES.forEach(m=>enter(`[data-g-message="${m.id}"]`,m.at,m.who==='user'?{x:20}:{y:12},.42));
  fade('[data-example-caption]',31.1,.3);
  tl.set(q('[data-g-request]'),{autoAlpha:1},GENERAL_CUES.ticket);
  enter('[data-g-ticket]',GENERAL_CUES.ticket,{y:20,scale:.98},.55);
  q('[data-g-field]').forEach((field,i)=>{
    gsap.set(field,{opacity:0});tl.fromTo(field,{opacity:0,y:10},{opacity:1,y:0,duration:.35,ease:'power3.out',immediateRender:false},40.9+i*.13);
  });
  enter('[data-g-team]',GENERAL_CUES.team,{y:-16},.5);
  tl.to(phone,{opacity:0,x:-70,duration:.55,ease:'power2.in'},42.6);

  chapter('outcome',43,49.25);
  tl.to(root,{backgroundColor:'#F0F1E7',duration:.6},43);
  q('[data-g-result]').forEach((line,i)=>enter(line,43.5+i*.12,{y:20},.65));
  q('[data-g-check]').forEach((line,i)=>enter(line,44.65+i*.6,{x:-20},.55));
  tl.to(q('[data-g-ticket]'),{borderColor:'#B8C48B',duration:.6},44.5);

  chapter('closing',GENERAL_CUES.closing);
  tl.fromTo(q('[data-g-scene="closing"]'),{clipPath:'circle(0% at 50% 50%)'},{clipPath:'circle(135% at 50% 50%)',duration:.8,ease:'power2.inOut',immediateRender:false},GENERAL_CUES.closing);
  fade('[data-brand]',48.85,.25);
  enter('[data-g-closing-mark]',49.3,{y:24},.75);
  q('[data-g-closing-line]').forEach((line,i)=>enter(line,49.45+i*.16,{y:18},.65));
  enter('[data-g-cta]',50.25,{x:25},.45);
  return tl;
}
Object.assign(window,{GENERAL_CUES,GENERAL_SHOTS,createGeneralTimeline,createGeneralCamera});
