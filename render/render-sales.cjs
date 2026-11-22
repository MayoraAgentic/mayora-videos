const fs = require('node:fs');
const path = require('node:path');
const {spawn} = require('node:child_process');
const {openFilm,root} = require('./browser.cjs');
(async()=>{
  const fps=Number(process.env.FPS||60), duration=Number(process.env.DURATION||55);
  if(!Number.isFinite(fps)||fps<=0||!Number.isFinite(duration)||duration<=0)throw Error('Invalid FPS or DURATION');
  const preview=process.env.PREVIEW==='1';
  const cuesOnly=process.env.CUES_ONLY==='1';
  const silent=process.env.SILENT==='1';
  const [width,height]=(process.env.SIZE||'1920x1080').split('x').map(Number);
  if(![width,height].every(value=>Number.isInteger(value)&&value>0&&value%2===0))throw Error('Invalid SIZE');
  const output=path.resolve(root,process.env.OUTPUT||'output/Mayora-Sales-Demo-55s-Camera-v4.mp4');
  const qa=process.env.QA_DIR?path.resolve(root,process.env.QA_DIR):path.join(__dirname,'qa');fs.mkdirSync(qa,{recursive:true});
  const pixelRatio=Number(process.env.PIXEL_RATIO||(preview?1:2));
  if(!Number.isFinite(pixelRatio)||pixelRatio<1||pixelRatio>3)throw Error('Invalid PIXEL_RATIO');
  const accepted=path.join(root,'Mayora-Sales-Demo-groove.mp4');
  const shortScore=path.join(__dirname,'short-score.wav');
  const legacyAudio=[shortScore,accepted,path.join(__dirname,'sales-score.wav')];
  const audio=process.env.SOURCE_AUDIO?path.resolve(root,process.env.SOURCE_AUDIO):
    legacyAudio.find(file=>!process.env.FILM_ENTRY&&fs.existsSync(file));
  if(!preview&&!cuesOnly){
    if(process.env.FILM_ENTRY&&!process.env.OUTPUT)throw Error('Set OUTPUT to a new MP4 for this composition.');
    if(path.extname(output).toLowerCase()!=='.mp4')throw Error('OUTPUT must end in .mp4');
    if(fs.existsSync(output))throw Error(`Output already exists. Set OUTPUT to a new file: ${output}`);
    if(!silent&&(!audio||!fs.existsSync(audio)))throw Error('Audio file missing. Set SOURCE_AUDIO or use SILENT=1 for a picture-only export.');
  }
  const film=await openFilm({pixelRatio,width,height,entry:process.env.FILM_ENTRY||"Mayora Intro.html",soundMotion:process.env.SOUND_MOTION==="1"});
  let encoder, finished, scratch;
  try {
    const cues=await film.page.evaluate(()=>window.reelCueTimes);
    if(cues)fs.writeFileSync(path.join(qa,'cues.json'),JSON.stringify(cues,null,2));
    if(cuesOnly){
      if(!cues)throw Error('This composition does not expose window.reelCueTimes');
      return;
    }
    if(!preview){
      fs.mkdirSync(path.dirname(output),{recursive:true});
      scratch=fs.mkdtempSync(path.join(path.dirname(output),'.render-'));
      const temporary=path.join(scratch,'film.mp4');
      // Copy AAC directly when using an approved MP4 as the audio source.
      const audioArgs=silent?['-an']:path.extname(audio).toLowerCase()==='.mp4'?
        ['-c:a','copy']:['-af','loudnorm=I=-16:TP=-1.5:LRA=9','-c:a','aac','-b:a','256k'];
      const audioInput=silent?[]:['-i',audio,'-map','1:a:0'];
      encoder=spawn('ffmpeg',['-v','error','-n','-f','image2pipe','-vcodec','png','-framerate',String(fps),'-i','pipe:0',...audioInput,'-map','0:v:0','-vf',`scale=${width}:${height}:flags=lanczos,setsar=1`,'-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p',...audioArgs,'-t',String(duration),'-movflags','+faststart',temporary],{stdio:['pipe','inherit','inherit']});
      finished=new Promise((resolve,reject)=>{
        encoder.once('error',reject);
        encoder.once('close',resolve);
      });
      finished.catch(()=>{});
      encoder.stdin.on('error',error=>{film.errors.push(error.message);});
    }
    const times=preview?(process.env.TIMES?process.env.TIMES.split(',').map(Number):[2.4,5.8,10.5,15.5,19,20.9,24.4,26.4,31.7,37.7,41.7,46.5,52]):Array.from({length:Math.round(duration*fps)},(_,i)=>i/fps);
    let lastKey, png;
    for(let i=0;i<times.length;i++){
      const key=await film.page.evaluate(t=>{
        const value=window.__renderFrame(t);
        return typeof value==='number'?value:null;
      },times[i]);
      if(key===null||key!==lastKey)png=await film.page.screenshot({optimizeForSpeed:true,clip:{x:0,y:0,width,height}});
      lastKey=key;
      if(film.errors.length)throw Error(film.errors.join('\n'));
      if(preview)fs.writeFileSync(path.join(qa,`t-${times[i]}.png`),png);
      else await new Promise((resolve,reject)=>{
        encoder.stdin.write(png,error=>error?reject(error):resolve());
      });
      if(i%300===0)console.log(`${i+1}/${times.length}`);
    }
    if(encoder){
      encoder.stdin.end();
      const code=await finished;
      if(code!==0)throw Error(`FFmpeg failed: ${code}`);
      fs.linkSync(path.join(scratch,'film.mp4'),output);
    }
    console.log(`Finished: ${preview?qa:output}`);
  } finally {
    if(encoder&&encoder.exitCode===null&&encoder.signalCode===null){
      encoder.kill();
      await finished.catch(()=>{});
    }
    if(scratch)fs.rmSync(scratch,{recursive:true,force:true});
    await film.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
