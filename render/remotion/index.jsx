import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {
  Composition, Html5Audio, getInputProps, registerRoot, staticFile,
  useCurrentFrame, useDelayRender, useRemotionEnvironment, useVideoConfig, watchStaticFile,
} from 'remotion';
import catalog from './catalog.json';

function HtmlFilm(props) {
  const {isStudio} = useRemotionEnvironment();
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!isStudio) return;
    const watcher = watchStaticFile('revision.txt', () => setRevision(current => current + 1));
    return () => watcher.cancel();
  }, [isStudio]);
  return <HtmlStage key={revision} {...props} revision={revision} />;
}

function HtmlStage({entry, soundMotion, soundtrack, revision}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const iframe = useRef(null);
  const time = useRef(0);
  const {delayRender, continueRender, cancelRender} = useDelayRender();
  const [loading] = useState(() => delayRender(`Cargando ${entry}`));
  const query = new URLSearchParams({render: '1', revision: String(revision)});
  if (soundMotion) query.set('sound-motion', '1');

  useEffect(() => {
    const started = Date.now();
    const timer = setInterval(() => {
      try {
        const page = iframe.current?.contentWindow;
        if (typeof page?.__renderFrame === 'function') {
          clearInterval(timer);
          page.__renderFrame(time.current);
          continueRender(loading);
        } else if (Date.now() - started > 20000) {
          throw new Error(`${entry} no expuso window.__renderFrame(segundos).`);
        }
      } catch (error) {
        clearInterval(timer);
        cancelRender(error);
      }
    }, 16);
    return () => clearInterval(timer);
  }, [cancelRender, continueRender, entry, loading]);

  useLayoutEffect(() => {
    time.current = frame / fps;
    iframe.current?.contentWindow?.__renderFrame?.(time.current);
  }, [fps, frame]);

  return (
    <>
      <iframe
        ref={iframe}
        title={entry}
        src={`${staticFile(`source/${entry}`)}?${query}`}
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0}}
      />
      {soundtrack && <Html5Audio src={staticFile(soundtrack)} />}
    </>
  );
}

function Root() {
  const {film} = getInputProps();
  const compositions = film ? [film] : catalog;
  return compositions.map(({id, width, height, duration, fps, ...props}) => (
    <Composition
      key={id}
      id={id}
      component={HtmlFilm}
      width={width}
      height={height}
      fps={fps}
      durationInFrames={Math.round(duration * fps)}
      defaultProps={props}
    />
  ));
}

registerRoot(Root);
