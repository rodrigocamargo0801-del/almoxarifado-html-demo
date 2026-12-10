"use strict";

const papeisRequisicao = [
  ["aprovador", "Aprovador do departamento"],
  ["almoxarife", "Almoxarifado"],
  ["recebedor", "Solicitante"]
];
window.papeisRequisicao = papeisRequisicao;
const operadorReq = document.getElementById("operadorReq");
const formReq = document.getElementById("formRequisicao");
const linhasReq = document.getElementById("linhasReq");
const listaReq = document.getElementById("listaRequisicoes");
const dialogEntrega = document.getElementById("dialogEntrega");
const formEntrega = document.getElementById("formEntrega");
const erroEntrega = document.getElementById("entregaErro");
const painelReservaMB21 = document.getElementById("resumoReservaMB21");
let vistaReq = "cadastro";
let entregaAberta = null;

function termoBuscaGeralReq() {
  return String(document.getElementById("buscaGeralReq")?.value || "").trim().toLocaleLowerCase("pt-BR");
}

function requisicaoCorrespondenteBusca(req, termo = termoBuscaGeralReq()) {
  if (!termo) return true;
  const materiais = req.itens.flatMap((item) => {
    const material = state.materiais.find((registro) => registro.codigo === item.material);
    return [item.material, material?.nome, item.centroCusto];
  });
  const movimentos = state.movimentacoes
    .filter((movimento) => movimento.origem === req.id)
    .flatMap((movimento) => [movimento.material, movimento.obs]);
  return [req.id, req.solicitante, req.re, req.setor, req.obs, ...materiais, ...movimentos]
    .filter(Boolean)
    .some((valor) => String(valor).toLocaleLowerCase("pt-BR").includes(termo));
}

function podeOperarRequisicao(operador = operadorReq.value) {
  return ["Operador A", "Operador B"].includes(String(operador || "").trim());
}

function requisicaoComItens(registro) {
  if (Array.isArray(registro.itens)) return registro;
  return {
    ...registro,
    versao: 0,
    revisao: 1,
    itens: [{
      id: "linha-1", material: registro.material, centroCusto: registro.centroCusto || "",
      qtdSolicitada: registro.qtdSolicitada, qtdEntregue: registro.qtdEntregue,
      qtdCancelada: registro.qtdCancelada
    }],
    assinaturas: [], entregas: [], historico: []
  };
}

function pendenteItem(item) {
  return item.qtdSolicitada - item.qtdEntregue - item.qtdCancelada;
}

function descreverSolicitanteReq(req) {
  return "Solicitante: " + (req.solicitante || "Não informado") + " · RE: " + (req.re || "Não informado") + " · Setor: " + (req.setor || "Não informado");
}

function reqEmAberto(req) {
  return req.itens.some((item) => pendenteItem(item) > 0);
}

function assinaturaNaRevisao(req, papel) {
  return Boolean((req.assinaturas || []).find((assinatura) => assinatura.papel === papel));
}

function obterAssinaturaPapel(req, papel) {
  return (req.assinaturas || []).find((assinatura) => assinatura.papel === papel) || null;
}

function assinaturaPreservadaAposEdicao(req, assinatura) {
  return Boolean(assinatura) && Number(assinatura.revisao) !== Number(req.revisao);
}

function reqTemAssinaturaPreservada(req) {
  return (req.assinaturas || []).some((assinatura) => assinaturaPreservadaAposEdicao(req, assinatura));
}

function nomeMaterialReq(codigo, atual = state) {
  return (atual.materiais || []).find((material) => material.codigo === codigo)?.nome || "";
}

function descreverItensSnapshot(itens, atual = state) {
  return (itens || []).map((item) => {
    const qtd = item.qtdSolicitada ?? item.quantidade;
    const nome = item.nome || nomeMaterialReq(item.material, atual);
    return `${item.material}${nome ? " (" + nome.trim() + ")" : ""} × ${qtd}`;
  }).join("; ");
}

function reqAssinada(req) {
  return papeisRequisicao.every(([papel]) => assinaturaNaRevisao(req, papel));
}

function proximoPapel(req) {
  return papeisRequisicao.find(([id]) => !obterAssinaturaPapel(req, id))?.[0];
}

function estadoRequisicao(req) {
  if (req.excluida) return "Excluída antes da entrega";
  const houveEntrega = req.itens.some((item) => item.qtdEntregue > 0);
  if (!reqEmAberto(req)) {
    if (req.itens.some((item) => item.qtdCancelada > 0)) return houveEntrega ? "Parcialmente Cancelada" : "Cancelada";
    return "Entregue";
  }
  if (!reqAssinada(req)) return "Aguardando assinaturas";
  return houveEntrega ? "Entrega Parcial" : "Assinada (Aguardando Entrega)";
}

function registrarEventoReq(req, tipo, operador) {
  req.historico.push({ tipo, operador, data: nowLabel(), revisao: req.revisao });
}

function totaisPorMaterial(itens, quantidade) {
  const totais = new Map();
  for (const item of itens) totais.set(item.material, (totais.get(item.material) ?? 0) + quantidade(item));
  return totais;
}

function ajustarReservas(atual, deltas) {
  const ajustes = [];
  for (const [codigo, delta] of deltas) {
    const mat = atual.materiais.find((material) => material.codigo === codigo);
    const reserva = mat?.reservado + delta;
    if (!mat || !Number.isSafeInteger(reserva) || reserva < 0) {
      return "Não foi possível atualizar a reserva de " + codigo + ".";
    }
    if (reserva > mat.saldo) {
      return codigo + ": " + Math.max(0, mat.saldo - mat.reservado) +
        " un livres. Corrija as quantidades nesta requisição e tente novamente.";
    }
    ajustes.push({ mat, reserva });
  }
  for (const { mat, reserva } of ajustes) mat.reservado = reserva;
}

