function GeneralFilm(){
  const root=React.useRef(null),{registerTimeline}=useTimeline();
  React.useLayoutEffect(()=>{
    let cancelled=false,ctx,unregister;
    document.fonts.ready.then(()=>{
      if(cancelled)return;
      ctx=gsap.context(()=>{
        const master=gsap.timeline({paused:true,id:'mayora-general'});
        Object.entries(GENERAL_CHAPTERS).forEach(([name,t])=>master.addLabel(name,t));
        master.add(createGeneralTimeline(root.current),0);
        master.add(createGeneralCamera(root.current.querySelector('[data-camera-world]')),0);
        master.to({},{duration:55},0);
        unregister=registerTimeline(master);
      },root);
    });
    return()=>{cancelled=true;if(unregister)unregister();if(ctx)ctx.revert();};
  },[registerTimeline]);
  return <div id="film-root" className={GENERAL_EXPERIMENT ? "g-film g-film-experiment" : "g-film"} ref={root} style={{position:'absolute',inset:0,background:PAPER,overflow:'hidden'}}><div data-camera-world style={{position:'absolute',inset:0,transformOrigin:'0 0'}}><Brand/><GeneralProblems/><GeneralSolution/><GeneralKnowledge/><GeneralConnection/><GeneralExample/><GeneralOutcome/><GeneralRequest/></div><GeneralClosing/>{GENERAL_EXPERIMENT && <div className="g-opening-blank" data-opening-blank aria-hidden="true"/>}</div>;
}
ReactDOM.createRoot(document.getElementById('root')).render(<Stage width={1920} height={1080} duration={55} persistKey="mayora-general"><GeneralFilm/></Stage>);
