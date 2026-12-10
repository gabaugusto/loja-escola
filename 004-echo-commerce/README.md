# 004 | Echo Commerce — Purpose
**A inteligência interage com uma aplicação.** Tool Calling, regras de negócio e confirmação humana.

Este é o grande finale: a loja da fase Zero e a entidade das três fases Echo se encontram. Uma conversa reúne as informações, exibe o resumo e conclui um pedido fictício na mesma tela.

Comece pelo [guia técnico e de execução](ECHO.md). Abra index.html com Live Server ou execute `python -m http.server 8000` nesta pasta. Não precisa de LLM. Use voz em navegador compatível ou texto.

Experimente “Quero dois fones e vou pagar no Pix”. Confira o total, confirme e observe a esfera. Depois experimente uma informação faltante, uma correção e cancelamento. Não informe dados pessoais nem financeiros reais.

HTML e CSS continuam compondo a interface. JavaScript controla a jornada; catalog.js contém dados, journey.js coleta campos e valida regras, experience-orb.js desenha, voice.js organiza a conversa. Ollama é opcional e somente complementa a extração de campos. Não controla aparência nem autoriza compras.

[Spec](../.specs/004-echo-commerce.md) · [Desafio final: Beyond the Interface](../BEYOND-THE-INTERFACE.md) · [Voltar ao início](../README.md).