function renderReservaMB21() {
  if (!painelReservaMB21) return;
  const agregados = new Map();
  for (const linha of linhasReq.children) {
    const codigo = linha.querySelector("[data-material-req]")?.value;
    const quantidade = linha.querySelector("[data-qtd-requisicao]")?.valueAsNumber;
    if (!codigo) continue;
    const item = agregados.get(codigo) || { codigo, quantidade: 0, centros: new Set() };
    item.quantidade += Number.isSafeInteger(quantidade) && quantidade > 0 ? quantidade : 0;
    const centro = linha.querySelector("[data-centro-custo]")?.value.trim();
    if (centro) item.centros.add(centro);
    agregados.set(codigo, item);
  }
  if (!agregados.size) {
    painelReservaMB21.innerHTML = '<p class="muted">Selecione um material para consultar o saldo.</p>';
    return;
  }
  painelReservaMB21.innerHTML = [...agregados.values()].map((item) => {
    const mat = state.materiais.find((material) => material.codigo === item.codigo);
    const disponivel = mat ? Math.max(0, mat.saldo - mat.reservado) : 0;
    const excede = !mat || item.quantidade > disponivel;
    const deposito = mat ? enderecoEstoque(mat.codigo) : "Material não encontrado";
    const unidade = mat?.unidade || "unidade";
    return `<article class="reserva-linha ${excede ? "reserva-excesso" : "reserva-ok"}">` +
      `<strong>${htmlText(item.codigo)}${mat?.nome ? " · " + htmlText(mat.nome) : ""}</strong>` +
      `<span>Centro: ${htmlText([...item.centros].join(", ") || "não informado")}</span>` +
      `<span>Depósito: ${htmlText(deposito)}</span>` +
      `<span>Saldo disponível: <b>${htmlText(disponivel)}</b> ${htmlText(unidade)} · Quantidade: <b>${htmlText(item.quantidade)}</b> ${htmlText(unidade)}</span>` +
      (excede ? `<span class="inline-msg err" role="alert">Excesso: reduza a quantidade ou libere saldo. O cadastro será bloqueado.</span>` +
        `<button type="button" class="btn btn-secondary btn-sm" data-ajustar-reserva="${htmlText(item.codigo)}" data-saldo-disponivel="${htmlText(disponivel)}">Ajustar para o saldo disponível</button>` : "") +
      `</article>`;
  }).join("") + '<p class="muted">A reserva só é gravada ao salvar; a baixa ocorre apenas na entrega.</p>';
}

painelReservaMB21?.addEventListener("click", (event) => {
  const botao = event.target.closest("[data-ajustar-reserva]");
  if (!botao) return;
  const codigo = botao.dataset.ajustarReserva;
  const disponivel = Number(botao.dataset.saldoDisponivel);
  if (!Number.isSafeInteger(disponivel) || !window.confirm(`Ajustar ${codigo} para o saldo disponível (${disponivel})?`)) return;
  let restante = [...linhasReq.children]
    .filter((linha) => linha.querySelector("[data-material-req]")?.value === codigo)
    .reduce((total, linha) => total + (linha.querySelector("[data-qtd-requisicao]")?.valueAsNumber || 0), 0) - disponivel;
  for (const linha of [...linhasReq.children].reverse()) {
    if (restante <= 0 || linha.querySelector("[data-material-req]")?.value !== codigo) continue;
    const input = linha.querySelector("[data-qtd-requisicao]");
    const atual = input.valueAsNumber;
    const reducao = Math.min(restante, Math.max(0, atual - 1));
    input.value = String(atual - reducao);
    restante -= reducao;
  }
  renderReservaMB21();
  if (restante > 0) showAlert("Não foi possível ajustar todas as linhas sem zerar uma quantidade.", "err");
});

window.addEventListener("almox:state-changed", renderReservaMB21);

function mostrarVistaReq(vista) {
  vistaReq = vista;
  formReq.hidden = vista !== "cadastro";
  painelReservaMB21?.closest(".reserva-mb21")?.toggleAttribute("hidden", vista !== "cadastro");
  listaReq.hidden = !["abertas", "entregar"].includes(vista);
  const historicoCard = document.getElementById("historicoRequisicoesCard");
  if (historicoCard) historicoCard.hidden = vista !== "historico";
  for (const botao of document.querySelectorAll("[data-vista-req]")) {
    botao.setAttribute("aria-pressed", String(botao.dataset.vistaReq === vista));
    botao.setAttribute("aria-selected", String(botao.dataset.vistaReq === vista));
  }
  renderRequisicoes();
  renderReservaMB21();
}

