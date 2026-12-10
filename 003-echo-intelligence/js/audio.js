// Motor de análise de áudio. Não grava e não reproduz o microfone.
const zeroAudio=()=>({level:0,bass:0,mid:0,treble:0,bands:Array(24).fill(0)});
const clampAudio=n=>Math.max(0,Math.min(1,n));
function audioMetrics(wave,spectrum,sampleRate,fftSize,gain=2){
  // RMS: amplitude média quadrática da onda (não é medição calibrada em dB).
  const rms=Math.sqrt(wave.reduce((sum,x)=>sum+x*x,0)/Math.max(1,wave.length));
  const hzPerBin=sampleRate/fftSize;
  function band(low,high){
    const start=Math.max(1,Math.ceil(low/hzPerBin));
    const end=Math.min(spectrum.length,Math.ceil(high/hzPerBin));
    let sum=0;for(let i=start;i<end;i++)sum+=spectrum[i]/255;
    return clampAudio(sum/Math.max(1,end-start)*gain);
  }
  const level=clampAudio(rms*gain*3);
  // Reduz o efeito do ruído de fundo muito baixo, sem tentar detectar fala.
  const gate=clampAudio(level/.035);
  return {level,bass:band(60,250)*gate,mid:band(250,2000)*gate,treble:band(2000,8000)*gate,
    bands:Array.from({length:24},(_,i)=>band(60*Math.pow(8000/60,i/24),60*Math.pow(8000/60,(i+1)/24))*gate)};
}
class EchoAudio {
  constructor(){this.generation=0;this.stream=null;this.context=null;this.analyser=null;this.source=null;this.gain=2;this.mode='off';}
  async start(){
    this.stop();const id=this.generation;
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!navigator.mediaDevices?.getUserMedia||!Context)throw new Error('Áudio indisponível. Use HTTPS ou localhost em um navegador compatível.');
    let ctx,stream;
    try{
      ctx=new Context();this.context=ctx;
      // Solicitação e retomada dentro da interação do usuário.
      const permission=navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
      const resumed=ctx.resume().catch(()=>{});
      stream=await permission;await resumed;
      if(id!==this.generation){stream.getTracks().forEach(t=>t.stop());return false;}
      if(ctx.state!=='running')throw new Error('O navegador suspendeu o áudio. Tente novamente.');
      this.stream=stream;this.source=ctx.createMediaStreamSource(stream);this.analyser=ctx.createAnalyser();
      this.analyser.fftSize=2048;this.analyser.smoothingTimeConstant=.75;
      this.source.connect(this.analyser); // Sem conexão aos alto-falantes: evita microfonia.
      this.wave=new Float32Array(this.analyser.fftSize);this.spectrum=new Uint8Array(this.analyser.frequencyBinCount);
      this.mode='mic';return true;
    }catch(error){if(stream)stream.getTracks().forEach(t=>t.stop());if(id===this.generation)this.stop();throw error;}
  }
  simulate(){this.stop();this.mode='demo';}
  read(now){
    if(this.mode==='demo'){
      // Sinal sintético, deliberadamente identificado como demonstração.
      const t=now/1000,level=.12+.65*Math.pow(Math.max(0,Math.sin(t*2.9)),2),bass=.18+.65*Math.pow(Math.sin(t*1.4),2),mid=.12+.55*Math.pow(Math.sin(t*2.1+.8),2),treble=.08+.45*Math.pow(Math.sin(t*3.4),2);
      const scale=v=>clampAudio(v*this.gain/2);
      return {level:scale(level),bass:scale(bass),mid:scale(mid),treble:scale(treble),bands:Array.from({length:24},(_,i)=>scale(level*(.35+.55*Math.sin(i*.45+t*3)**2)*(1-i/34)))};
    }
    if(this.mode!=='mic'||!this.analyser)return zeroAudio();
    if(!this.stream?.getAudioTracks().some(t=>t.readyState==='live')){this.stop();return zeroAudio();}
    this.analyser.getFloatTimeDomainData(this.wave);this.analyser.getByteFrequencyData(this.spectrum);
    return audioMetrics(this.wave,this.spectrum,this.context.sampleRate,this.analyser.fftSize,this.gain);
  }
  stop(){
    this.generation++;this.stream?.getTracks().forEach(t=>t.stop());this.source?.disconnect();
    if(this.context&&this.context.state!=='closed')this.context.close().catch(()=>{});
    this.stream=null;this.context=null;this.source=null;this.analyser=null;this.mode='off';
  }
}
