# Almoxarifado HTML — DEMO 1.1.28

## Como abrir

1. Extraia o ZIP.
2. Abra `index.html` no navegador.
3. Mantenha os arquivos na mesma pasta; `Roteiro.html` contém a sequência de conferência.

## Integrado nesta cópia

- Prévia HTML local com navegação de Início, Balança, Guias de Entrada, Movimentações, Inventário e Requisições.
- No detalhe da Guia, a exibição de Peso NF, Peso Balança, MIGO, MIRO e Emitida em foi retirada; os dados e conferências continuam preservados nas regras e na Balança.
- `GUIA-DEMO-003` demonstra dois materiais para `Solicitante Ipê DEMO` e um material para `Solicitante Cedro DEMO`.
- O detalhe permite filtrar por solicitante, marcar itens individualmente e confirmar somente os selecionados. O painel de assinatura fica limitado à seleção atual; itens não selecionados permanecem intactos.
- A foto de cada item fica em miniatura proporcional, ao lado da linha, sem empurrar os comandos para baixo; o layout também se adapta a telas estreitas.
- A Guia exige assinatura desenhada e RE/matrícula válido (4 a 10 dígitos) do Almoxarife; exige também o Solicitante, exceto quando o destino do item é o próprio Almoxarifado. `Finalizar entrega e registrar saída` só habilita após os papéis aplicáveis, registra a saída por `itemId` e mantém linhas não selecionadas pendentes. O estado informa exatamente o que falta; repetir o clique não cria uma segunda saída.
- Dados e identificadores fictícios para entradas, reservas, entregas, cancelamentos e saldos.
- Fluxos documentados de conferência de peso, guia, assinaturas, requisição multiitem, entrega parcial e cancelamento.
- Imagens demonstrativas de materiais e roteiro de QA incluídos no pacote.

## Testes e evidências disponíveis

- `Roteiro.html` registra os cenários e os resultados esperados para a conferência.
- Nesta revisão, corrigi a falha da Guia que não coletava RE nem distinguia o destino do próprio Almoxarifado. Foram conferidos os scripts, os casos de RE/desenho ausentes, os dois papéis e a idempotência. O reteste visual no Edge deve conferir `GUIA-DEMO-001` e uma guia nova criada pela Balança; o perfil Edge exigiu consentimento nesta execução.

## Pendências

- Revisão funcional no navegador e conferência visual por Rodrigo.
- Validação final dos fluxos no ambiente autorizado antes de qualquer publicação.

Não há credenciais, configurações privadas, produção, planilhas ou registros reais nesta cópia.
- Histórico de Guias e Histórico de Requisições são acessos separados, somente de consulta, com filtros por número e período; exibem situação, itens, solicitantes, assinaturas e movimentações vinculadas sem gerar nova baixa.
- Guias parciais ou sem assinaturas/finalização ficam fora do histórico de concluídas. Requisições com entrega parcial ou pendência ficam em aberto; somente encerradas aparecem no histórico.
- A Balança agora começa pelo número do pedido: abre os dados fictícios, permite selecionar os itens individualmente e só cria a Guia ao clicar em `Gerar Guia`. A Guia e as entradas ficam vinculadas ao pedido e incluem somente os itens selecionados.
- Na Guia de Entrada, o filtro por solicitante seleciona automaticamente todos os materiais daquele solicitante. A assinatura é registrada uma vez no nível da Guia e vale para os itens selecionados; `Finalizar entrega e registrar saída` registra as saídas e, quando todos os itens são entregues, envia a Guia ao Histórico de Guias.
- A leitura visual diferencia os estados por item: faixa e selo verde indicam `Entregue`; faixa e selo vermelho indicam `Pendente`. A legenda aparece no detalhe da Guia para facilitar o teste com vários solicitantes.
- O endereço de estoque e a conferência por QR aparecem somente quando o solicitante é `Almoxarifado`. O QR Code permanece no endereço físico; Requisição e Guia exibem o campo para leitura e confronto com o endereço cadastrado.
- A Guia de teste `GUIA-DEMO-004-ALMOX` demonstra uma Guia com solicitantes de setores diferentes: Almoxarifado e Manutenção DEMO. A regra é aplicada por linha, não à Guia inteira.
- Para linhas do Almoxarifado, a seleção é unitária e a assinatura é gravada por material. O próximo material só deve ser selecionado depois da assinatura da linha atual.
- Cada material DEMO do Almoxarifado possui endereço fictício e token de QR (`QR-ALM-10001`, `QR-ALM-10002` ou `QR-ALM-10003`). Guia e Requisição exibem o token e aceitam a leitura simulada; código correto confirma o endereço e código divergente mostra erro. Materiais de outros setores exibem “Não se aplica”.
- A conferência no endereço físico usa a leitura do QR Code: informe o valor lido no campo de endereço e clique em `Conferir`. O sistema compara com o cadastro e mostra `✓ Endereço físico confirmado` em verde ou `✕ Endereço divergente do cadastro` em vermelho.