function novaLinhaReq() {
  const linha = document.getElementById("modeloLinhaReq").content.firstElementChild.cloneNode(true);
  linhasReq.append(linha);
  preencherMateriais(linha.querySelector("select"));
  atualizarBuscaMateriaisReq();
  const busca = linha.querySelector("[data-busca-material-req]");
  const select = linha.querySelector("[data-material-req]");
  const quantidade = linha.querySelector("[data-qtd-requisicao]");
  busca.addEventListener("input", () => {
    const termo = busca.value.trim().toLowerCase();
    if (!termo) return;
    const material = state.materiais.find((item) => item.codigo.toLowerCase() === termo) ||
      state.materiais.find((item) => item.nome.toLowerCase().includes(termo)) ||
      state.materiais.find((item) => `${item.codigo} — ${item.nome}`.toLowerCase() === termo);
    if (material) {
      select.value = material.codigo;
      atualizarInfoMaterialReq(linha);
    }
  });
  select.addEventListener("change", () => {
    const material = state.materiais.find((item) => item.codigo === select.value);
    busca.value = material ? material.codigo + " — " + material.nome : "";
    atualizarInfoMaterialReq(linha);
  });
  quantidade.addEventListener("input", () => atualizarInfoMaterialReq(linha));
  select.addEventListener("change", renderReservaMB21);
  linha.querySelector("[data-centro-custo]").addEventListener("input", renderReservaMB21);
  quantidade.addEventListener("input", renderReservaMB21);
  atualizarInfoMaterialReq(linha);
  sincronizarOperadorReq();
  renderReservaMB21();
  return linha;
}

function atualizarBuscaMateriaisReq() {
  const lista = document.getElementById("listaMateriaisReq");
  if (!lista) return;
  lista.innerHTML = state.materiais.map((item) => `<option value="${htmlText(item.codigo)} — ${htmlText(item.nome)}">${htmlText(item.codigo)} · saldo disponível: ${htmlText(item.saldo - item.reservado)}</option>`).join("");
}

function atualizarInfoMaterialReq(linha) {
  const select = linha.querySelector("[data-material-req]");
  const info = linha.querySelector("[data-info-material]");
  const quantidade = linha.querySelector("[data-qtd-requisicao]");
  const material = state.materiais.find((item) => item.codigo === select.value);
  if (!material) {
    info.textContent = "Selecione um material para ver o saldo disponível.";
    quantidade.removeAttribute("max");
    delete quantidade.dataset.saldoDisponivel;
    return;
  }
  const disponivel = Math.max(0, material.saldo - material.reservado);
  // O saldo orienta e é revalidado no submit; não bloquear o campo com
  // max nativo, para que um pedido acima do disponível produza aviso claro
  // e permita ao operador ajustar a quantidade sem redução automática.
  quantidade.removeAttribute("max");
  quantidade.dataset.saldoDisponivel = String(disponivel);
  info.textContent = `${material.codigo} — ${material.nome} · Saldo disponível: ${disponivel} ${material.unidade || "un"}.`;
  info.className = disponivel > 0 ? "inline-msg ok" : "inline-msg err";
}

function sincronizarOperadorReq() {
  const permitido = podeOperarRequisicao();
  for (const controle of formReq.querySelectorAll("input, select, button")) {
    controle.disabled = !permitido || (controle.matches("[data-remover-linha]") && linhasReq.children.length === 1);
  }
  renderRequisicoes();
}

operadorReq.addEventListener("change", sincronizarOperadorReq);
document.getElementById("btnAdicionarItemReq").addEventListener("click", () => {
  if (podeOperarRequisicao()) novaLinhaReq().querySelector("select").focus();
});
linhasReq.addEventListener("click", (event) => {
  const botao = event.target.closest("[data-remover-linha]");
  if (!botao || !podeOperarRequisicao() || linhasReq.children.length <= 1) return;
  botao.closest("fieldset").remove();
  sincronizarOperadorReq();
  document.getElementById("btnAdicionarItemReq").focus();
});

formReq.addEventListener("submit", async (event) => {
  event.preventDefault();
  const botao = formReq.querySelector('button[type="submit"]');
  if (!podeOperarRequisicao() || botao.disabled) return;
  const operador = operadorReq.value;
  const solicitante = document.getElementById("reqSolicitante").value.trim();
  const re = document.getElementById("reqRe").value.trim();
  const setor = document.getElementById("reqSetor").value.trim();
  if (!setor) {
    showAlert("Informe o setor do solicitante.", "err");
    return;
  }
  const obs = document.getElementById("reqObs").value.trim();
  const itens = [...linhasReq.children].map((linha, index) => ({
    id: "linha-" + (index + 1),
    material: linha.querySelector("select").value,
    centroCusto: linha.querySelector("[data-centro-custo]").value.trim(),
    qtdSolicitada: linha.querySelector("[data-qtd-requisicao]").valueAsNumber,
    qtdEntregue: 0, qtdCancelada: 0
  }));
  if (!solicitante || !/^\d{4}$/.test(re) || !itens.length || itens.some((i) => !i.centroCusto || !Number.isSafeInteger(i.qtdSolicitada) || i.qtdSolicitada < 1)) {
    showAlert("Informe solicitante, RE com quatro dígitos, centro de custo e quantidade inteira positiva por item.", "err");
    return;
  }
  const excesso = itens.find((item) => {
    const material = state.materiais.find((registro) => registro.codigo === item.material);
    return !material || item.qtdSolicitada > material.saldo - material.reservado;
  });
  if (excesso) {
    const material = state.materiais.find((registro) => registro.codigo === excesso.material);
    const disponivel = material ? material.saldo - material.reservado : 0;
    showAlert(`${excesso.material}: informe até ${disponivel} unidade(s) disponíveis.`, "err");
    return;
  }
  botao.disabled = true;
  try {
    const resultado = await alterarEstadoDemo((atual) => {
      const erro = ajustarReservas(atual, totaisPorMaterial(itens, (i) => i.qtdSolicitada));
      if (erro) return { erro };
      const id = "REQ-" + String(atual.requisicoes.length + 1).padStart(3, "0");
      const req = {
        id, chave: crypto.randomUUID(), criador: operador, solicitante, re, setor, obs, itens, revisao: 1, versao: 0,
        assinaturas: [], entregas: [], historico: [], criadoEm: nowLabel()
      };
      registrarEventoReq(req, "Cadastro e reserva", operador);
      atual.requisicoes.unshift(req);
      return { id };
    });
    if (resultado.erro) {
      showAlert(resultado.erro, "err");
      return;
    }
    document.getElementById("reqObs").value = "";
    linhasReq.replaceChildren();
    novaLinhaReq();
    mostrarVistaReq("entregar");
    localizarRequisicao(resultado.id)?.focus();
    showAlert("Requisição " + resultado.id + " cadastrada. Quantidades reservadas.", "ok");
  } finally {
    botao.disabled = !podeOperarRequisicao();
  }
});

