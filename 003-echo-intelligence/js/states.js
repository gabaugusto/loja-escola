// Perfis visuais: experimente mudar os valores e observe o resultado.
// speed = velocidade de rotação; pulse = amplitude da pulsação.
const ECHO_STATES = {
  idle:      { label:'EM ESPERA',    description:'Aguardando seu próximo comando.', color:[96,216,248], speed:0.17, pulse:0.018, frequency:1.1 },
  listening: { label:'OUVINDO',      description:'Sinal de entrada em análise.', color:[85,230,190], speed:0.32, pulse:0.018, frequency:4 },
  thinking:  { label:'PROCESSANDO',  description:'Interpretando seu comando.', color:[255,196,119], speed:0.85, pulse:0.06, frequency:5 },
  speaking:  { label:'RESPONDENDO',  description:'Transmitindo a resposta.', color:[197,166,255], speed:0.30, pulse:0.07, frequency:3.5 },
  error:     { label:'ATENÇÃO',      description:'Algo impediu a interação por voz.', color:[255,153,153], speed:0.10, pulse:0.018, frequency:1 }
};
const ECHO_THEMES = {
  sphere: {label:'ESFERA', color:null},
  saturn: {label:'SATURNO', color:[252,194,117]},
  ocean:  {label:'OCEANO', color:[45,170,255]},
  fire:   {label:'FOGO', color:[255,100,58]},
  galaxy:{label:'GALÁXIA',color:[167,139,250]},
  crystal:{label:'CRISTAL',color:[213,231,255]},
  helix:{label:'DUPLA HÉLICE',color:[101,243,177]}
};
