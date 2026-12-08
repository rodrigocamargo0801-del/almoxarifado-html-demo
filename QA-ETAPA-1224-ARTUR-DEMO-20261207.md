# Etapa 1224 (REQ-MB21-DEMO-1224) — Estado de interface, assinaturas preservadas, histórico antes/depois e troca segura de material (DEMO)

## Identificação da entrega

- **Etapa:** 1224 (`REQ-MB21-DEMO-1224`)
- **Responsável técnico:** Artur (Especialista em Estado de Interface e Assinaturas)
- **Ambiente autorizado:** Cópia local isolada HTML DEMO com dados fictícios (`C:\Users\rocam\OpenBot\Shared\Almoxarifado-HTML-Etapa1224-DEMO-20261207`)
- **Base de derivação:** `C:\Users\rocam\OpenBot\Shared\Almoxarifado-HTML-Backup-20261205` (preservada intacta)
- **Versão candidata:** `1.1.68-etapa1224`
- **Status de integração:** Entrega isolada de Artur; **precisa ser integrada pela Marina** com a entrega do Diego e com a DEMO ativa dela antes do QA unificado final (também executável de forma independente na cópia candidata abaixo).
- **Limites preservados:** Nenhum arquivo de produção, app principal, Power Apps/Canvas, SAP real, fontes reais ou backup original foi alterado; nenhuma publicação foi feita. Regras de negócio definitivas e publicação permanecem sob decisão de Rodrigo.

## Arquivos alterados e hashes SHA-256

| Arquivo | SHA-256 |
|---|---|
| `requisicoes.js` | `6E8F647678D1F8998B33EC3C3A8AAF7E11856318284474035F0800C90F0E0BF1` |
| `app.js` | `82FF9C53FEB2FEA52FDCB88C6AB6E744E61E31528906E039AFFC176E99F9A2A2` |
| `assinaturas-guia.js` | `A2533B9A86454B7F9103A3271045D41AB8327B38E87E41DEE9CAF4C6DCE8B00B` |
| `index.html` | `4E92948F529553B887BF3574C346F50B028F0C59878B0752F0D22F763A65DB48` |
| `styles.css` | `8399B6ECF9D9DA8CFE28D9C1009056C11AB2BC9F882925D503E174F7B75E1C74` |

## Alterações implementadas

1. **Preservação de assinaturas sem reassinatura (`requisicoes.js`, `app.js`, `assinaturas-guia.js`):**
   - `obterAssinaturaPapel(req, papel)` e `reqAssinada(req)` mantêm válidas e preservadas as assinaturas já colhidas de **aprovador** (`aprovador`), **entregador/Almoxarifado** (`almoxarife`) e **recebedor/Solicitante** (`recebedor`) após edição de material e/ou quantidade, sem exigir reassinatura e mantendo o fluxo de entrega liberado.
   - Corrigida falha pré-existente em `assinaturas-guia.js` (`window.abrirAssinaturaRequisicao`) onde `resetarEstadoAssinaturaGuia` limpava `assinaturaEmEdicao` após atribuí-lo, além de proteção contra corrida assíncrona no evento `dialogAssinatura.onclose`.
   - Impedida duplicação/reassinatura de papel já assinado em `assinaturas-guia.js` e `requisicoes.js`.
2. **Histórico antes/depois sem representar assinatura como feita sobre os dados novos (`requisicoes.js`, `app.js`):**
   - Cada edição incrementa `req.revisao` e grava em `req.historico` um evento estruturado `acao: "edicao_itens"` contendo `revisaoAnterior`, `revisao`, `antes`, `depois`, `alteracoes` e `assinaturasPreservadas`.
   - Os registros em `req.assinaturas` permanecem imutáveis com a `revisao` e o snapshot `itens` originais da época da assinatura.
   - Interface (cards em aberto, detalhe unificado e histórico) sinaliza explicitamente quando uma assinatura foi preservada de revisão anterior e declara os itens originalmente assinados, nunca exibindo a assinatura como feita sobre os dados editados.
   - Corrigidos três riscos de persistência em `app.js` ao recarregar a página:
     - `garantirRequisicoesAbertasPendentes` agora executa apenas uma vez (`__abertasPendentesAplicado`), deixando de apagar assinaturas de requisições abertas no reload.
     - `garantirMassaCinquenta` só redefine `atual.version = "LOCAL-1.1.62"` quando realmente insere massa faltante (`if (mudou)`), e `garantirMassaDiversificada` recebe guarda `__massaDiversificadaAplicada`, evitando sobrescrita dos materiais de requisições novas/editadas no reload.
     - `alinharRegistrosAoCatalogo` nunca substitui `assinatura.itens[].material`, `entrega.itens[].material` ou `movimentacoes[].material` quando já são códigos válidos do catálogo.