async function alterarRequisicao(original, aplicar) {
  if (!podeOperarRequisicao()) return { erro: "Este perfil  só pode consultar." };
  const operador = operadorReq.value;
  return alterarEstadoDemo((atual) => {
    const posicao = atual.requisicoes.findIndex((r) => r.id === original.id);
    const registro = atual.requisicoes[posicao];
    if (!registro || registro.chave !== original.chave || (registro.versao ?? 0) !== original.versao) {
      return { erro: "A requisição mudou em outra aba. Confira a versão atual e tente novamente." };
    }
    const req = requisicaoComItens(registro);
    if (!reqEmAberto(req)) return { erro: "Esta requisição já foi encerrada." };
    const resultado = aplicar(req, atual, operador);
    if (resultado.erro) return resultado;
    req.versao += 1;
    atual.requisicoes[posicao] = req;
    return resultado;
  });
}

function aplicarReservasEdicao(atual, antes, depois) {
  const entradas = new Map();
  const saidas = new Map();
  for (let i = 0; i < antes.length; i++) {
    const antigo = antes[i], novo = depois[i];
    const pendenteAntigo = pendenteItem(antigo);
    const pendenteNovo = novo.qtdSolicitada - antigo.qtdEntregue - antigo.qtdCancelada;
    if (novo.material !== antigo.material) {
      if (pendenteNovo > 0) entradas.set(novo.material, (entradas.get(novo.material) || 0) + pendenteNovo);
      if (pendenteAntigo > 0) saidas.set(antigo.material, (saidas.get(antigo.material) || 0) + pendenteAntigo);
    } else {
      const delta = pendenteNovo - pendenteAntigo;
      if (delta > 0) entradas.set(antigo.material, (entradas.get(antigo.material) || 0) + delta);
      if (delta < 0) saidas.set(antigo.material, (saidas.get(antigo.material) || 0) + -delta);
    }
  }
  const validarEntradas = [];
  for (const [codigo, quantidade] of entradas) {
    const mat = atual.materiais.find((item) => item.codigo === codigo);
    if (!mat || mat.reservado + quantidade > mat.saldo) {
      return `${codigo}: ${Math.max(0, (mat?.saldo || 0) - (mat?.reservado || 0))} un livres (necessário ${quantidade}). A reserva anterior foi preservada.`;
    }
    validarEntradas.push({ mat, quantidade });
  }
  const validarSaidas = [];
  for (const [codigo, quantidade] of saidas) {
    const mat = atual.materiais.find((item) => item.codigo === codigo);
    if (!mat || mat.reservado < quantidade) return `Não foi possível liberar a reserva anterior de ${codigo}. Os dados anteriores foram preservados.`;
    validarSaidas.push({ mat, quantidade });
  }
  validarEntradas.forEach(({ mat, quantidade }) => { mat.reservado += quantidade; });
  validarSaidas.forEach(({ mat, quantidade }) => { mat.reservado -= quantidade; });
  return null;
}

function editarItensRequisicao(req, edicoes, atual, operador) {
  if (!Array.isArray(edicoes) || edicoes.length !== req.itens.length) return { erro: "Os itens informados não correspondem à requisição atual." };
  for (let i = 0; i < req.itens.length; i++) {
    const item = req.itens[i], edicao = edicoes[i];
    if (!Number.isSafeInteger(edicao.qtdSolicitada) || edicao.qtdSolicitada < item.qtdEntregue + item.qtdCancelada) return { erro: "Informe quantidades inteiras, sem reduzir nenhum item abaixo do já entregue ou cancelado." };
    if (edicao.material !== item.material && item.qtdEntregue > 0) return { erro: "Não é possível trocar material de item que já possui entrega registrada." };
    if (!atual.materiais.some((material) => material.codigo === edicao.material)) return { erro: `Material substituto ${edicao.material} não encontrado no estoque. A reserva anterior foi preservada.` };
  }
  const mudou = edicoes.some((edicao, i) => edicao.material !== req.itens[i].material || edicao.qtdSolicitada !== req.itens[i].qtdSolicitada);
  if (!mudou) return { erro: "Nenhuma alteração em material ou quantidade. As assinaturas foram preservadas." };
  const erro = aplicarReservasEdicao(atual, req.itens, edicoes);
  if (erro) return { erro };
  const antes = req.itens.map((item) => ({ ...item, nome: nomeMaterialReq(item.material, atual) }));
  const alteracoes = [];
  req.itens.forEach((item, i) => {
    const edicao = edicoes[i];
    if (item.material !== edicao.material || item.qtdSolicitada !== edicao.qtdSolicitada) alteracoes.push({ id: item.id, materialAntes: item.material, nomeAntes: nomeMaterialReq(item.material, atual), qtdAntes: item.qtdSolicitada, materialDepois: edicao.material, nomeDepois: nomeMaterialReq(edicao.material, atual), qtdDepois: edicao.qtdSolicitada });
    item.material = edicao.material;
    item.qtdSolicitada = edicao.qtdSolicitada;
  });
  const depois = req.itens.map((item) => ({ ...item, nome: nomeMaterialReq(item.material, atual) }));
  const revisaoAnterior = req.revisao;
  req.revisao += 1;
  const assinaturasPreservadas = (req.assinaturas || []).map((a) => ({ papel: a.papel, nome: a.nome || a.operador || "", re: a.re || "", revisaoAssinada: a.revisao, data: a.data }));
  req.assinaturasPreservadasSemNovaAprovacao = assinaturasPreservadas.length > 0;
  req.historico.push({ tipo: `Edição de itens (rev. ${revisaoAnterior} → rev. ${req.revisao}) · Antes: ${descreverItensSnapshot(antes, atual)} · Depois: ${descreverItensSnapshot(depois, atual)}` + (assinaturasPreservadas.length ? " · Assinaturas anteriores preservadas sem reassinatura (não representam assinatura sobre os dados editados)" : ""), acao: "edicao_itens", operador, data: nowLabel(), revisaoAnterior, revisao: req.revisao, antes, depois, alteracoes, assinaturasPreservadas });
  return { mensagem: assinaturasPreservadas.length ? `Alterações salvas (rev. ${req.revisao}). Assinaturas anteriores preservadas sem reassinatura; antes e depois registrados no histórico.` : `Alterações salvas (rev. ${req.revisao}). Antes e depois registrados no histórico.` };
}

