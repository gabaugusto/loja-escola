// Controlador: une os eventos da interface, a lógica e o motor gráfico.
const $=id=>document.getElementById(id);
const sphere=new EchoSphere($('sphere'));
let state='idle',theme='sphere',timer=null,watchdog=null,run=0;
const defaultNotice='O microfone é ativado apenas por você. Também é possível digitar.';
const notice=text=>{$('notice').textContent=text;};
function setState(next){
  state=next;document.body.dataset.state=next;sphere.setState(next);
  $('state-name').textContent=ECHO_STATES[next].label;$('state-description').textContent=ECHO_STATES[next].description;
  const busy=next==='thinking'||next==='speaking',listening=next==='listening';
  $('mic').disabled=!EchoSpeech.recognitionSupported||busy;
  $('mic-label').textContent=listening?'Cancelar escuta':'Iniciar conversa';
  $('command').disabled=busy||listening;$('send').disabled=busy||listening;
  document.querySelectorAll('[data-command]').forEach(button=>button.disabled=busy||listening);
}
function setTheme(next){if(!next||!ECHO_THEMES[next])return;theme=next;sphere.setTheme(next);$('theme-name').textContent='GEOMETRIA / '+ECHO_THEMES[next].label;}
function cancel(){run++;clearTimeout(timer);clearTimeout(watchdog);EchoSpeech.stopListening();EchoSpeech.stopSpeaking();}
function reset(){cancel();setTheme('sphere');setState('idle');$('heard').textContent='Nenhum comando recebido.';$('answer').textContent='Olá. Estou esperando sua instrução.';$('command').value='';notice(EchoSpeech.recognitionSupported?defaultNotice:'Reconhecimento de voz indisponível. Use os comandos por texto.');}
function finish(id){if(id!==run)return;clearTimeout(watchdog);setState('idle');}
function processCommand(text){
  text=text.trim();if(!text)return;
  cancel();const id=run;$('heard').textContent=text;notice(defaultNotice);setState('thinking');
  // Pequena pausa didática para tornar o estado de processamento visível.
  timer=setTimeout(()=>{
    if(id!==run)return;
    const result=interpretCommand(text);setTheme(result.theme);$('answer').textContent=result.reply;setState('speaking');
    if($('voice').checked&&EchoSpeech.synthesisSupported){
      // Proteção caso o navegador não envie o evento de fim da fala.
      watchdog=setTimeout(()=>{if(id===run){EchoSpeech.stopSpeaking();notice('A síntese de voz excedeu o tempo limite. A resposta está disponível por texto.');finish(id);}},25000);
      EchoSpeech.speak(result.reply,{onEnd:()=>finish(id),onError:()=>{if(id===run){notice('Não foi possível reproduzir a voz. Leia a resposta acima.');finish(id);}}});
    }else{
      if($('voice').checked)notice('Síntese de voz indisponível. A resposta está disponível por texto.');
      timer=setTimeout(()=>finish(id),1800);
    }
  },750);
}
const errors={'not-allowed':'Permissão do microfone negada. Use texto ou libere a permissão no navegador.','service-not-allowed':'O serviço de voz não está disponível. Use texto.','no-speech':'Não detectei fala. Tente novamente.','audio-capture':'Não encontrei um microfone disponível. Use texto.','network':'O serviço de reconhecimento está sem conexão. Use texto.',unsupported:'Este navegador não oferece reconhecimento de voz. Use texto.'};
function startListening(){
  if(state==='listening'){cancel();setState('idle');notice('Escuta cancelada.');return;}
  cancel();const id=run;setState('listening');notice('Aguardando o microfone. Fale quando estiver pronto.');
  watchdog=setTimeout(()=>{if(id===run&&state==='listening'){cancel();setState('error');notice('Tempo de escuta encerrado. Tente novamente ou digite um comando.');}},20000);
  EchoSpeech.listen({
    onStart:()=>{if(id===run)notice('Microfone ativo. Experimente dizer: mostre Saturno.');},
    onPartial:text=>{if(id===run)$('heard').textContent=text;},
    onResult:text=>{if(id===run)processCommand(text);},
    onError:error=>{if(id===run){clearTimeout(watchdog);setState('error');notice(errors[error]||'Não consegui reconhecer sua voz. Tente novamente ou digite.');}},
    onEnd:()=>{if(id===run){clearTimeout(watchdog);setState('idle');notice('Não recebi um comando. Tente novamente ou digite.');}}
  });
}
$('mic').addEventListener('click',startListening);
$('text-form').addEventListener('submit',event=>{event.preventDefault();const text=$('command').value;$('command').value='';processCommand(text);});
document.querySelectorAll('[data-command]').forEach(button=>button.addEventListener('click',()=>processCommand(button.dataset.command)));
$('reset').addEventListener('click',reset);
$('voice').addEventListener('change',()=>{if(!$('voice').checked&&state==='speaking'){EchoSpeech.stopSpeaking();clearTimeout(timer);finish(run);}});
reset();
