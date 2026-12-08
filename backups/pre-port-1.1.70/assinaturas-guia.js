const papeisAssinaturaGuia = { almoxarife: "Almoxarife", solicitante: "Solicitante" };
const reAssinatura = document.getElementById("reAssinatura");
const dialogAssinatura = document.getElementById("dialogAssinatura");
const nomeAssinatura = document.getElementById("nomeAssinatura");
const erroAssinatura = document.getElementById("erroAssinatura");
const telaTraco = document.getElementById("tracoAssinatura");
const tintaGuia = telaTraco.getContext("2d");
let assinaturaEmEdicao = null;
let ponteiroGuia = null;
let ultimoPontoGuia = null;
let temTracoGuia = false;

function papeisExigidosNaGuia(guia) {
  const itens = itensDaGuia(guia);
  const papeis = [];
  if (!itens.some(item => /almoxarifado/i.test(item.solicitante || ""))) papeis.push("almoxarife");
  if (itens.some(item => !/almoxarifado/i.test(item.solicitante || ""))) papeis.push("solicitante");
  return papeis;
}

function assinaturaPorItem(guia, item, papel) {
  return item?.assinaturas?.[papel] || null;
}

// A massa  antiga usa PNG 1x1 preto como marcador de assinatura.
// Não tratar esse marcador como desenho nem esticá-lo na tela.
function assinaturaTemDesenho(registro) {
  return typeof registro?.imagem === "string" &&
    (((registro.imagem.startsWith("data:image/png;base64,") || registro.imagem.startsWith("data:image/svg+xml"))) &&
      registro.imagem.length > 300);
}

function assinaturasPorItemCompletas(guia) {
  return itensDaGuia(guia).filter(item => /almoxarifado/i.test(item.solicitante || ""))
    .every(item => assinaturaPorItem(guia, item, "almoxarife") && /^\d{4,10}$/.test(assinaturaPorItem(guia, item, "almoxarife").re));
}

function assinaturasDaGuia(guia) {
  if (guia.assinaturas) return guia.assinaturas;
  // Compatibilidade de leitura para guias antigas que gravaram assinatura por linha.
  return itensDaGuia(guia).reduce((acc, item) => {
    for (const [papel, registro] of Object.entries(item.assinaturas || {})) acc[papel] ??= registro;
    return acc;
  }, {});
}

