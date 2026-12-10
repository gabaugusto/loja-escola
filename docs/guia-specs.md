# Specs — da ideia ao comportamento verificável

Spec é abreviação de specification. Define o que precisa acontecer, limites e como verificar. “Deixe o Echo comprar coisas” é vago. Um produto, 1–10 unidades, pagamento fictício, revisão e confirmação são critérios claros.

**Dado** que escolhi Fone Nuvem e duas unidades,

**quando** informo Pix,

**então** o Echo apresenta R$ 299,80 e pede confirmação, sem concluir antes da autorização.

Veja a [spec Commerce](../.specs/004-echo-commerce.md). As specs descrevem os exemplos, não uma lista para implementar tudo novamente.

Docs explicam contexto; AGENTS orienta colaboração; skills ensinam procedimentos; specs descrevem resultados; testes verificam resultados.

## Experimente

Escreva objetivo, limite e um critério Dado/Quando/Então para uma pequena mudança permitida. Peça revisão ao agente antes de editar e depois teste você mesmo.
