/* Frame-by-frame video export. Each frame is drawn for its exact time and then
   encoded, so a slow device makes the export take longer but never stutter. */
(function(){
  const FPS=30, RATE=48000;
  let loading=null;
  const load=()=>loading||(loading=new Promise((ok,fail)=>{
    const s=document.createElement('script');s.src='/js/vendor/mediabunny.min.js';
    s.onload=()=>ok(window.Mediabunny);s.onerror=()=>{loading=null;s.remove();fail(new Error('encoder did not load'))};
    document.head.appendChild(s);
  }));
  // setTimeout is slowed to once a second in background tabs, a message is not
  const pause=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();r()};c.port2.postMessage(0)});

  // the song from the chosen start point, looping, cut to the length of the video
  async function soundTrack(url,start,seconds){
    const ac=new OfflineAudioContext(2,Math.ceil(seconds*RATE),RATE);
    const buf=await ac.decodeAudioData(await (await fetch(url)).arrayBuffer());
    const src=ac.createBufferSource();src.buffer=buf;src.loop=true;
    src.loopStart=start<buf.duration?start:0;src.loopEnd=buf.duration;
    src.connect(ac.destination);src.start(0,src.loopStart);
    return ac.startRendering();
  }

  /* o: canvas, frame(seconds), seconds, bitrate, song, songStart, progress(0..1), stopped()
     Resolves to a video Blob, or null when stopped or when this browser cannot do it
     (the caller then records the old way). */
  window.smoothExport=async function(o){
    if(!window.VideoEncoder||!window.OfflineAudioContext)return null;
    let out=null;
    try{
      const mb=await load(), size={width:o.canvas.width,height:o.canvas.height,bitrate:o.bitrate};
      if(o.song&&!window.AudioEncoder)return null;
      const can=async(video,audio)=>await mb.canEncodeVideo(video,size)&&
        (!o.song||await mb.canEncodeAudio(audio,{numberOfChannels:2,sampleRate:RATE,bitrate:128000}));
      let format,video,audio;
      if(await can('avc','aac')){format=new mb.Mp4OutputFormat({fastStart:'in-memory'});video='avc';audio='aac'}
      else if(await can('vp9','opus')){format=new mb.WebMOutputFormat();video='vp9';audio='opus'}
      else return null;
      const sound=o.song?await soundTrack(o.song,o.songStart||0,o.seconds):null;
      out=new mb.Output({format,target:new mb.BufferTarget()});
      const pics=new mb.CanvasSource(o.canvas,{codec:video,bitrate:o.bitrate,keyFrameInterval:2});
      out.addVideoTrack(pics,{frameRate:FPS});
      const tone=sound&&new mb.AudioBufferSource({codec:audio,bitrate:128000});
      if(tone)out.addAudioTrack(tone);
      await out.start();
      if(tone){tone.add(sound).catch(()=>{});}
      const total=Math.round(o.seconds*FPS);
      for(let i=0;i<total;i++){
        if(o.stopped&&o.stopped()){await out.cancel();return null}
        o.frame(i/FPS);
        await pics.add(i/FPS,1/FPS);
        if(i%3===0){o.progress&&o.progress(i/total);await pause()}
      }
      await out.finalize();
      return new Blob([out.target.buffer],{type:format.mimeType});
    }catch(e){
      console.warn('Smooth export failed, recording instead',e);
      try{await out?.cancel()}catch(x){}
      return null;
    }
  };
})();