function painelAssinaturasGuia(guia) {
  const painel = document.createElement("section");
  painel.className = "painel-assinaturas";
  const titulo = document.createElement("h3");
  titulo.textContent = "Assinaturas da guia";
  painel.append(titulo);
  const resumo = document.createElement("p");
  resumo.textContent = itensDaGuia(guia).some(item => /almoxarifado/i.test(item.solicitante || ""))
    ? "Itens do Almoxarifado são selecionados e assinados um por vez. Os demais seguem a assinatura geral da Guia."
    : "Uma assinatura por papel vale para toda esta Guia e todos os itens selecionados.";
  painel.append(resumo);
  const papeis = document.createElement("div");
  papeis.className = "papeis-assinatura";
  const assinaturas = assinaturasDaGuia(guia);
  const itensAlmox = itensDaGuia(guia).filter(item => /almoxarifado/i.test(item.solicitante || ""));
  for (const item of itensAlmox) {
    const registro = document.createElement("div");
    registro.className = "registro-assinatura assinatura-por-item";
    const rotulo = document.createElement("strong");
    rotulo.textContent = `${item.material} · ${item.qtd}`;
    const ass = assinaturaPorItem(guia, item, "almoxarife");
    const info = document.createElement("p");
    info.textContent = ass ? `Almoxarife · ${ass.nome} · RE ${ass.re} · ${ass.data}` : "Assinatura do item pendente";
    registro.append(rotulo, info);
    if (assinaturaTemDesenho(ass)) {
      const imagem = document.createElement("img"); imagem.src = ass.imagem; imagem.alt = "Assinatura do item " + item.material; registro.append(imagem);
    } else if (ass) {
      const aviso = document.createElement("span");
      aviso.textContent = "Assinatura  registrada (desenho não disponível nesta massa antiga)";
      registro.append(aviso);
    } else if (!ass) {
      const botao = document.createElement("button");
      botao.type = "button"; botao.className = "btn btn-primary btn-sm"; botao.textContent = "Assinar com caneta digital";
      botao.setAttribute("aria-label", `Clique aqui para assinar ${item.material}`);
      botao.addEventListener("click", () => {
        if (guia.__bloquearAssinaturaSemSelecao) {
          showAlert("Selecione primeiro a linha pendente que será assinada.", "info");
          return;
        }
        assinaturaEmEdicao = { guiaId: guia.id, nf: guia.nf, papel: "almoxarife", itemId: item.id };
        document.getElementById("contextoAssinatura").textContent = `${guia.id} · ${item.material} · Almoxarife · item selecionado`;
        nomeAssinatura.value = ""; reAssinatura.value = ""; limparTracoGuia(); dialogAssinatura.showModal(); nomeAssinatura.focus();
      });
      registro.append(botao);
    }
    papeis.append(registro);
  }
  for (const papel of papeisExigidosNaGuia(guia)) {
      const rotulo = papeisAssinaturaGuia[papel];
    const registro = document.createElement("div");
      registro.className = "registro-assinatura";
      const cabecalho = document.createElement("strong");
      cabecalho.textContent = rotulo;
      const info = document.createElement("p");
      const ass = assinaturas[papel];
      info.textContent = ass ? [ass.nome, ass.re ? "RE " + ass.re : "RE pendente", ass.data].filter(Boolean).join(" · ") : "Pendente";
      registro.append(cabecalho, info);
      if (ass) {
        if (assinaturaTemDesenho(ass)) {
          const imagem = document.createElement("img");
          imagem.src = ass.imagem;
          imagem.alt = "Assinatura de " + ass.nome + " como " + rotulo + " para a Guia " + guia.id;
          registro.append(imagem);
        } else {
          const aviso = document.createElement("span");
          aviso.textContent = "Assinatura  registrada (desenho não disponível nesta massa antiga)";
          registro.append(aviso);
        }
      } else {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "btn btn-secondary btn-sm";
        botao.textContent = "Assinar com caneta digital · " + rotulo.toLowerCase();
        botao.setAttribute("aria-label", `Clique aqui para assinar como ${rotulo}`);
        botao.addEventListener("click", () => {
          if (guia.__bloquearAssinaturaSemSelecao) {
            showAlert("Selecione primeiro ao menos uma linha pendente para assinar.", "info");
            return;
          }
          assinaturaEmEdicao = { guiaId: guia.id, nf: guia.nf, papel };
          document.getElementById("contextoAssinatura").textContent =
            [guia.id, rotulo, "todos os itens aplicáveis da Guia"].filter(Boolean).join(" · ");
          nomeAssinatura.value = "";
          reAssinatura.value = "";
          limparTracoGuia();
          dialogAssinatura.showModal();
          nomeAssinatura.focus();
        });
        registro.append(botao);
      }
      papeis.append(registro);
  }
  painel.append(papeis);
  return painel;
}

function limparTracoGuia() {
  ponteiroGuia = null;
  ultimoPontoGuia = null;
  temTracoGuia = false;
  tintaGuia.clearRect(0, 0, telaTraco.width, telaTraco.height);
  tintaGuia.fillStyle = "#ffffff";
  tintaGuia.fillRect(0, 0, telaTraco.width, telaTraco.height);
  erroAssinatura.textContent = "";
}

// Estado transitório nunca acompanha a próxima Guia, página ou solicitante.
function resetarEstadoAssinaturaGuia({ fechar = true } = {}) {
  if (fechar && dialogAssinatura.open) dialogAssinatura.close();
  assinaturaEmEdicao = null;
  nomeAssinatura.value = "";
  reAssinatura.value = "";
  document.getElementById("contextoAssinatura").textContent = "";
  document.getElementById("formAssinatura").querySelector('[type="submit"]').disabled = false;
  limparTracoGuia();
}

