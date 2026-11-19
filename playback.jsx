// Playback shell only. GSAP owns the clock, tweens, easing, and scene timelines.
const clamp = gsap.utils.clamp;
const TimelineContext = React.createContext(null);
const useTimeline = () => React.useContext(TimelineContext);
const useTime = () => useTimeline().time;

function Stage({ width=1920, height=1080, duration=90, background='#FAFAF7',
  loop=true, autoplay=true, persistKey='mayora-film', children }) {
  const renderMode = /[?&]render=1/.test(location.search);
  const [time, updateTime] = React.useState(0);
  const [playing, setPlaying] = React.useState(autoplay && !renderMode);
  const [scale, setScale] = React.useState(1);
  const stageRef = React.useRef(null);
  const masterRef = React.useRef(null);
  const initialTime = React.useRef(renderMode ? 0 : Number(localStorage.getItem(persistKey+':t') || 0));
  const setTime = React.useCallback(value => {
    const tl = masterRef.current;
    const next = clamp(0, duration, typeof value === 'function' ? value(tl ? tl.time() : 0) : value);
    if (tl) tl.time(next, false);
    updateTime(next);
  }, [duration]);
  const registerTimeline = React.useCallback(tl => {
    masterRef.current = tl;
    tl.repeat(loop && !renderMode ? -1 : 0);
    tl.eventCallback('onUpdate', () => updateTime(tl.time()));
    tl.eventCallback('onComplete', () => setPlaying(false));
    // Prime zero-time GSAP sets before the first seek or paint.
    tl.pause().time(0.000001).time(clamp(0, duration, initialTime.current));
    window.__filmTimeline = tl;
    window.__filmInfo = { duration, width, height, fps:60, engine:'GSAP', version:gsap.version };
    window.__seek = value => { setPlaying(false); tl.pause(); setTime(value); };
    window.__renderFrame = value => {
      tl.pause(); setPlaying(false); setTime(value);
      return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    };
    if (autoplay && !renderMode) tl.play();
    return () => {
      if (masterRef.current === tl) {
        masterRef.current = null;
        delete window.__renderFrame; delete window.__filmTimeline; delete window.__seek;
      }
    };
  }, [duration, width, height, loop, autoplay, renderMode, setTime]);
  React.useEffect(() => {
    const tl = masterRef.current;
    if (tl) playing ? tl.play() : tl.pause();
  }, [playing]);
  React.useEffect(() => {
    if (renderMode) document.documentElement.dataset.render='1';
    const el=stageRef.current;
    const measure=()=>setScale(Math.max(.05, Math.min(el.clientWidth/width,(el.clientHeight-(renderMode ? 0 : 44))/height)));
    measure(); const ro=new ResizeObserver(measure); ro.observe(el);
    return ()=>ro.disconnect();
  }, [width,height,renderMode]);
  React.useEffect(() => {
    const key=e=> {
      if (/INPUT|TEXTAREA/.test(e.target.tagName)) return;
      if(e.code==='Space'){e.preventDefault();setPlaying(v=>!v);}
      if(e.code==='ArrowLeft') setTime(v=>v-(e.shiftKey?1:.1));
      if(e.code==='ArrowRight') setTime(v=>v+(e.shiftKey?1:.1));
      if(e.key==='0'||e.code==='Home') setTime(0);
    };
    window.addEventListener('keydown',key);
    return ()=>window.removeEventListener('keydown',key);
  },[setTime]);
  React.useEffect(()=> {
    if(!renderMode && !playing) localStorage.setItem(persistKey+':t',String(time));
  },[playing,time,renderMode,persistKey]);
  const value=React.useMemo(()=>({time,duration,playing,setTime,setPlaying,registerTimeline}),
    [time,duration,playing,setTime,registerTimeline]);
  return <div ref={stageRef} style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',background:'#0a0a0a',fontFamily:'Inter,system-ui,sans-serif'}}>
    <div style={{flex:1,width:'100%',display:'flex',alignItems:renderMode ? 'flex-start' : 'center',justifyContent:'center',overflow:'hidden',minHeight:0}}>
      <div style={{width,height,background,position:'relative',transform:`scale(${scale})`,transformOrigin:'center',flexShrink:0,overflow:'hidden'}}>
        <TimelineContext.Provider value={value}>{children}</TimelineContext.Provider>
      </div>
    </div>
    {!renderMode && <PlaybackBar time={time} duration={duration} playing={playing} onPlayPause={()=>setPlaying(v=>!v)} onReset={()=>setTime(0)} onSeek={setTime} onHover={()=>{}} />}
  </div>;
}