function corrigirQuantidades(req, quantidades, atual, operador) {
  return editarItensRequisicao(req, req.itens.map((item, index) => ({ material: item.material, qtdSolicitada: quantidades[index] })), atual, operador);
}

function assinarRequisicao(req, papel, operador) {
  if (!papel || proximoPapel(req) !== papel) {
    return { erro: "Siga a ordem de assinatura da revisão atual." };
  }
  req.assinaturas.push({
    papel, operador, revisao: req.revisao, data: nowLabel(),
    itens: req.itens.map((item) => ({
      material: item.material, centroCusto: item.centroCusto, quantidade: item.qtdSolicitada
    }))
  });
  return { mensagem: "Assinatura simulada registrada para as quantidades atuais." };
}

function cancelarPendencias(req, atual, operador) {
  if (!podeOperarRequisicao(operador)) return { erro: "Este perfil  só pode consultar." };
  if (!reqEmAberto(req)) return { erro: "Esta requisição já foi encerrada." };
  const houveEntrega = req.itens.some((item) => item.qtdEntregue > 0);
  const erro = ajustarReservas(atual, totaisPorMaterial(req.itens, (item) => -pendenteItem(item)));
  if (erro) return { erro };
  for (const item of req.itens) item.qtdCancelada += pendenteItem(item);
  req.excluida = !houveEntrega;
  registrarEventoReq(req, houveEntrega ? "Cancelamento do pendente" : "Exclusão por desistência", operador);
  return { mensagem: houveEntrega
    ? "Pendências canceladas. As saídas já registradas foram preservadas."
    : "Requisição retirada da lista de abertas e reserva liberada. O registro permanece no histórico." };
}

function finalizarEntregaReq(req, atual, operador) {
  if (!podeOperarRequisicao(operador)) return { erro: "Este perfil só pode consultar." };
  if (!reqEmAberto(req)) return { erro: "Esta requisição já está finalizada." };
  const houveEntrega = req.itens.some((item) => item.qtdEntregue > 0);
  if (!houveEntrega) return { erro: "Ainda não há entrega registrada. Use Excluir por desistência se não houver retirada." };
  const pendentes = totaisPorMaterial(req.itens, (item) => -pendenteItem(item));
  const erro = ajustarReservas(atual, pendentes);
  if (erro) return { erro };
  for (const item of req.itens) item.qtdCancelada += pendenteItem(item);
  req.finalizadaEm = nowLabel();
  registrarEventoReq(req, "Entrega finalizada; pendências encerradas", operador);
  return { mensagem: "Entrega finalizada. Saídas já registradas foram preservadas e o saldo pendente foi encerrado." };
}

function registrarEntregaReq(req, atual, quantidades, obs, operador) {
  if (!reqAssinada(req)) return { erro: "Registre as três assinaturas válidas para confirmar a entrega." };
  if (quantidades.length !== req.itens.length ||
      quantidades.some((qtd, index) => !Number.isSafeInteger(qtd) || qtd < 0 || qtd > pendenteItem(req.itens[index])) ||
      !quantidades.some((qtd) => qtd > 0)) {
    return { erro: "Informe pelo menos uma quantidade inteira positiva e dentro do pendente de cada item." };
  }
  const itens = req.itens.map((item, index) => ({ ...item, quantidade: quantidades[index] }))
    .filter((item) => item.quantidade > 0);
  const totais = totaisPorMaterial(itens, (item) => item.quantidade);
  const materiais = new Map(atual.materiais.map((material) => [material.codigo, material]));
  for (const [codigo, qtd] of totais) {
    const mat = materiais.get(codigo);
    if (!mat || mat.saldo < qtd || mat.reservado < qtd) return { erro: "Saldo ou reserva insuficiente para " + codigo + "." };
  }
  for (const [codigo, qtd] of totais) {
    const mat = materiais.get(codigo);
    mat.saldo -= qtd;
    mat.reservado -= qtd;
  }
  const id = req.id + "-ENT-" + (req.entregas.length + 1);
  const data = nowLabel();
  for (const item of itens) {
    req.itens.find((i) => i.id === item.id).qtdEntregue += item.quantidade;
    const saida = registrarMovimento(atual, "SAIDA", item.material, item.quantidade, req.id, obs, data);
    Object.assign(saida, { entregaId: id, itemId: item.id, centroCusto: item.centroCusto, responsavel: req.solicitante });
  }
  const amanha = new Date();
  amanha.setDate(amanha.getDate() + 1);
  req.entregas.push({
    id, operador, data, revisao: req.revisao, conferirEm: amanha.toLocaleDateString("pt-BR"),
    itens: itens.map(({ id, material, quantidade }) => ({ id, material, quantidade }))
  });
  return { mensagem: "Entrega confirmada em " + req.id + ". Saídas registradas no histórico." };
}