function pontoNaGuia(evento) {
  const r = telaTraco.getBoundingClientRect();
  return [(evento.clientX - r.left) * telaTraco.width / r.width,
    (evento.clientY - r.top) * telaTraco.height / r.height];
}

telaTraco.onpointerdown = evento => {
  if (ponteiroGuia !== null || evento.button !== 0) return;
  evento.preventDefault();
  try { telaTraco.setPointerCapture(evento.pointerId); } catch (_) {
    // Alguns navegadores de teste não possuem um ponteiro ativo para captura;
    // o desenho ainda pode continuar pelo fluxo de pointermove.
  }
  ponteiroGuia = evento.pointerId;
  ultimoPontoGuia = pontoNaGuia(evento);
  tintaGuia.lineWidth = 3;
  tintaGuia.lineCap = "round";
  tintaGuia.strokeStyle = "#14243c";
};
telaTraco.onpointermove = evento => {
  if (evento.pointerId !== ponteiroGuia) return;
  const fim = pontoNaGuia(evento);
  if (Math.hypot(fim[0] - ultimoPontoGuia[0], fim[1] - ultimoPontoGuia[1]) < 1) return;
  tintaGuia.beginPath();
  tintaGuia.moveTo(...ultimoPontoGuia);
  tintaGuia.lineTo(...fim);
  tintaGuia.stroke();
  ultimoPontoGuia = fim;
  temTracoGuia = true;
  erroAssinatura.textContent = "";
};
telaTraco.onpointerup = telaTraco.onpointercancel = telaTraco.onlostpointercapture = evento => {
  if (evento.pointerId === ponteiroGuia) ponteiroGuia = null;
};

document.getElementById("limparAssinatura").onclick = limparTracoGuia;
document.getElementById("cancelarAssinatura").onclick = () => dialogAssinatura.close();
dialogAssinatura.onclose = () => {
  if (!dialogAssinatura.open) resetarEstadoAssinaturaGuia({ fechar: false });
};