function PlaybackBar({ time, duration, playing, onPlayPause, onReset, onSeek, onHover }) {
  const trackRef = React.useRef(null);
  const [dragging, setDragging] = React.useState(false);

  const timeFromEvent = React.useCallback((e) => {
    const rect = trackRef.current.getBoundingClientRect();
    const x = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    return x * duration;
  }, [duration]);

  const onTrackMove = (e) => {
    if (!trackRef.current) return;
    const t = timeFromEvent(e);
    if (dragging) {
      onSeek(t);
    } else {
      onHover(t);
    }
  };

  const onTrackLeave = () => {
    if (!dragging) onHover(null);
  };

  const onTrackDown = (e) => {
    setDragging(true);
    const t = timeFromEvent(e);
    onSeek(t);
    onHover(null);
  };

  React.useEffect(() => {
    if (!dragging) return;
    const onUp = () => setDragging(false);
    const onMove = (e) => {
      if (!trackRef.current) return;
      const t = timeFromEvent(e);
      onSeek(t);
    };
    window.addEventListener('mouseup', onUp);
    window.addEventListener('mousemove', onMove);
    return () => {
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('mousemove', onMove);
    };
  }, [dragging, timeFromEvent, onSeek]);

  const pct = duration > 0 ? (time / duration) * 100 : 0;
  const fmt = (t) => {
    const total = Math.max(0, t);
    const m = Math.floor(total / 60);
    const s = Math.floor(total % 60);
    const cs = Math.floor((total * 100) % 100);
    return `${String(m).padStart(1, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
  };

  const mono = 'JetBrains Mono, ui-monospace, SFMono-Regular, monospace';

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '8px 16px',
      background: 'rgba(20,20,20,0.92)',
      borderTop: '1px solid rgba(255,255,255,0.08)',
      width: '100%',
      maxWidth: 680,
      alignSelf: 'center',

      borderRadius: 8,
      color: '#f6f4ef',
      fontFamily: 'Inter, system-ui, sans-serif',
      userSelect: 'none',
      flexShrink: 0,
    }}>
      <IconButton onClick={onReset} title="Return to start (0)">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M3 2v10M12 2L5 7l7 5V2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round"/>
        </svg>
      </IconButton>
      <IconButton onClick={onPlayPause} title="Play/pause (space)">
        {playing ? (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <rect x="3" y="2" width="3" height="10" fill="currentColor"/>
            <rect x="8" y="2" width="3" height="10" fill="currentColor"/>
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M3 2l9 5-9 5V2z" fill="currentColor"/>
          </svg>
        )}
      </IconButton>

      {/* Current time: fixed width so it doesn't thrash */}
      <div style={{
        fontFamily: mono,
        fontSize: 12,
        fontVariantNumeric: 'tabular-nums',
        width: 64, textAlign: 'right',
        color: '#f6f4ef',
      }}>
        {fmt(time)}
      </div>

      {/* Scrub track */}
      <div
        ref={trackRef}
        onMouseMove={onTrackMove}
        onMouseLeave={onTrackLeave}
        onMouseDown={onTrackDown}
        style={{
          flex: 1,
          height: 22,
          position: 'relative',
          cursor: 'pointer',
          display: 'flex', alignItems: 'center',
        }}
      >
        <div style={{
          position: 'absolute',
          left: 0, right: 0, height: 4,
          background: 'rgba(255,255,255,0.12)',
          borderRadius: 2,
        }}/>
        <div style={{
          position: 'absolute',
          left: 0, width: `${pct}%`, height: 4,
          background: 'oklch(72% 0.12 250)',
          borderRadius: 2,
        }}/>
        <div style={{
          position: 'absolute',
          left: `${pct}%`, top: '50%',
          width: 12, height: 12,
          marginLeft: -6, marginTop: -6,
          background: '#fff',
          borderRadius: 6,
          boxShadow: '0 2px 4px rgba(0,0,0,0.4)',
        }}/>
      </div>

      {/* Duration: fixed width */}
      <div style={{
        fontFamily: mono,
        fontSize: 12,
        fontVariantNumeric: 'tabular-nums',
        width: 64, textAlign: 'left',
        color: 'rgba(246,244,239,0.55)',
      }}>
        {fmt(duration)}
      </div>
    </div>
  );
}

function IconButton({ children, onClick, title }) {
  const [hover, setHover] = React.useState(false);
  return (
    <button
      onClick={onClick}
      title={title}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        width: 28, height: 28,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: hover ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 6,
        color: '#f6f4ef',
        cursor: 'pointer',
        padding: 0,
        transition: 'background 120ms',
      }}
    >
      {children}
    </button>
  );
}



Object.assign(window, {clamp, TimelineContext, useTime, useTimeline, Stage, PlaybackBar});
