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
const buscaGlobalReq = document.getElementById("buscaGlobalReq");
const statusBuscaGlobalReq = document.getElementById("statusBuscaGlobalReq");
const painelReservaMB21 = document.getElementById("resumoReservaMB21");
let vistaReq = "cadastro";
let entregaAberta = null;
let salvamentoReqEmAndamento = false;
let entregaReqEmAndamento = false;
const edicoesReqEmAndamento = new Set();

function gerarChaveIdempotencia() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "req-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);
}
let chaveRascunhoReq = gerarChaveIdempotencia();

function correspondeBuscaGlobalReq(req) {
  const termo = (buscaGlobalReq?.value || "").trim().toLowerCase();
  if (!termo) return true;
  const campos = [req.id, req.solicitante, req.re, req.setor, req.obs, req.centroCusto];
  for (const item of req.itens || []) {
    const material = state.materiais.find((registro) => registro.codigo === item.material);
    campos.push(item.material, material?.nome, item.centroCusto);
  }
  return campos.filter(Boolean).join(" ").toLowerCase().includes(termo);
}

function atualizarStatusBuscaGlobalReq(total, modo = "") {
  if (!statusBuscaGlobalReq) return;
  const termo = (buscaGlobalReq?.value || "").trim();
  statusBuscaGlobalReq.textContent = termo
    ? `${total} Requisição(ões) encontrada(s) para “${termo}”${modo ? ` em ${modo}` : ""}.`
    : "Busca por número, código/nome do material, solicitante, RE, setor e observação.";
}

buscaGlobalReq?.addEventListener("input", () => {
  renderRequisicoes();
  renderHistoricoRequisicoes();
});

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

function obterAssinaturaPapel(req, papel) {
  return (req.assinaturas || []).find((assinatura) => assinatura.papel === papel) || null;
}

function assinaturaNaRevisao(req, papel) {
  return Boolean(obterAssinaturaPapel(req, papel));
}

function assinaturaPreservadaAposEdicao(req, assinatura) {
  return Boolean(assinatura) && Number(assinatura.revisao) !== Number(req.revisao);
}

function reqTemAssinaturaPreservada(req) {
  return (req.assinaturas || []).some((assinatura) => assinaturaPreservadaAposEdicao(req, assinatura));
}

function nomeMaterialReq(codigo, atual = state) {
  const cadastro = typeof cadastroMateriaisDemo !== "undefined" ? cadastroMateriaisDemo.get(codigo) : null;
  return cadastro?.nome || (atual?.materiais || []).find((m) => m.codigo === codigo)?.nome || "";
}

function descreverItensSnapshot(itens, atual = state) {
  return (itens || []).map((item) => {
    const qtd = item.qtdSolicitada ?? item.quantidade;
    const nome = item.nome || nomeMaterialReq(item.material, atual);
    return `${item.material}${nome ? " (" + nome.trim() + ")" : ""} × ${qtd}`;
  }).join("; ");
}

function reqAssinada(req) {
  return papeisRequisicao.every(([papel]) => Boolean(obterAssinaturaPapel(req, papel)));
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
  const linhas = [...agregados.values()].map((item) => {
    const mat = state.materiais.find((material) => material.codigo === item.codigo);
    const disponivel = mat ? Math.max(0, mat.saldo - mat.reservado) : 0;
    const excede = !mat || item.quantidade > disponivel;
    const classe = excede ? "reserva-excesso" : "reserva-ok";
    const deposito = mat ? enderecoEstoque(mat.codigo) : "Material não encontrado";
    const unidade = mat?.unidade || "unidade";
    return `<article class="reserva-linha ${classe}">` +
      `<strong>${htmlText(item.codigo)}${mat?.nome ? " · " + htmlText(mat.nome) : ""}</strong>` +
      `<span>Centro: ${htmlText([...item.centros].join(", ") || "não informado")}</span>` +
      `<span>Depósito: ${htmlText(deposito)}</span>` +
      `<span>Saldo disponível: <b>${htmlText(disponivel)}</b> ${htmlText(unidade)} · Quantidade: <b>${htmlText(item.quantidade)}</b> ${htmlText(unidade)}</span>` +
      (excede ? `<span class="inline-msg err" role="alert">Excesso: reduza a quantidade ou libere saldo. O cadastro será bloqueado.</span>` +
        `<button type="button" class="btn btn-secondary btn-sm" data-ajustar-reserva="${htmlText(item.codigo)}" data-saldo-disponivel="${htmlText(disponivel)}">Ajustar para o saldo disponível</button>` : "") +
      `</article>`;
  }).join("");
  painelReservaMB21.innerHTML = linhas + '<p class="muted">A reserva só é gravada ao salvar; a baixa ocorre apenas na entrega.</p>';
}

