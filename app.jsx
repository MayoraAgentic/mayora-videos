// Master GSAP composition: one seekable clock, named scene timelines.
const DURATION=55;
function MayoraFilm(){
  const root=React.useRef(null);
  const {registerTimeline}=useTimeline();
  React.useLayoutEffect(()=>{
    let cancelled=false,ctx,unregister;
    document.fonts.ready.then(()=>{
      if(cancelled)return;
      ctx=gsap.context(()=>{
        gsap.registerPlugin(MotionPathPlugin);
        const master=gsap.timeline({paused:true,id:'mayora-sales-demo'});
        Object.entries(FILM_CHAPTERS).forEach(([name,at])=>master.addLabel(name,at));
        master.add(createSalesTimeline(root.current),0);
        master.add(createCameraTimeline(root.current.querySelector('[data-camera-world]')),0);
        master.to({}, {duration:DURATION},0);
        unregister=registerTimeline(master);
      },root);
    });
    return ()=>{cancelled=true;if(unregister)unregister();if(ctx)ctx.revert();};
  },[registerTimeline]);
  return <div ref={root} id="film-root" style={{position:'absolute',inset:0,background:PAPER,overflow:'hidden'}}>
    <div style={{position:'absolute',inset:0,pointerEvents:'none',background:'radial-gradient(120% 90% at 50% 42%, rgba(0,0,0,0) 55%, rgba(39,43,0,0.035) 100%)'}}/>
    <div data-camera-world style={{position:'absolute',inset:0,transformOrigin:'0 0'}}>
      <Brand/><HookScene/><DiscoveryScene/><PreparationScene/><ActivationScene/>
      <ConversationScene/><OutcomeScene/><Opportunity/>
    </div>
    <ClosingScene/>
  </div>;
}
ReactDOM.createRoot(document.getElementById('root')).render(
  <Stage width={1920} height={1080} duration={DURATION} background={PAPER} persistKey="mayora-film"><MayoraFilm/></Stage>
);
