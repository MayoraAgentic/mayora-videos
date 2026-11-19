const fs = require('node:fs');
const path = require('node:path');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const {openFilm,root} = require('./browser.cjs');
(async()=>{
  const fps=Number(process.env.FPS||60), duration=Number(process.env.DURATION||55);
  if(!Number.isFinite(fps)||fps<=0||!Number.isFinite(duration)||duration<=0||duration>55)throw Error('Invalid FPS or DURATION');
  const preview=process.env.PREVIEW;
  const [width,height]=(process.env.SIZE||'1920x1080').split('x').map(Number);
  if(![width,height].every(value=>Number.isInteger(value)&&value>0&&value%2===0))throw Error('Invalid SIZE');
  const output=path.resolve(root,process.env.OUTPUT||'Mayora-Sales-Demo-55s-Camera-v4.mp4');
  const qa=process.env.QA_DIR?path.resolve(root,process.env.QA_DIR):path.join(__dirname,'qa');fs.mkdirSync(qa,{recursive:true});
  const pixelRatio=Number(process.env.PIXEL_RATIO||(preview?1:2));
  if(!Number.isFinite(pixelRatio)||pixelRatio<1||pixelRatio>3)throw Error('Invalid PIXEL_RATIO');
  const film=await openFilm({pixelRatio,width,height,entry:process.env.FILM_ENTRY||"Mayora Intro.html",soundMotion:process.env.SOUND_MOTION==="1"});let encoder;
  try {
    if(!preview){
      fs.mkdirSync(path.dirname(output),{recursive:true});
      // Copy AAC directly when using an approved MP4 as the audio source.
      const accepted=path.join(root,'Mayora-Sales-Demo-groove.mp4');
      const shortScore=path.join(__dirname,'short-score.wav');
      const audio=process.env.SOURCE_AUDIO?path.resolve(root,process.env.SOURCE_AUDIO):fs.existsSync(shortScore)?shortScore:fs.existsSync(accepted)?accepted:path.join(__dirname,'sales-score.wav');
      const copyAudio=path.extname(audio).toLowerCase()==='.mp4';
      const audioArgs=copyAudio?['-c:a','copy']:['-af','loudnorm=I=-16:TP=-1.5:LRA=9','-c:a','aac','-b:a','256k'];
      encoder=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-vcodec','png','-framerate',String(fps),'-i','pipe:0','-i',audio,'-map','0:v:0','-map','1:a:0','-vf',`scale=${width}:${height}:flags=lanczos,setsar=1`,'-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p',...audioArgs,'-t',String(duration),'-movflags','+faststart',output],{stdio:['pipe','inherit','inherit']});
      encoder.on('error',error=>{film.errors.push(error.message);});
      encoder.stdin.on('error',error=>{film.errors.push(error.message);});
    }
    const times=preview?(process.env.TIMES?process.env.TIMES.split(',').map(Number):[2.4,5.8,10.5,15.5,19,20.9,24.4,26.4,31.7,37.7,41.7,46.5,52]):Array.from({length:Math.round(duration*fps)},(_,i)=>i/fps);
    const cues=await film.page.evaluate(()=>window.reelCueTimes);
    if(cues)fs.writeFileSync(path.join(qa,'cues.json'),JSON.stringify(cues,null,2));
    for(let i=0;i<times.length;i++){
      await film.page.evaluate(t=>window.__renderFrame(t),times[i]);
      const png=await film.page.screenshot({optimizeForSpeed:true,clip:{x:0,y:0,width,height}});
      if(film.errors.length)throw Error(film.errors.join('\n'));
      if(preview)fs.writeFileSync(path.join(qa,`t-${times[i]}.png`),png);
      else if(!encoder.stdin.write(png))await once(encoder.stdin,'drain');
      if(i%300===0)console.log(`${i+1}/${times.length}`);
    }
    if(encoder){
      const finished=once(encoder,'close');encoder.stdin.end();
      const [code]=await finished;if(code)throw Error(`FFmpeg failed: ${code}`);
    }
    console.log(`Finished: ${preview?qa:output}`);
  } finally {if(encoder&&!encoder.killed&&encoder.exitCode===null)encoder.kill();await film.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
