const story = window.story;
const by = s => document.querySelector(s);
const tl = gsap.timeline({paused:true});
by('h1').textContent = story.title;
by('header').textContent = story.shop + ' · Ejemplo';
by('aside h2').textContent = story.source;
by('.end p').textContent = story.cta;
function row(title, detail){
  const el=document.createElement('div'); el.className='row'; el.textContent=title;
  const sub=document.createElement('small'); sub.textContent=detail; el.append(sub); return el;
}
story.items.forEach(item=>by('.items').append(row(...item.split('|'))));
(async()=>{
 await document.fonts.ready;
 await Promise.all([...document.images].map(i=>i.decode()));
 tl.from('article',{x:75,opacity:0,duration:.8,ease:'power3.out'},0);
 tl.set('aside,.end',{autoAlpha:0},0);
 // Travel across a shared set, settling before the next readable cue.
 const shots={
  recomendar:[[0,760,470,1.12],[3.95,1275,550,1.30],[7.05,680,610,1.23],[14,1340,620,1.40],[16.4,695,670,1.22]],
  excepcion:[[0,775,480,1.12],[7.35,690,600,1.25],[12.05,1280,565,1.32],[17.6,690,650,1.22],[22,1370,595,1.40]],
  'pregunta-real':[[0,795,475,1.12],[8.1,1290,575,1.34],[14.45,705,595,1.23],[24,775,610,1.10]]
 };
 const piece=location.pathname.split('/').pop().replace('.html','');
 for(const [time,cx,cy,zoom] of shots[piece]){
  tl.to('.world',{transformOrigin:'0 0',x:960-cx*zoom,y:540-cy*zoom,scale:zoom,duration:time===0?.68:1.05,ease:'power2.inOut'},time);
 }
 // Clear the establishing title before tracking past its edge.
 tl.to('nav,h1',{autoAlpha:0,y:-16,duration:.4,ease:'power2.in'},shots[piece][1][0]-.4);
 let total=0;
 for(const [time,kind,copy] of story.events){
  if(kind==='source'){
   tl.fromTo('.source',{autoAlpha:0,x:70},{autoAlpha:1,x:0,duration:.85,ease:'power3.out'},time);
  }else if(kind==='focus'){
   by('.badge').textContent='✓  '+copy;
   tl.from('.badge',{autoAlpha:0,y:15,duration:.5},time);

  }else if(kind==='result'){
   const result=by('.result'); const [title,...lines]=copy.split('|');
   result.querySelector('h2').textContent=title;
   lines.forEach(line=>result.append(row(line,'')));
   tl.to('.source',{autoAlpha:0,duration:.3},time);
   tl.fromTo(result,{autoAlpha:0,y:40},{autoAlpha:1,y:0,duration:.65},time+.3);
  }else if(kind==='reset'){
   tl.to('.stack',{y:-total,duration:.55},time);
   tl.set('header',{textContent:copy},time+.55);
   tl.set([...by('.stack').children],{autoAlpha:0},time+.55);
  }else{
   const el=document.createElement('p'); el.className='msg '+kind; el.textContent=copy;
   by('.stack').append(el);
   total=el.offsetTop+el.offsetHeight-by('.stack').offsetTop;
   const offset=Math.max(0,total-by('.chat').clientHeight);
   tl.to('.stack',{y:-offset,duration:.52,ease:'power2.inOut'},time);
   tl.from(el,{autoAlpha:0,y:17,duration:.56,ease:'power3.out'},time);
  }
 }
 tl.fromTo('.end',{autoAlpha:1,clipPath:'circle(0% at 50% 50%)'},{clipPath:'circle(130% at 50% 50%)',duration:.85,ease:'power2.inOut',immediateRender:false},story.close);
 tl.set('main',{opacity:1},story.duration);
 const spans=tl.getChildren(false,true,false).map(tween=>[tween.startTime(),tween.endTime()]);
 window.__renderFrame=t=>{
  tl.seek(t);
  // Reading holds have identical pixels until the next tween starts.
  if(spans.some(([start,end])=>start<=t && t<=end))return t;
  return Math.max(0,...spans.map(([,end])=>end).filter(end=>end<t));
 };
 if(!location.search.includes('render'))tl.play();
})();