function abrirEntregaReq(req) {
  if (!reqAssinada(req) || dialogEntrega.open) return;
  entregaAberta = req;
  document.getElementById("tituloEntrega").textContent = "Registrar entrega física";
  formEntrega.querySelector('button[type="submit"]').textContent = "Confirmar entrega física";
  erroEntrega.textContent = "";
  document.getElementById("resumoEntrega").textContent = req.id + " · Informe quanto o solicitante recebeu agora. Deixe zero nos itens que continuam reservados.";
  document.getElementById("entregaItens").innerHTML = req.itens.map((item) => {
    const pendente = pendenteItem(item);
    return '<label>' + htmlText(item.material + " · " + (item.centroCusto || "Sem centro registrado") + " · " + pendente + " pendentes") +
      '<input data-qtd-entrega type="number" step="1" min="0" max="' + pendente + '" value="0" required></label>';
  }).join("");
  document.getElementById("entregaObs").value = req.obs || "";
  dialogEntrega.showModal();
}

document.getElementById("fecharEntrega").addEventListener("click", () => dialogEntrega.close());
dialogEntrega.addEventListener("close", () => {
  if (entregaAberta) localizarRequisicao(entregaAberta.id)?.focus();
  entregaAberta = null;
});

formEntrega.addEventListener("submit", async (event) => {
  event.preventDefault();
  const botao = formEntrega.querySelector('button[type="submit"]');
  const original = entregaAberta;
  if (!dialogEntrega.open || !original || botao.disabled) return;
  const quantidades = [...formEntrega.querySelectorAll("[data-qtd-entrega]")].map((input) => input.valueAsNumber);
  const obs = document.getElementById("entregaObs").value.trim();
  botao.disabled = true;
  try {
    const resultado = await alterarRequisicao(original, (req, atual, operador) => {
      return registrarEntregaReq(req, atual, quantidades, obs, operador);
    });
    if (resultado.erro) {
      erroEntrega.textContent = resultado.erro;
      return;
    }
    dialogEntrega.close();
    abrirOrigemRequisicao(original.id);
    showAlert(resultado.mensagem, "ok");
  } finally {
    botao.disabled = false;
  }
});

listaReq.addEventListener("click", async (event) => {
  const botao = event.target.closest("button[data-acao-req]");
  const card = botao?.closest("[data-requisicao-id]");
  if (!card || botao.disabled) return;
  if (botao.dataset.acaoReq === "consultar") {
    window.abrirConsultaRequisicao?.(card.dataset.requisicaoId, "entregar");
    return;
  }
  if (!podeOperarRequisicao()) return;
  const registro = state.requisicoes.find((r) => r.id === card.dataset.requisicaoId);
  if (!registro) return;
  const req = requisicaoComItens(registro);
  const acao = botao.dataset.acaoReq;
  const quantidades = [...card.querySelectorAll("[data-qtd-corrigida]")].map((input) => input.valueAsNumber);
  const materiais = [...card.querySelectorAll("[data-material-corrigido]")].map((input) => input.value);
  if (acao !== "corrigir" && (quantidades.some((qtd, index) => qtd !== req.itens[index].qtdSolicitada) || materiais.some((material, index) => material !== req.itens[index].material))) {
    showAlert("Salve as quantidades corrigidas antes de continuar.", "err");
    return;
  }
  if (acao === "entregar") {
    abrirEntregaReq(req);
    return;
  }
  if (acao === "abrir-assinatura") {
    if (typeof window.abrirAssinaturaRequisicao !== "function") {
      showAlert("A área de assinatura digital não foi carregada.", "err");
      return;
    }
    window.abrirAssinaturaRequisicao(req, botao.dataset.papel);
    return;
  }
  botao.disabled = true;
  try {
    const resultado = await alterarRequisicao(req, (atualReq, atual, operador) => {
      if (acao === "assinar" && botao.dataset.papel !== "recebedor") {
        return assinarRequisicao(atualReq, botao.dataset.papel, operador);
      }
      if (acao === "corrigir") return editarItensRequisicao(atualReq, atualReq.itens.map((item, index) => ({ material: materiais[index] || item.material, qtdSolicitada: quantidades[index] })), atual, operador);
      if (acao === "cancelar") return cancelarPendencias(atualReq, atual, operador);
      if (acao === "finalizar") return finalizarEntregaReq(atualReq, atual, operador);
      return { erro: "Ação de requisição desconhecida." };
    });
    if (!resultado.erro) abrirOrigemRequisicao(req.id);
    showAlert(resultado.erro || resultado.mensagem, resultado.erro ? "err" : "ok");
  } finally {
    botao.disabled = false;
  }
});

function localizarRequisicao(id) {
  return [...listaReq.querySelectorAll("[data-requisicao-id]")].find((card) => card.dataset.requisicaoId === id);
}