painelReservaMB21?.addEventListener("click", (event) => {
  const botao = event.target.closest("[data-ajustar-reserva]");
  if (!botao) return;
  const codigo = botao.dataset.ajustarReserva;
  const disponivel = Number(botao.dataset.saldoDisponivel);
  if (!Number.isSafeInteger(disponivel) || !window.confirm("Ajustar " + codigo + " para o saldo disponível (" + disponivel + ")?")) return;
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
  listaReq.hidden = vista !== "abertas";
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
    return;
  }
  const disponivel = Math.max(0, material.saldo - material.reservado);
  quantidade.max = String(disponivel);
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

formReq.addEventListener("reset", () => {
  chaveRascunhoReq = gerarChaveIdempotencia();
  setTimeout(() => {
    linhasReq.replaceChildren();
    novaLinhaReq();
  });
});

formReq.addEventListener("submit", async (event) => {
  event.preventDefault();
  const botao = formReq.querySelector('button[type="submit"]');
  if (!podeOperarRequisicao() || botao.disabled || salvamentoReqEmAndamento) return;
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
  const totaisSolicitados = totaisPorMaterial(itens, (i) => i.qtdSolicitada);
  for (const [codigo, totalQtd] of totaisSolicitados) {
    const material = state.materiais.find((registro) => registro.codigo === codigo);
    const disponivel = material ? material.saldo - material.reservado : 0;
    if (!material || totalQtd > disponivel) {
      showAlert(`${codigo}: informe até ${Math.max(0, disponivel)} unidade(s) disponíveis.`, "err");
      return;
    }
  }
  const chaveSubmissao = chaveRascunhoReq;
  salvamentoReqEmAndamento = true;
  botao.disabled = true;
  try {
    const resultado = await alterarEstadoDemo((atual) => {
      const jaSalva = atual.requisicoes.find((r) => r.chave === chaveSubmissao);
      if (jaSalva) return { duplicado: true, id: jaSalva.id };
      const erro = ajustarReservas(atual, totaisPorMaterial(itens, (i) => i.qtdSolicitada));
      if (erro) return { erro };
      const id = "REQ-" + String(atual.requisicoes.length + 1).padStart(3, "0");
      const req = {
        id, chave: chaveSubmissao, criador: operador, solicitante, re, setor, obs, itens, revisao: 1, versao: 0,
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
    chaveRascunhoReq = gerarChaveIdempotencia();
    document.getElementById("reqObs").value = "";
    linhasReq.replaceChildren();
    novaLinhaReq();
    mostrarVistaReq("abertas");
    localizarRequisicao(resultado.id)?.focus();
    showAlert(
      resultado.duplicado
        ? "Requisição " + resultado.id + " já havia sido salva. Nenhuma reserva duplicada foi criada."
        : "Requisição " + resultado.id + " cadastrada. Quantidades reservadas.",
      resultado.duplicado ? "info" : "ok"
    );
  } finally {
    salvamentoReqEmAndamento = false;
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

function aplicarReservasEdicao(atual, itensAntes, edicoes) {
  const reservasNecessarias = new Map();
  const reservasALiberar = new Map();
  const deltasMesmoMaterial = new Map();

  for (let index = 0; index < itensAntes.length; index++) {
    const item = itensAntes[index];
    const edicao = edicoes[index];
    const antigoPendente = pendenteItem(item);
    const novoPendente = edicao.qtdSolicitada - item.qtdEntregue - item.qtdCancelada;
    if (edicao.material !== item.material) {
      if (novoPendente > 0) {
        reservasNecessarias.set(edicao.material, (reservasNecessarias.get(edicao.material) ?? 0) + novoPendente);
      }
      if (antigoPendente > 0) {
        reservasALiberar.set(item.material, (reservasALiberar.get(item.material) ?? 0) + antigoPendente);
      }
    } else {
      const delta = novoPendente - antigoPendente;
      if (delta !== 0) {
        deltasMesmoMaterial.set(item.material, (deltasMesmoMaterial.get(item.material) ?? 0) + delta);
      }
    }
  }

  for (const [codigo, delta] of deltasMesmoMaterial) {
    if (delta > 0) {
      reservasNecessarias.set(codigo, (reservasNecessarias.get(codigo) ?? 0) + delta);
    } else if (delta < 0) {
      reservasALiberar.set(codigo, (reservasALiberar.get(codigo) ?? 0) + (-delta));
    }
  }

  // Fase 1: validar disponibilidade de todo material substituto e acréscimo ANTES de liberar qualquer reserva anterior.
  const entradasReserva = [];
  for (const [codigo, qtdNecessaria] of reservasNecessarias) {
    const mat = atual.materiais.find((material) => material.codigo === codigo);
    if (!mat || !Number.isSafeInteger(qtdNecessaria) || qtdNecessaria < 0) {
      return "Material substituto " + codigo + " não encontrado no estoque. A reserva anterior foi preservada.";
    }
    const disponivel = mat.saldo - mat.reservado;
    if (!Number.isSafeInteger(mat.reservado + qtdNecessaria) || mat.reservado + qtdNecessaria > mat.saldo) {
      return codigo + ": " + Math.max(0, disponivel) +
        " un livres (necessário " + qtdNecessaria + "). A reserva anterior foi preservada.";
    }
    entradasReserva.push({ mat, qtdNecessaria });
  }

  // Fase 2: validar que a liberação das reservas anteriores não gera saldo reservado negativo.
  const saidasReserva = [];
  for (const [codigo, qtdLiberar] of reservasALiberar) {
    const mat = atual.materiais.find((material) => material.codigo === codigo);
    if (!mat || !Number.isSafeInteger(qtdLiberar) || qtdLiberar < 0 || mat.reservado < qtdLiberar) {
      return "Não foi possível liberar a reserva anterior de " + codigo + ". Os dados anteriores foram preservados.";
    }
    saidasReserva.push({ mat, qtdLiberar });
  }

  // Fase 3: reservar primeiro os materiais substitutos/acréscimos.
  for (const { mat, qtdNecessaria } of entradasReserva) {
    mat.reservado += qtdNecessaria;
  }

  // Fase 4: liberar as reservas anteriores somente após validar e garantir a reserva substituta.
  for (const { mat, qtdLiberar } of saidasReserva) {
    mat.reservado -= qtdLiberar;
  }

  return null;
}

function editarItensRequisicao(req, edicoes, atual, operador) {
  if (!Array.isArray(edicoes) || edicoes.length !== req.itens.length) {
    return { erro: "Os itens informados não correspondem à requisição atual." };
  }
  const normalizadas = req.itens.map((item, index) => ({
    material: String(edicoes[index]?.material ?? item.material).trim(),
    qtdSolicitada: edicoes[index]?.qtdSolicitada
  }));

  for (let index = 0; index < req.itens.length; index++) {
    const item = req.itens[index];
    const edicao = normalizadas[index];
    const minimoPermitido = item.qtdEntregue + item.qtdCancelada;
    if (!Number.isSafeInteger(edicao.qtdSolicitada) || edicao.qtdSolicitada < minimoPermitido) {
      return { erro: "Informe quantidades inteiras, sem reduzir nenhum item abaixo do já entregue ou cancelado." };
    }
    if (edicao.material !== item.material && item.qtdEntregue > 0) {
      return { erro: "Não é possível trocar o material de um item que já possui entrega registrada." };
    }
    if (!atual.materiais.some((material) => material.codigo === edicao.material)) {
      return { erro: "Material substituto " + edicao.material + " não encontrado no estoque. A reserva anterior foi preservada." };
    }
  }

  if (!normalizadas.some((edicao, index) => edicao.qtdSolicitada > req.itens[index].qtdEntregue + req.itens[index].qtdCancelada)) {
    return { erro: "Use a opção de desistência ou de cancelar pendências para encerrar o pedido." };
  }

  const houveMudanca = normalizadas.some((edicao, index) =>
    edicao.material !== req.itens[index].material || edicao.qtdSolicitada !== req.itens[index].qtdSolicitada
  );
  if (!houveMudanca) {
    return { erro: "Nenhuma alteração em material ou quantidade. As assinaturas foram preservadas." };
  }

  const erroReserva = aplicarReservasEdicao(atual, req.itens, normalizadas);
  if (erroReserva) return { erro: erroReserva };

  const antes = req.itens.map((item) => ({
    id: item.id,
    material: item.material,
    nome: nomeMaterialReq(item.material, atual),
    centroCusto: item.centroCusto,
    qtdSolicitada: item.qtdSolicitada,
    qtdEntregue: item.qtdEntregue,
    qtdCancelada: item.qtdCancelada
  }));

  const alteracoes = [];
  req.itens.forEach((item, index) => {
    const edicao = normalizadas[index];
    if (item.material !== edicao.material || item.qtdSolicitada !== edicao.qtdSolicitada) {
      alteracoes.push({
        id: item.id,
        materialAntes: item.material,
        nomeAntes: nomeMaterialReq(item.material, atual),
        qtdAntes: item.qtdSolicitada,
        materialDepois: edicao.material,
        nomeDepois: nomeMaterialReq(edicao.material, atual),
        qtdDepois: edicao.qtdSolicitada
      });
    }
    item.material = edicao.material;
    item.qtdSolicitada = edicao.qtdSolicitada;
  });

  const depois = req.itens.map((item) => ({
    id: item.id,
    material: item.material,
    nome: nomeMaterialReq(item.material, atual),
    centroCusto: item.centroCusto,
    qtdSolicitada: item.qtdSolicitada,
    qtdEntregue: item.qtdEntregue,
    qtdCancelada: item.qtdCancelada
  }));

  const revisaoAnterior = req.revisao;
  req.revisao += 1;
  // As assinaturas já coletadas permanecem intactas com sua revisão e snapshot originais (sem exigir reassinatura).
  const assinaturasPreservadas = (req.assinaturas || []).map((a) => ({
    papel: a.papel,
    nome: a.nome || a.operador || "",
    re: a.re || "",
    revisaoAssinada: a.revisao,
    data: a.data
  }));

  const resumoAntes = descreverItensSnapshot(antes, atual);
  const resumoDepois = descreverItensSnapshot(depois, atual);
  req.historico.push({
    tipo: `Edição de itens (rev. ${revisaoAnterior} → rev. ${req.revisao}) · Antes: ${resumoAntes} · Depois: ${resumoDepois}` +
      (assinaturasPreservadas.length
        ? " · Assinaturas anteriores preservadas sem reassinatura (não representam assinatura sobre os dados editados)"
        : ""),
    acao: "edicao_itens",
    operador,
    data: nowLabel(),
    revisaoAnterior,
    revisao: req.revisao,
    antes,
    depois,
    alteracoes,
    assinaturasPreservadas
  });

  return {
    mensagem: assinaturasPreservadas.length
      ? "Alterações salvas (rev. " + req.revisao + "). Assinaturas de aprovador/entregador/recebedor já registradas foram preservadas sem exigir reassinatura; antes e depois registrados no histórico."
      : "Alterações salvas (rev. " + req.revisao + "). Antes e depois registrados no histórico."
  };
}

function corrigirQuantidades(req, quantidades, atual, operador) {
  const edicoes = req.itens.map((item, index) => ({
    material: item.material,
    qtdSolicitada: quantidades[index]
  }));
  return editarItensRequisicao(req, edicoes, atual, operador);
}

function assinarRequisicao(req, papel, operador) {
  if (obterAssinaturaPapel(req, papel)) {
    return { erro: "Esta assinatura já foi registrada e está preservada nesta requisição." };
  }
  if (!papel || proximoPapel(req) !== papel) {
    return { erro: "Siga a ordem de assinatura da requisição." };
  }
  req.assinaturas.push({
    papel, operador, revisao: req.revisao, data: nowLabel(),
    itens: req.itens.map((item) => ({
      id: item.id, material: item.material, centroCusto: item.centroCusto, quantidade: item.qtdSolicitada
    }))
  });
  return { mensagem: "Assinatura simulada registrada para os itens vigentes na revisão " + req.revisao + "." };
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
  if (!dialogEntrega.open || !original || botao.disabled || entregaReqEmAndamento) return;
  const quantidades = [...formEntrega.querySelectorAll("[data-qtd-entrega]")].map((input) => input.valueAsNumber);
  const obs = document.getElementById("entregaObs").value.trim();
  entregaReqEmAndamento = true;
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
    entregaReqEmAndamento = false;
    botao.disabled = false;
  }
});

function coletarEdicoesDoContainer(container, req) {
  return req.itens.map((item, index) => {
    const seletorMaterial = container.querySelector(`[data-material-corrigido][data-item-id="${CSS.escape(item.id)}"]`) ||
      container.querySelectorAll("[data-material-corrigido]")[index];
    const campoQtd = container.querySelector(`[data-qtd-corrigida][data-item-id="${CSS.escape(item.id)}"]`) ||
      container.querySelectorAll("[data-qtd-corrigida]")[index];
    return {
      material: seletorMaterial ? seletorMaterial.value : item.material,
      qtdSolicitada: campoQtd ? campoQtd.valueAsNumber : item.qtdSolicitada
    };
  });
}

function houveAlteracaoNaoSalva(edicoes, req) {
  return edicoes.some((edicao, index) =>
    edicao.material !== req.itens[index].material || edicao.qtdSolicitada !== req.itens[index].qtdSolicitada
  );
}

async function salvarAlteracoesItensRequisicao(req, container, botao) {
  if (!podeOperarRequisicao()) {
    showAlert("Este perfil só pode consultar.", "err");
    return;
  }
  if (edicoesReqEmAndamento.has(req.id) || botao?.disabled) return;
  const edicoes = coletarEdicoesDoContainer(container, req);
  edicoesReqEmAndamento.add(req.id);
  if (botao) botao.disabled = true;
  try {
    const resultado = await alterarRequisicao(req, (atualReq, atual, operador) => {
      return editarItensRequisicao(atualReq, edicoes, atual, operador);
    });
    if (!resultado.erro) abrirOrigemRequisicao(req.id);
    showAlert(resultado.erro || resultado.mensagem, resultado.erro ? "err" : "ok");
    return resultado;
  } finally {
    edicoesReqEmAndamento.delete(req.id);
    if (botao) botao.disabled = false;
  }
}

listaReq.addEventListener("click", async (event) => {
  const botao = event.target.closest("button[data-acao-req]");
  const card = botao?.closest("[data-requisicao-id]");
  if (!card || !podeOperarRequisicao() || botao.disabled) return;
  const registro = state.requisicoes.find((r) => r.id === card.dataset.requisicaoId);
  if (!registro) return;
  const req = requisicaoComItens(registro);
  const acao = botao.dataset.acaoReq;
  const edicoes = coletarEdicoesDoContainer(card, req);
  if (acao !== "corrigir" && houveAlteracaoNaoSalva(edicoes, req)) {
    showAlert("Salve as alterações de material/quantidade antes de continuar.", "err");
    return;
  }
  if (acao === "corrigir") {
    await salvarAlteracoesItensRequisicao(req, card, botao);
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
  if (edicoesReqEmAndamento.has(req.id)) return;
  edicoesReqEmAndamento.add(req.id);
  botao.disabled = true;
  try {
    const resultado = await alterarRequisicao(req, (atualReq, atual, operador) => {
      if (acao === "assinar" && botao.dataset.papel !== "recebedor") {
        return assinarRequisicao(atualReq, botao.dataset.papel, operador);
      }
      if (acao === "cancelar") return cancelarPendencias(atualReq, atual, operador);
      return { erro: "Ação de requisição desconhecida." };
    });
    if (!resultado.erro) abrirOrigemRequisicao(req.id);
    showAlert(resultado.erro || resultado.mensagem, resultado.erro ? "err" : "ok");
  } finally {
    edicoesReqEmAndamento.delete(req.id);
    botao.disabled = false;
  }
});

function localizarRequisicao(id) {
  return [...listaReq.querySelectorAll("[data-requisicao-id]")].find((card) => card.dataset.requisicaoId === id);
}

function abrirOrigemRequisicao(id) {
  const req = state.requisicoes.find((r) => r.id === id);
  if (!req) return;
  mostrarVistaReq(reqEmAberto(requisicaoComItens(req)) ? "abertas" : "historico");
  localizarRequisicao(id)?.focus();
}

function renderItensRequisicao(req, editavel) {
  const linhas = req.itens.map((item) => {
    const cadastro = cadastroMateriaisDemo.get(item.material);
    // Mantém o texto acima/ao lado da imagem alinhado ao catálogo canônico.
    const nome = cadastro?.nome || state.materiais.find((m) => m.codigo === item.material)?.nome || "";
    const endereco = enderecoEstoque(item.material);
    const qr = qrEstoque(item.material);
    const almoxarifado = /almoxarifado/i.test(req.solicitante || "");
    const itemEditavel = editavel && pendenteItem(item) > 0;
    const podeTrocarMaterial = itemEditavel && item.qtdEntregue === 0;
    const opcoesMaterial = itemEditavel
      ? state.materiais.map((m) => {
          const disp = Math.max(0, m.saldo - m.reservado);
          const sel = m.codigo === item.material ? " selected" : "";
          return '<option value="' + htmlText(m.codigo) + '"' + sel + '>' +
            htmlText(m.codigo + " — " + (m.nome || "").trim() + " (Disp.: " + disp + ")") + '</option>';
        }).join("")
      : "";
    const controleMaterial = itemEditavel
      ? '<label>Material: <select data-material-corrigido data-item-id="' + htmlText(item.id) + '" class="material-req-edit"' +
          (podeTrocarMaterial ? '' : ' disabled title="Não é possível trocar o material após entrega parcial."') +
          ' aria-label="Material do item ' + htmlText(item.id) + '">' + opcoesMaterial + '</select></label>'
      : "";
    const quantidade = itemEditavel
      ? '<input type="number" min="' + (item.qtdEntregue + item.qtdCancelada) + '" step="1" data-qtd-corrigida data-item-id="' +
        htmlText(item.id) + '" class="qtd-req" value="' +
        htmlText(item.qtdSolicitada) + '" aria-label="Quantidade de ' + htmlText(item.material + " " + item.centroCusto) + '">'
      : htmlText(item.qtdSolicitada);
    const visual = cadastro?.foto
      ? '<span class="guia-foto"><img src="' + htmlText(cadastro.foto) + '" alt="Foto de ' + htmlText(nome) + '"></span>'
      : '<span class="guia-foto">Foto pendente</span>';
    const conferencia = almoxarifado
      ? '<div class="conferencia-endereco" data-endereco-esperado="' + htmlText(endereco) + '" data-qr-esperado="' + htmlText(qr) + '"><div class="qr" aria-label="QR Code fictício ' + htmlText(qr) + '"><span aria-hidden="true">▦</span><code>' + htmlText(qr) + '</code></div><label>Ler QR do endereço físico<input type="text" data-leitura-endereco placeholder="Ex.: ' + htmlText(qr) + '" aria-label="QR Code escaneado de ' + htmlText(item.material) + '"></label><button type="button" class="btn btn-secondary btn-sm" data-acao-endereco>Conferir QR</button><span data-resultado-endereco class="resultado-endereco" role="status"></span></div>'
      : '<p class="muted">Conferência de endereço: não se aplica</p>';
    const estado = pendenteItem(item) > 0 ? "Em aberto" : "Entregue";
    return '<li class="guia-item requisicao-item ' + (pendenteItem(item) > 0 ? 'pendente' : 'entregue') + '">' + visual + '<div class="guia-item-descricao"><strong>' + htmlText([item.material, nome].filter(Boolean).join(" — ")) + '</strong>' + (controleMaterial ? '<span>' + controleMaterial + '</span>' : '') + '<span>Centro de custo: ' + htmlText(item.centroCusto || "—") + '</span><span>Solicitante: ' + htmlText(req.solicitante || "Não informado") + ' · RE: ' + htmlText(req.re || "Não informado") + '</span><span>Quantidade solicitada: ' + quantidade + ' ' + htmlText(cadastro?.unidade || "un") + ' · Entregue: ' + htmlText(item.qtdEntregue) + ' · Pendente: ' + htmlText(pendenteItem(item)) + '</span>' + conferencia + '</div><span class="estado-item ' + (pendenteItem(item) > 0 ? 'pendente' : 'entregue') + '">' + estado + '</span></li>';
  }).join("");
  return '<ul class="guia-itens requisicao-itens">' + linhas + '</ul>';
}

function renderHistoricoReq(req) {
  const assinaturas = (req.assinaturas || []).map((a) => {
    const papel = papeisRequisicao.find(([id]) => id === a.papel)?.[1] ?? a.papel;
    const itens = descreverItensSnapshot(a.itens || []);
    const preservada = assinaturaPreservadaAposEdicao(req, a);
    const qualificador = preservada
      ? ` (preservada da rev. ${a.revisao}; assinada sobre estes dados anteriores, não sobre os dados editados da rev. ${req.revisao})`
      : ` (assinada sobre os dados vigentes da rev. ${a.revisao})`;
    return '<li data-historico-assinatura="' + htmlText(a.papel) + '">' +
      htmlText(`${papel} · ${a.nome || a.operador || "—"} · RE ${a.re || "—"} · ${a.data || "—"} · revisão ${a.revisao}${qualificador} · Itens assinados: ${itens || "—"}`) +
      '</li>';
  });
  const entregas = (req.entregas || []).map((e) => '<li>' + htmlText(e.id + " · " + e.data + " · " + e.operador +
    " · rev. " + (e.revisao ?? req.revisao) + " · " + e.itens.map((i) => i.material + " × " + i.quantidade).join(", ") + " · Conferir em " + e.conferirEm) + '</li>');
  const eventos = (req.historico || []).map((e) => {
    if (e.acao === "edicao_itens" && Array.isArray(e.antes) && Array.isArray(e.depois)) {
      const textoAntes = descreverItensSnapshot(e.antes);
      const textoDepois = descreverItensSnapshot(e.depois);
      const notaAss = e.assinaturasPreservadas?.length
        ? " · Assinaturas anteriores preservadas sem reassinatura (permanecem vinculadas à revisão original assinada)"
        : "";
      return '<li data-historico-edicao="true">' + htmlText(
        `Edição (rev. ${e.revisaoAnterior ?? "?"} → rev. ${e.revisao ?? "?"}) · Antes: ${textoAntes} · Depois: ${textoDepois}${notaAss} · ${e.operador || "—"} · ${e.data || "—"}`
      ) + '</li>';
    }
    return '<li>' + htmlText(e.tipo + " · " + e.operador + " · " + e.data) + '</li>';
  });
  return '<details><summary>Histórico da requisição</summary><ul>' +
    ([...eventos, ...assinaturas, ...entregas].join("") || '<li>Sem eventos detalhados no registro anterior.</li>') +
    '</ul></details>';
}

function renderRequisicoes() {
  const documentos = state.requisicoes.map(requisicaoComItens)
    .filter((req) => vistaReq === "abertas" ? reqEmAberto(req) : !reqEmAberto(req))
    .filter(correspondeBuscaGlobalReq);
  atualizarStatusBuscaGlobalReq(documentos.length, vistaReq === "abertas" ? "abertas" : "histórico");
  listaReq.innerHTML = documentos.map((req) => {
    const editavel = reqEmAberto(req) && podeOperarRequisicao();
    const situacao = estadoRequisicao(req);
    const botoesAssinar = papeisRequisicao.map(([id, nome]) => {
      const assinatura = obterAssinaturaPapel(req, id);
      const assinado = Boolean(assinatura);
      if (editavel && !assinado) {
        return '<button type="button" class="btn btn-secondary btn-sm" data-acao-req="abrir-assinatura" data-papel="' + id + '"' +
          (proximoPapel(req) === id ? '' : ' disabled') + '>Assinar como ' + nome + '</button>';
      }
      if (assinado) {
        const rotuloEstado = assinaturaPreservadaAposEdicao(req, assinatura)
          ? `assinou na rev. ${assinatura.revisao} (preservada)`
          : `assinou (rev. ${assinatura.revisao})`;
        return '<span class="pill ok">' + htmlText(nome + ": " + rotuloEstado) + '</span>';
      }
      return '<span class="pill warn">' + htmlText(nome + ": pendente") + '</span>';
    }).join("");
    const avisoAssinaturas = reqTemAssinaturaPreservada(req)
      ? '<p class="muted">Assinaturas preservadas da revisão original assinada — não exigem reassinatura e não representam assinatura sobre os dados editados (consulte antes/depois no histórico).</p>'
      : '<p class="muted">Assinaturas da requisição</p>';
    const houveEntrega = req.itens.some((item) => item.qtdEntregue > 0);
    const acoes = editavel ? '<div class="btn-row">' +
      '<button type="button" class="btn btn-secondary btn-sm" data-acao-req="corrigir">Salvar alterações dos itens</button>' +
      (reqAssinada(req) ?
        '<button type="button" class="btn btn-secondary btn-sm" data-acao-req="entregar">' + (houveEntrega ? 'Registrar outra entrega' : 'Registrar entrega ao solicitante') + '</button>' : '') +
      '<button type="button" class="btn btn-danger btn-sm" data-acao-req="cancelar">' +
      (houveEntrega ? 'Cancelar pendências' : 'Excluir por desistência') + '</button></div>' : '';
    return '<article class="item-card" tabindex="-1" data-requisicao-id="' + htmlText(req.id) + '">' +
      '<div class="item-head"><strong>' + htmlText(req.id) + '</strong><span class="pill">' + htmlText(situacao) + '</span></div>' +
      '<p class="muted">' + htmlText(descreverSolicitanteReq(req)) + ' · Revisão ' + htmlText(req.revisao) + '</p>' +
      (req.obs ? '<p class="muted">Observação: ' + htmlText(req.obs) + '</p>' : '') +
      '<div class="btn-row"><button type="button" class="btn btn-primary btn-sm" data-abrir-detalhe-req="' + htmlText(req.id) + '">Abrir detalhe</button></div>' +
      renderItensRequisicao(req, editavel) + avisoAssinaturas +
      '<div class="btn-row">' + botoesAssinar + '</div>' + acoes + renderHistoricoReq(req) + '</article>';
  }).join("") || '<p class="muted">Nenhuma requisição nesta lista.</p>';
}

window.obterAssinaturaPapel = obterAssinaturaPapel;
window.assinaturaPreservadaAposEdicao = assinaturaPreservadaAposEdicao;
window.reqTemAssinaturaPreservada = reqTemAssinaturaPreservada;
window.descreverItensSnapshot = descreverItensSnapshot;
window.coletarEdicoesDoContainer = coletarEdicoesDoContainer;
window.houveAlteracaoNaoSalva = houveAlteracaoNaoSalva;
window.salvarAlteracoesItensRequisicao = salvarAlteracoesItensRequisicao;
window.editarItensRequisicao = editarItensRequisicao;
window.aplicarReservasEdicao = aplicarReservasEdicao;

listaReq.addEventListener("click", (event) => {
  const botao = event.target.closest("button[data-abrir-detalhe-req]");
  if (!botao) return;
  selectedReqNumber = botao.dataset.abrirDetalheReq;
  document.getElementById("consultaReqNumero").value = selectedReqNumber;
  setRequisitionMode(vistaReq);
  document.getElementById("painelConsultaReq").hidden = false;
  document.getElementById("painelOperacoesReq").hidden = true;
  renderRequisitionLookup();
  document.getElementById("resultadoConsultaReq").scrollIntoView({ behavior: "smooth", block: "start" });
});

