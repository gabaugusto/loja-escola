// Adaptador da Web Speech API. A interface não precisa conhecer seus detalhes.
const EchoSpeech = {
  recognitionSupported: Boolean(window.SpeechRecognition || window.webkitSpeechRecognition),
  synthesisSupported: 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window,
  recognition:null,
  utterance:null,
  listen({onStart,onPartial,onResult,onError,onEnd}){
    const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!Recognition){onError('unsupported');return false;}
    const recognition=new Recognition();this.recognition=recognition;
    recognition.lang='pt-BR'; recognition.continuous=false;recognition.interimResults=true;recognition.maxAlternatives=1;
    let finalText='', failed=false;
    recognition.onstart=()=>{if(this.recognition===recognition)onStart();};
    recognition.onresult=event=>{
      if(this.recognition!==recognition)return;
      let interim='';
      for(let i=event.resultIndex;i<event.results.length;i++){
        const result=event.results[i];
        if(result.isFinal)finalText+=result[0].transcript+' ';else interim+=result[0].transcript;
      }
      onPartial((finalText+interim).trim());
      // Aguarda onend antes de falar: o assistente não deve ouvir a própria voz.
      if(finalText.trim())recognition.stop();
    };
    recognition.onerror=event=>{if(this.recognition===recognition){failed=true;onError(event.error);}};
    recognition.onend=()=>{
      if(this.recognition!==recognition)return;
      this.recognition=null;
      if(!failed&&finalText.trim())onResult(finalText.trim());else if(!failed)onEnd();
    };
    try{recognition.start();return true;}catch(error){this.recognition=null;onError(error.name||'unknown');return false;}
  },
  stopListening(){if(this.recognition){const r=this.recognition;this.recognition=null;try{r.abort();}catch{}}},
  speak(text,{onEnd,onError,onBeat=()=>{}}){
    if(!this.synthesisSupported){onError('unsupported');return;}
    const utterance=new SpeechSynthesisUtterance(text);this.utterance=utterance;
    utterance.lang='pt-BR';utterance.rate=.95;utterance.pitch=1;
    const voice=window.speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().replace('_','-')==='pt-br');
    if(voice)utterance.voice=voice;
    utterance.onstart=()=>{if(this.utterance===utterance)onBeat();};
    utterance.onboundary=()=>{if(this.utterance===utterance)onBeat();};
    utterance.onend=()=>{if(this.utterance===utterance){this.utterance=null;onEnd();}};
    utterance.onerror=e=>{if(this.utterance===utterance){this.utterance=null;onError(e.error);}};
    try{window.speechSynthesis.speak(utterance);}catch(e){this.utterance=null;onError(e.name);}
  },
  stopSpeaking(){this.utterance=null;if(this.synthesisSupported)window.speechSynthesis.cancel();}
};