function abrirOrigemRequisicao(id) {
  const req = state.requisicoes.find((r) => r.id === id);
  if (!req) return;
  mostrarVistaReq(reqEmAberto(requisicaoComItens(req)) ? "entregar" : "historico");
  localizarRequisicao(id)?.focus();
}

function renderItensRequisicao(req, editavel) {
  const linhas = req.itens.map((item) => {
    const cadastro = cadastroMateriaisDemo.get(item.material);
    // O catálogo por código é a fonte visual canônica; o estado pode conter nomes legados.
    const nome = cadastro?.nome || state.materiais.find((m) => m.codigo === item.material)?.nome || "";
    const endereco = enderecoEstoque(item.material);
    const qr = qrEstoque(item.material);
    const almoxarifado = /almoxarifado/i.test(req.solicitante || "") && Boolean(cadastro?.qr);
    const quantidade = editavel
      ? '<input type="number" min="' + item.qtdEntregue + '" step="1" data-qtd-corrigida class="qtd-req" value="' +
        htmlText(item.qtdSolicitada) + '" aria-label="Quantidade de ' + htmlText(item.material + " " + item.centroCusto) + '">'
      : htmlText(item.qtdSolicitada);
    const materialEditor = editavel
      ? '<label>Material<select data-material-corrigido aria-label="Material de ' + htmlText(item.id) + '">' +
        [...state.materiais].map((material) => '<option value="' + htmlText(material.codigo) + '"' + (material.codigo === item.material ? ' selected' : '') + '>' + htmlText(material.codigo + " — " + material.nome) + '</option>').join("") +
        '</select></label>'
      : '';
    const visual = cadastro?.foto
      ? '<span class="guia-foto"><img src="' + htmlText(cadastro.foto) + '" alt="Foto de ' + htmlText(nome) + '"></span>'
      : '<span class="guia-foto">Foto pendente</span>';
    const conferencia = almoxarifado
      ? '<div class="conferencia-endereco" data-endereco-esperado="' + htmlText(endereco) + '" data-qr-esperado="' + htmlText(qr) + '"><div class="qr" aria-label="QR Code fictício ' + htmlText(qr) + '"><span aria-hidden="true">▦</span><code>' + htmlText(qr) + '</code></div><label>Ler QR do endereço físico<input type="text" data-leitura-endereco placeholder="Ex.: ' + htmlText(qr) + '" aria-label="QR Code escaneado de ' + htmlText(item.material) + '"></label><button type="button" class="btn btn-secondary btn-sm" data-acao-endereco>Conferir QR</button><span data-resultado-endereco class="resultado-endereco" role="status"></span></div>'
      : '<p class="muted">Conferência de endereço: não se aplica</p>';
    const estado = pendenteItem(item) > 0 ? "Em aberto" : "Entregue";
    return '<li class="guia-item requisicao-item ' + (pendenteItem(item) > 0 ? 'pendente' : 'entregue') + '">' + visual + '<div class="guia-item-descricao"><strong>' + htmlText([item.material, nome].filter(Boolean).join(" — ")) + '</strong><span>Centro de custo: ' + htmlText(item.centroCusto || "—") + '</span><span>Solicitante: ' + htmlText(req.solicitante || "Não informado") + ' · RE: ' + htmlText(req.re || "Não informado") + '</span>' + materialEditor + '<span>Quantidade solicitada: ' + quantidade + ' ' + htmlText(cadastro?.unidade || "un") + ' · Entregue: ' + htmlText(item.qtdEntregue) + ' · Pendente: ' + htmlText(pendenteItem(item)) + '</span>' + conferencia + '</div><span class="estado-item ' + (pendenteItem(item) > 0 ? 'pendente' : 'entregue') + '">' + estado + '</span></li>';
  }).join("");
  return '<ul class="guia-itens requisicao-itens">' + linhas + '</ul>';
}

function ativarRequisicaoTeste(id) {
  const resultado = alterarEstadoDemo((atual) => {
    const modelo = (window.requisicoesTesteDemo || []).find((req) => req.id === id);
    if (!modelo) return { erro: "Exemplo de teste não encontrado." };
    let indice = atual.requisicoes.findIndex((req) => req.id === id);
    const existente = indice >= 0 ? atual.requisicoes[indice] : null;
    if (existente && !existente.somenteTeste) return { erro: "Esta requisição já está na fila operacional." };

    const req = requisicaoComItens(existente || structuredClone(modelo));
    const temAtividade = req.itens.some((item) => Number(item.qtdEntregue) > 0 || Number(item.qtdCancelada) > 0) ||
      (req.assinaturas || []).length || (req.entregas || []).length;
    if (temAtividade) return { erro: "Esta requisição de teste já foi iniciada e não pode ser carregada novamente." };

    const erroReserva = ajustarReservas(atual, totaisPorMaterial(req.itens, (item) => pendenteItem(item)));
    if (erroReserva) return { erro: erroReserva };
    req.somenteTeste = false;
    req.chave ||= crypto.randomUUID();
    req.versao = (req.versao || 0) + 1;
    registrarEventoReq(req, "Incluída na fila de entrega para teste", operadorReq.value || "Operador A");
    if (indice >= 0) atual.requisicoes[indice] = req;
    else atual.requisicoes.unshift(req);
    return { id: req.id };
  });
  if (resultado.erro) showAlert(resultado.erro, "err");
  else showAlert(resultado.id + " incluída na fila Pendente de entrega.", "ok");
}

document.getElementById("massaTesteRequisicoes")?.addEventListener("click", (evento) => {
  const botao = evento.target.closest("[data-ativar-requisicao-teste]");
  if (!botao) return;
  ativarRequisicaoTeste(botao.dataset.ativarRequisicaoTeste);
});

