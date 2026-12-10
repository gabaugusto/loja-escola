# PROJECT ECHO / 02 — Reactive

Entidade visual interativa para uma aula de quatro horas. Evolução independente do Echo Basic: HTML, CSS, JavaScript e Canvas com projeção 3D, sem dependências de terceiros, sem backend e sem LLM. A visualização reage a áudio real capturado pelo microfone e mantém o motor de regras da versão 1.

## Executar

Abra a pasta no VS Code com Live Server ou execute `python -m http.server 8000` nela e acesse `http://localhost:8000`. Recomenda-se Chrome/Edge atualizado e permissão para o microfone. Para uso hospedado, HTTPS. A demonstração independente HTML é conveniente para testar via texto e simulação; sirva por localhost para as APIs de voz.

## Modos

- **Iniciar conversa:** reconhecimento em português brasileiro e tentativa simultânea de análise de áudio. Diga “Mostre Saturno”, “Mostre o oceano”, “Mostre fogo”, “Volte ao normal”, “Que horas são?” ou “Quem é você?”. O reconhecimento depende do navegador e pode utilizar serviço remoto. Se apenas a análise falhar, o reconhecimento pode continuar.
- **Testar microfone:** análise de sinal local sem reconhecimento de palavras. Experimente vogais, silêncio, palmas e diferentes alturas. Encerre o teste antes de voltar à conversa.
- **Simular sinal:** demonstração de dados sintéticos sem capturar áudio; o painel identifica a origem como SIMULADO.
- **Texto:** alternativa para enviar comandos sem microfone. Respostas faladas podem ser desativadas.

O app não armazena áudio e não conecta o microfone aos alto-falantes. A captura é encerrada ao cancelar, receber um comando, ocorrer erro, reiniciar ou sair. O serviço de reconhecimento do navegador pode processar voz remotamente; não use dados pessoais na aula.

## Arquitetura

| Arquivo | Responsabilidade |
|---|---|
| `index.html`, `style.css` | Interface e laboratório |
| `js/states.js` | Perfis visuais e temas |
| `js/sphere.js` | Motor gráfico, projeção e animação |
| `js/audio.js` | Captura, FFT, RMS, bandas e modo sintético |
| `js/speech.js` | Reconhecimento e síntese de fala |
| `js/intelligence.js` | Interpretação por regras |
| `js/main.js` | Estados, eventos e coordenação |
| `tests/` | Regras e cálculos de áudio |

### Como o som vira movimento

`getUserMedia → AudioContext → AnalyserNode → audioMetrics → setAudio → Canvas`

A amplitude RMS é convertida em intensidade visual de 0 a 1; os valores de frequência são médias relativas dos bins da FFT (60–250 Hz, 250–2000 Hz, 2000–8000 Hz). A sensibilidade multiplica os valores; não são decibéis calibrados nem porcentagem de energia sonora. A esfera recebe os dados suavizados: volume aumenta o raio, graves produzem ondas amplas, médios alteram a rotação e textura, agudos acrescentam brilho e vibrações. Ruído baixo reduz o efeito das bandas. Não é um detector de emoções ou um classificador de voz.

Durante a resposta falada, o microfone fica desligado. A animação usa pulsos estéticos e eventos de início/fronteira da síntese quando disponíveis; não analisa o áudio sintetizado. Suporte a eventos de fronteira varia. A geometria temática permanece após a fala até novo comando.

## Roteiro de aula (240 minutos)

| Min | Atividade |
|---:|---|
| 20 | Revisitar Echo Basic e a máquina de estados |
| 35 | Captura, permissões e teste de áudio |
| 35 | Observar RMS, FFT, bandas e sensibilidade |
| 30 | Modificar o mapeamento de dados no motor visual |
| 30 | Intervalo |
| 35 | Integrar comandos, temas e fala |
| 35 | Criar comportamento visual autoral |
| 20 | Demonstração, testes e discussão |

### Desafios

1. Faça os graves reduzirem o raio, em vez de expandi-lo. Compare o efeito.
2. Crie um tema visual e uma regra de ativação em `intelligence.js` e `states.js`, além da geometria em `sphere.js`.
3. Proponha uma política de silêncio para o laboratório. Explique por que amplitude não basta para reconhecer fala.
4. Explore ruído ambiente e sensibilidade sem confundir medida relativa com decibéis.
5. Teste cancelamento, permissão negada e ausência de microfone. O texto deve continuar disponível.

Critérios: ciclo funcional de estados, mapeamento coerente de pelo menos duas variáveis de áudio, comportamento criativo, tratamento de ausência de microfone e explicação da separação de responsabilidades.

## Testes

Com Node.js (apenas para testes): `node tests/rules.test.cjs` e `node tests/audio.test.cjs`. Verifique também manualmente o microfone e a síntese de voz no computador da aula.

## Referências

- https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API
- https://developer.mozilla.org/en-US/docs/Web/API/AnalyserNode/getFloatTimeDomainData
- https://developer.mozilla.org/en-US/docs/Web/API/AnalyserNode/getByteFrequencyData
- https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API

## Evolução

Echo Intelligence (LLM com JSON estruturado) será a próxima versão. Para a loja-escola, o motor de regras deve retornar intenções de negócio (buscar, filtrar, comparar, abrir carrinho), mantendo a execução de operações separada da interface visual e da futura IA.