document.getElementById("formAssinatura").onsubmit = async evento => {
  evento.preventDefault();
  const ref = assinaturaEmEdicao;
  if (!ref) return;
  const nome = nomeAssinatura.value.trim();
  const re = reAssinatura.value.trim();
  if (!nome || !/^\d{4,10}$/.test(re) || !temTracoGuia) {
    erroAssinatura.textContent = "Informe nome, RE válido (4 a 10 dígitos) e desenhe a rubrica antes de salvar.";
    return;
  }
  // Exporta com fundo branco para a assinatura não aparecer como um bloco preto
  // em navegadores que renderizam transparência de canvas de forma inadequada.
  const imagem = telaTraco.toDataURL("image/png");
  const salvar = evento.currentTarget.querySelector('[type="submit"]');
  salvar.disabled = true;
  if (ref.reqId) {
    try {
      const resultadoReq = await alterarEstadoDemo(atual => {
        const req = atual.requisicoes.find(item => item.id === ref.reqId);
        if (!req) return { erro: "A Requisição mudou. Feche e abra novamente." };
        const normalizada = typeof requisicaoComItens === "function" ? requisicaoComItens(req) : req;
        normalizada.assinaturas ??= [];
        if (normalizada.assinaturas.some(item => item.papel === ref.papel)) {
          return { erro: "Esta assinatura já foi registrada e está preservada nesta requisição." };
        }
        if (typeof proximoPapel === "function" && proximoPapel(normalizada) !== ref.papel) {
          return { erro: "Siga a ordem de assinatura da requisição." };
        }
        normalizada.assinaturas.push({
          papel: ref.papel,
          nome,
          re,
          imagem,
          operador: nome,
          data: nowLabel(),
          revisao: normalizada.revisao ?? 1,
          itens: (normalizada.itens || []).map(item => ({
            id: item.id,
            material: item.material,
            centroCusto: item.centroCusto,
            quantidade: item.qtdSolicitada
          }))
        });
        normalizada.versao = (normalizada.versao ?? 0) + 1;
        const pos = atual.requisicoes.findIndex(item => item.id === ref.reqId);
        if (pos >= 0) atual.requisicoes[pos] = normalizada;
        return {};
      });
      if (resultadoReq.erro) { erroAssinatura.textContent = resultadoReq.erro; return; }
      resetarEstadoAssinaturaGuia({ fechar: false });
      dialogAssinatura.close();
      if (typeof abrirOrigemRequisicao === "function") abrirOrigemRequisicao(ref.reqId);
      showAlert("Assinatura da Requisição registrada.", "ok");
      return;
    } finally {
      salvar.disabled = false;
    }
  }
  const resultado = await alterarEstadoDemo(atual => {
    const guia = atual.guias.find(g => g.id === ref.guiaId && g.nf === ref.nf);
    if (!guia) return { erro: "A Guia mudou. Feche e abra novamente." };
    const assinaturas = assinaturasDaGuia(guia);
    const registro = { nome, re, imagem, data: nowLabel() };
    if (ref.itemId) {
      const item = itensDaGuia(guia).find(linha => linha.id === ref.itemId);
      if (!item) return { erro: "O item selecionado não foi encontrado." };
      item.assinaturas ??= {};
      if (item.assinaturas[ref.papel]) return { erro: "Este item já possui assinatura." };
      item.assinaturas[ref.papel] = registro;
    } else {
      if (assinaturas[ref.papel]) return { erro: "Já existe uma assinatura deste perfil para a Guia. Reabra para consultá-la." };
      guia.assinaturas ??= {};
      guia.assinaturas[ref.papel] = registro;
    }
    return {};
  });
  salvar.disabled = false;
  if (resultado.erro) { erroAssinatura.textContent = resultado.erro; return; }
  resetarEstadoAssinaturaGuia({ fechar: false });
  dialogAssinatura.close();
  consultarOrigemGuia(state.guias.find(g => g.id === ref.guiaId));
  const painel = document.querySelector("#detalheGuia .painel-assinaturas");
  painel.tabIndex = -1;
  painel.focus();
  showAlert("Assinatura registrada na guia.", "ok");
};

// Expõe as rotinas usadas pelo app principal mesmo quando o navegador mantém
// os scripts em escopos globais separados.
window.assinaturasDaGuia = assinaturasDaGuia;
window.assinaturaTemDesenho = assinaturaTemDesenho;
window.papeisExigidosNaGuia = papeisExigidosNaGuia;
window.painelAssinaturasGuia = painelAssinaturasGuia;
window.assinaturasPorItemCompletas = assinaturasPorItemCompletas;
window.resetarEstadoAssinaturaGuia = resetarEstadoAssinaturaGuia;
window.abrirAssinaturaRequisicao = (req, papel) => {
  const normalizada = typeof requisicaoComItens === "function" ? requisicaoComItens(req) : req;
  if ((normalizada.assinaturas || []).some(item => item.papel === papel)) {
    showAlert("Esta assinatura já foi registrada e permanece preservada.", "info");
    return;
  }
  if (typeof proximoPapel === "function" && proximoPapel(normalizada) !== papel) {
    showAlert("Siga a ordem de assinatura da requisição.", "err");
    return;
  }
  const rotulo = (window.papeisRequisicao || []).find(([id]) => id === papel)?.[1] || papel;
  resetarEstadoAssinaturaGuia({ fechar: false });
  assinaturaEmEdicao = { reqId: normalizada.id, papel };
  document.getElementById("contextoAssinatura").textContent = `${normalizada.id} · ${rotulo} · solicitante: ${normalizada.solicitante || "não informado"}`;
  dialogAssinatura.showModal();
  nomeAssinatura.focus();
};