function renderHistoricoReq(req) {
  const assinaturas = req.assinaturas.map((a) => {
    const papel = papeisRequisicao.find(([id]) => id === a.papel)?.[1] ?? a.papel;
    const itens = a.itens.map((i) => i.material + " × " + i.quantidade).join(", ");
    const estado = a.revisao === req.revisao
      ? " (válida) · "
      : req.assinaturasPreservadasSemNovaAprovacao
        ? " (preservada após edição; não aprova dados novos) · "
        : " (anterior) · ";
    return '<li>' + htmlText(papel + " · " + a.operador + " · " + a.data + " · revisão " + a.revisao + estado + itens) + '</li>';
  });
  const entregas = req.entregas.map((e) => '<li>' + htmlText(e.id + " · " + e.data + " · " + e.operador +
    " · " + e.itens.map((i) => i.material + " × " + i.quantidade).join(", ") + " · Conferir em " + e.conferirEm) + '</li>');
  const eventos = req.historico.map((e) => '<li>' + htmlText(e.tipo + " · " + e.operador + " · " + e.data) + '</li>');
  return '<details><summary>Histórico da requisição</summary><ul>' +
    ([...eventos, ...assinaturas, ...entregas].join("") || '<li>Sem eventos detalhados no registro anterior.</li>') +
    '</ul></details>';
}

function renderRequisicoes() {
  const documentos = state.requisicoes.map(requisicaoComItens)
    .filter((req) => !req.somenteTeste)
    .filter((req) => vistaReq === "historico" ? !reqEmAberto(req) : reqEmAberto(req))
    .filter((req) => requisicaoCorrespondenteBusca(req));
  listaReq.innerHTML = documentos.map((req) => {
    const editavel = reqEmAberto(req) && podeOperarRequisicao();
    const situacao = estadoRequisicao(req);
    const botoesAssinar = papeisRequisicao.map(([id, nome]) => {
      const assinado = assinaturaNaRevisao(req, id);
      return editavel && !assinado
        ? '<button type="button" class="btn btn-secondary btn-sm" data-acao-req="' +
          'abrir-assinatura" data-papel="' + id + '"' +
          (proximoPapel(req) === id ? '' : ' disabled') + '>' +
          'Assinar como ' + nome + '</button>'
        : '<span class="pill ' + (assinado ? "ok" : "warn") + '">' + nome + ': ' + (assinado ? "assinou" : "pendente") + '</span>';
    }).join("");
    const houveEntrega = req.itens.some((item) => item.qtdEntregue > 0);
    const acoes = editavel ? '<p class="muted acoes-ajuda">Salvar quantidades corrigidas ajusta o total solicitado; registrar outra entrega lança uma retirada parcial; finalizar entrega encerra o processo e o saldo pendente.</p><div class="btn-row">' +
      '<button type="button" class="btn btn-primary btn-sm" data-acao-req="consultar">Abrir detalhes</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" title="Ajusta o total solicitado sem registrar uma saída" data-acao-req="corrigir">Salvar quantidades corrigidas</button>' +
      (reqAssinada(req) ?
        '<button type="button" class="btn btn-secondary btn-sm" title="Registra uma retirada parcial do saldo pendente" data-acao-req="entregar">' + (houveEntrega ? 'Registrar outra entrega (parcial)' : 'Registrar entrega ao solicitante') + '</button>' +
        (houveEntrega ? '<button type="button" class="btn btn-primary btn-sm" title="Encerra a entrega e cancela somente o saldo ainda pendente" data-acao-req="finalizar">Finalizar entrega</button>' : '') : '') +
      '<button type="button" class="btn btn-danger btn-sm" data-acao-req="cancelar">' +
      (houveEntrega ? 'Cancelar pendências' : 'Excluir por desistência') + '</button></div>' : '';
    return '<article class="item-card req-gd" tabindex="-1" data-requisicao-id="' + htmlText(req.id) + '">' +
      '<header class="req-gd-topo"><h3>Requisição Digital</h3><div class="req-gd-filtros"><span>Requisição:</span><strong>' + htmlText(req.id) + '</strong><span>Solicitante:</span><strong>' + htmlText(req.solicitante || "Não informado") + '</strong></div></header>' +
      '<div class="req-gd-heading"><div><small>PEDIDO</small><strong>' + htmlText(req.id) + '</strong><span>' + htmlText(req.solicitante || "Não informado") + '</span></div><span class="pill">' + htmlText(situacao) + '</span></div>' +
      '<p class="muted req-gd-revisao">' + htmlText(descreverSolicitanteReq(req)) + ' · Revisão ' + htmlText(req.revisao) + '</p>' +
      (req.obs ? '<p class="muted">Observação: ' + htmlText(req.obs) + '</p>' : '') +
      '<div class="req-gd-corpo"><section>' + renderItensRequisicao(req, editavel) + (reqTemAssinaturaPreservada(req) ? '<p class="muted">Assinaturas preservadas da revisão anterior; não representam aprovação dos dados editados.</p>' : '<p class="muted">Assinaturas simuladas da revisão atual</p>') + '</section><aside class="req-gd-acoes"><div class="req-gd-action-title">Assinaturas</div><div class="btn-row req-gd-signs">' + botoesAssinar + '</div>' + acoes + '<span class="req-gd-state">' + htmlText(situacao) + '</span></aside></div></article>';
  }).join("") || '<p class="muted">Nenhuma requisição nesta lista.</p>';
}