3. **Validação de disponibilidade do material substituto antes de liberar a reserva anterior (`requisicoes.js`):**
   - Itens editáveis sem entrega registrada exibem seletor de material (`[data-material-corrigido]`) além da quantidade (`[data-qtd-corrigida]`), tanto na lista de abertas quanto no detalhe unificado.
   - `aplicarReservasEdicao` opera em 4 fases estritas: (1) valida estoque disponível de todos os substitutos e acréscimos **antes** de liberar qualquer reserva anterior; (2) valida integridade das liberações; (3) aplica as novas reservas primeiro; (4) libera as reservas anteriores por último. Se o substituto não tiver saldo disponível, aborta sem liberar a reserva anterior.
   - Itens com entrega parcial (`qtdEntregue > 0`) bloqueiam troca de material (UI desabilitada + validação JS), permitindo apenas ajuste de quantidade `>= qtdEntregue + qtdCancelada`.
4. **Prevenção de segundo salvamento / dupla reserva (`requisicoes.js`):**
   - Cadastro (`formRequisicao`): guarda em voo (`salvamentoReqEmAndamento`), desabilitação imediata do botão e chave de idempotência por rascunho (`chaveRascunhoReq`) validada dentro de `alterarEstadoDemo`, impedindo criação duplicada e reserva em dobro.
   - Edição (`salvarAlteracoesItensRequisicao`): guarda por requisição (`edicoesReqEmAndamento`), desabilitação do botão, concorrência otimista por `versao` e detecção de no-op.
   - Entrega física (`formEntrega`): guarda em voo (`entregaReqEmAndamento`) além de `versao` e desabilitação do botão.

## Passos reproduzíveis de verificação

1. Verificar sintaxe JS:
   - `node --check requisicoes.js`
   - `node --check app.js`
   - `node --check assinaturas-guia.js`
2. Servir localmente a pasta `C:\Users\rocam\OpenBot\Shared\Almoxarifado-HTML-Etapa1224-DEMO-20261207` (ex.: servidor estático local em `127.0.0.1:18765`) e abrir `index.html?aba=requisicoes` com `localStorage` limpo.
3. **Duplo salvamento (TC-02):** preencher uma nova requisição (`10002`, qtd `4`, `CC-OFICINA`, Solicitante Ipê, RE `2001`, Oficina) e disparar 2 envios consecutivos -> conferir 1 única `REQ-051` criada e `10002.reservado` passando de `4` para `8`.
4. **Três assinaturas (TC-03):** assinar `REQ-051` no modal digital na ordem Aprovador (`Fernanda Souza`, RE `3101`), Almoxarifado (`João Alves`, RE `1001`) e Solicitante (`Solicitante Ipê`, RE `2001`) -> conferir 3 assinaturas em `revisao: 1`, snapshot `10002 × 4`, status `Assinada (Aguardando Entrega)` e modal limpo.
5. **Edição de quantidade (TC-04):** alterar `REQ-051` para `6` e salvar -> conferir `revisao: 2`, `10002.reservado: 10`, 3 assinaturas preservadas em `revisao: 1` (`10002 × 4`) sem botão de reassinar e histórico com `Antes: 10002 × 4` / `Depois: 10002 × 6`.
6. **Troca sem disponibilidade (TC-05):** tentar trocar `REQ-051` para `10009` com qtd `20` (apenas `16` livres) -> conferir erro `"10009: 16 un livres (necessário 20). A reserva anterior foi preservada."`, `10002.reservado` intacto em `10` e `10009.reservado` intacto em `2`.
7. **Troca válida + duplo clique (TC-06):** trocar `REQ-051` para `10004` com qtd `5` e acionar duplo clique em `Salvar alterações dos itens` -> conferir `revisao: 3`, `10004.reservado` de `12` para `17`, `10002.reservado` de `10` para `4`, 3 assinaturas ainda em `revisao: 1` (`10002 × 4`) e histórico antes/depois registrado.
8. **Recarregamento real + Detalhe unificado (TC-07):** recarregar a página, abrir `REQ-051` em `Em aberto` e clicar em `Abrir detalhe` -> conferir persistência de `10004 × 5`, 3 assinaturas preservadas com imagens e aviso de `rev. 1` (`10002 × 4`), sem botão de reassinar.
9. **Entrega sem reassinar + Histórico (TC-08):** registrar entrega de `5` un de `10004` -> conferir status `Entregue`, `10004.saldo` de `80` para `75`, `10004.reservado` de `17` para `12`, e presença no Histórico com antes/depois e assinaturas da rev. 1.
10. **Regressões (TC-09 a TC-11):** entrega parcial trava troca de material mas permite reduzir quantidade preservando assinaturas; troca de aba limpa estado transitório do modal; edição com assinatura parcial (apenas Aprovador) preserva Aprovador na rev. 1 e libera Almoxarifado como próximo papel.

## Resultados observados

- `node --check app.js`, `assinaturas-guia.js`, `requisicoes.js`: **PASS** (exit code `0` em todos).
- Servidor HTTP local temporário respondeu **HTTP 200** sem erros de console (`diagnostics: []`) e foi encerrado ao término dos testes (porta `18765` confirmada fechada).
- **11/11 cenários automatizados no navegador real (`TC-01` a `TC-11`): PASS.**

## Pendências

- Revisão e integração pela **Marina** com a entrega do Diego e com a DEMO ativa.
- QA independente pela **Marielle** sobre a cópia integrada (ou isolada, conforme definição da Marina).
- Decisão de **Rodrigo** para qualquer regra de negócio definitiva ou futura publicação (fora do escopo desta etapa).
