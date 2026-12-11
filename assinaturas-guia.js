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
  const temItensDeSolicitantes = itens.some(item => !/almoxarifado/i.test(item.solicitante || ""));
  // Em guias mistas, o item próprio do Almoxarifado exige assinatura por item,
  // mas não elimina a assinatura do Almoxarife nos itens dos demais solicitantes.
  return temItensDeSolicitantes ? ["almoxarife", "solicitante"] : [];
}

function assinaturaPorItem(guia, item, papel) {
  return item?.assinaturas?.[papel] || null;
}

function nomeSolicitanteDoItem(item) {
  return item?.solicitante || "Não informado";
}

function assinaturasDosSolicitantes(guia) {
  const assinaturas = guia?.assinaturas?.solicitantes;
  return assinaturas && typeof assinaturas === "object" ? assinaturas : {};
}

function assinaturasDosAlmoxarifes(guia) {
  const assinaturas = guia?.assinaturas?.almoxarifes;
  return assinaturas && typeof assinaturas === "object" ? assinaturas : {};
}

function assinaturaDaViaBalanca(guia, assinatura) {
  if (!assinatura) return false;
  const assinaturasDaBalanca = [
    guia?.envioBalanca?.assinaturaBalanca
  ].filter(Boolean);
  return assinaturasDaBalanca.some(registro => registro === assinatura || (
    registro.nome === assinatura.nome && String(registro.re || "") === String(assinatura.re || "") &&
    registro.data === assinatura.data && registro.imagem === assinatura.imagem
  ));
}

function assinaturaDoAlmoxarife(guia, pessoa) {
  const porPessoa = assinaturasDosAlmoxarifes(guia)[pessoa];
  if (porPessoa) {
    // No contexto ativo, uma assinatura antiga só vale se estiver vinculada
    // a algum item ainda pendente desse contexto. Assim, ao trocar para
    // outro solicitante, o botão volta a permitir uma nova assinatura.
    if (guia?.__solicitanteAtivo === pessoa) {
      const pendentes = itensDaGuia(guia).filter(item =>
        !item.entregaGuia && nomeSolicitanteDoItem(item) === pessoa);
      const idsVinculados = Array.isArray(porPessoa.itemIds) ? porPessoa.itemIds : [];
      if (!idsVinculados.length || !pendentes.some(item => idsVinculados.includes(item.id))) return null;
    }
    return porPessoa;
  }
  const pessoas = [...new Set(itensDaGuia(guia).filter(item => !/almoxarifado/i.test(item.solicitante || "")).map(nomeSolicitanteDoItem))];
  if (guia?.__solicitanteAtivo === pessoa) return null;
  return pessoas.length === 1 && pessoa === pessoas[0] ? guia?.assinaturas?.almoxarife || null : null;
}

function assinaturaDoSolicitante(guia, pessoa) {
  const porPessoa = assinaturasDosSolicitantes(guia)[pessoa];
  if (porPessoa) return assinaturaDaViaBalanca(guia, porPessoa) ? null : porPessoa;
  // Compatibilidade: uma guia antiga com uma única assinatura geral pode
  // continuar sendo consultada enquanto novas assinaturas usam o mapa por pessoa.
  const pessoas = [...new Set(itensDaGuia(guia).filter(item => !/almoxarifado/i.test(item.solicitante || "")).map(nomeSolicitanteDoItem))];
  const assinaturaLegada = guia?.assinaturas?.solicitante || null;
  if (assinaturaDaViaBalanca(guia, assinaturaLegada)) return null;
  return pessoas.length === 1 && pessoa === pessoas[0] ? assinaturaLegada : null;
}

// PNG desenhado pelo canvas e SVG de assinatura simulada são exibidos; o PNG 1x1 antigo continua sendo apenas marcador.
function assinaturaTemDesenho(registro) {
  return typeof registro?.imagem === "string" && (
    (registro.imagem.startsWith("data:image/png;base64,") && registro.imagem.length > 300) ||
    registro.imagem.startsWith("data:image/svg+xml")
  );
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

function assinaturaCompartilhadaAlmoxarifado(guia, item, indice) {
  const copiaBalanca = guia?.envioBalanca?.guiaAssinada;
  const itensCopia = itensDaGuia(copiaBalanca || {});
  const itemCopia = itensCopia.find(copia => copia.id && copia.id === item.id) ||
    itensCopia.find(copia => copia.material === item.material) ||
    itensCopia[indice];
  const registroViaPorItem = (guia?.segundaVia?.assinaturasAlmoxarifadoPorItem || [])
    .find(registro => (registro.itemId && registro.itemId === item.id) || registro.material === item.material)?.assinatura;
  const registroCopiaPorItem = (copiaBalanca?.segundaVia?.assinaturasAlmoxarifadoPorItem || [])
    .find(registro => (registro.itemId && registro.itemId === item.id) || registro.material === item.material)?.assinatura;
  const candidatas = [
    item?.assinaturas?.almoxarifeConferencia,
    itemCopia?.assinaturas?.almoxarifeConferencia,
    item?.assinaturas?.almoxarife,
    itemCopia?.assinaturas?.almoxarife,
    registroViaPorItem,
    registroCopiaPorItem,
    guia?.segundaVia?.assinaturaAlmoxarifado,
    copiaBalanca?.segundaVia?.assinaturaAlmoxarifado
  ];
  return candidatas.find(registro =>
    registro && /^\\d{4,10}$/.test(String(registro.re || "")) && assinaturaTemDesenho(registro)) || null;
}

function painelAssinaturasGuia(guia) {
  const painel = document.createElement("section");
  painel.className = "painel-assinaturas";
  const titulo = document.createElement("h3");
  titulo.textContent = "Assinaturas da guia";
  painel.append(titulo);
  const resumo = document.createElement("p");
  const pessoasNaoAlmox = [...new Set(itensDaGuia(guia).filter(item => !/almoxarifado/i.test(item.solicitante || "")).map(nomeSolicitanteDoItem))];
  resumo.textContent = itensDaGuia(guia).some(item => /almoxarifado/i.test(item.solicitante || ""))
    ? (pessoasNaoAlmox.length > 1
      ? "Itens do Almoxarifado são selecionados e assinados um por vez. Cada outro solicitante assina somente os próprios itens."
      : "Itens do Almoxarifado são selecionados e assinados um por vez. O outro solicitante assina os próprios itens.")
    : pessoasNaoAlmox.length > 1
      ? "Cada solicitante assina somente os próprios itens. Depois de uma entrega, os demais solicitantes continuam livres para assinar."
      : "Uma assinatura do solicitante vale para todos os seus itens selecionados nesta Guia.";
  painel.append(resumo);
  if (guia.__bloquearAssinaturaSemRecebimento) {
    const aviso = document.createElement("p");
    aviso.className = "assinaturas-aguardando-recebimento";
    aviso.setAttribute("role", "status");
    aviso.textContent = "Confirme o recebimento de todos os materiais da Guia para liberar as assinaturas.";
    painel.append(aviso);
    return painel;
  }
  const papeis = document.createElement("div");
  papeis.className = "papeis-assinatura";
  const solicitanteAtivo = guia.__solicitanteAtivo || "";
  const somenteHistorico = !solicitanteAtivo && (typeof guiaConcluida === "function"
    ? guiaConcluida(guia)
    : itensDaGuia(guia).length > 0 && itensDaGuia(guia).every(item => Boolean(item.entregaGuia)));
  if (!solicitanteAtivo && !somenteHistorico && !guia.__almoxItemSelecionado) {
    const aviso = document.createElement("p");
    aviso.className = "assinaturas-ocultas-sem-filtro";
    aviso.textContent = "O Almoxarife pode assinar os itens pendentes por solicitante abaixo. Selecione uma pessoa no filtro para exibir a assinatura dela e preparar a entrega.";
    painel.append(aviso);
  }
  if (somenteHistorico) {
    const aviso = document.createElement("p");
    aviso.className = "assinaturas-historico-guia";
    aviso.textContent = "Assinaturas históricas das entregas desta Guia.";
    painel.append(aviso);
  }
  const assinaturas = assinaturasDaGuia(guia);
  const itensDaVia = itensDaGuia(guia);
  const somenteAlmoxarifado = itensDaVia.length > 0 &&
    itensDaVia.every(item => /almoxarifado/i.test(item.solicitante || ""));
  const itensAlmox = itensDaVia.filter(item => /almoxarifado/i.test(item.solicitante || ""));
  for (const [indice, item] of itensAlmox.entries()) {
    const registro = document.createElement("div");
    registro.className = "registro-assinatura assinatura-por-item";
    const rotulo = document.createElement("strong");
    rotulo.textContent = `${item.material} · ${item.qtd}`;
    const assinaturaCompartilhada = somenteAlmoxarifado
      ? assinaturaCompartilhadaAlmoxarifado(guia, item, indice)
      : null;
    const ass = assinaturaCompartilhada || assinaturaPorItem(guia, item, "almoxarife");
    if (somenteHistorico && !ass && !somenteAlmoxarifado) continue;
    const info = document.createElement("p");
    info.textContent = ass
      ? assinaturaCompartilhada
        ? `Conferência do Almoxarifado · ${ass.nome} · RE ${ass.re} · ${ass.data} · assinatura válida nas duas vias`
        : `Almoxarife · ${ass.nome} · RE ${ass.re} · ${ass.data}`
      : somenteAlmoxarifado
        ? "Assinatura da conferência não localizada nas vias"
        : "Assinatura do item pendente";
    registro.append(rotulo, info);
    if (assinaturaTemDesenho(ass)) {
      const imagem = document.createElement("img"); imagem.src = ass.imagem; imagem.alt = "Assinatura do Almoxarifado para o item " + item.material; registro.append(imagem);
    } else if (ass) {
      const aviso = document.createElement("span");
      aviso.textContent = "Assinatura  registrada (desenho não disponível nesta massa antiga)";
      registro.append(aviso);
    } else if (!ass && !somenteHistorico && !somenteAlmoxarifado) {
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
    if (papel === "almoxarife") {
      const pessoas = [...new Set(itensDaGuia(guia).filter(item => !/almoxarifado/i.test(item.solicitante || "")).map(nomeSolicitanteDoItem))];
      if (pessoas.length > 0) {
        for (const pessoa of pessoas) {
          const registro = document.createElement("div");
          registro.className = "registro-assinatura assinatura-por-solicitante";
          const cabecalho = document.createElement("strong");
          const ativo = guia.__solicitanteAtivo === pessoa;
          cabecalho.textContent = "Almoxarife · " + pessoa + (ativo ? " · contexto atual" : " · histórico");
          const ass = assinaturaDoAlmoxarife(guia, pessoa);
          if (somenteHistorico && !ass) continue;
          const info = document.createElement("p");
          info.textContent = ass
            ? [ass.nome, ass.re ? "RE " + ass.re : "RE pendente", ass.data].filter(Boolean).join(" · ")
            : (ativo ? "Pendente — nome, RE e assinatura em branco para este solicitante" : "Pendente — nova assinatura necessária");
          registro.append(cabecalho, info);
          if (ass && assinaturaTemDesenho(ass)) {
            const imagem = document.createElement("img"); imagem.src = ass.imagem; imagem.alt = "Assinatura do Almoxarife para " + pessoa; registro.append(imagem);
          } else if (ass) {
            const aviso = document.createElement("span"); aviso.textContent = "Assinatura registrada (desenho não disponível nesta massa antiga)"; registro.append(aviso);
          } else if (!somenteHistorico) {
            const botao = document.createElement("button");
            botao.type = "button"; botao.className = "btn btn-secondary btn-sm";
            botao.textContent = "Assinar com caneta digital · almoxarife · " + pessoa;
            botao.setAttribute("aria-label", `Clique aqui para assinar como Almoxarife para ${pessoa}`);
            botao.addEventListener("click", () => {
              assinaturaEmEdicao = { guiaId: guia.id, nf: guia.nf, papel: "almoxarife", pessoa };
              document.getElementById("contextoAssinatura").textContent = `${guia.id} · Almoxarife · ${pessoa} · itens pendentes dessa pessoa`;
              nomeAssinatura.value = ""; reAssinatura.value = ""; limparTracoGuia(); dialogAssinatura.showModal(); nomeAssinatura.focus();
            });
            registro.append(botao);
          }
          papeis.append(registro);
        }
        continue;
      }
    }
    if (papel === "solicitante") {
      const pessoas = [...new Set(itensDaGuia(guia).filter(item => !/almoxarifado/i.test(item.solicitante || "")).map(nomeSolicitanteDoItem))];
      for (const pessoa of pessoas) {
        const registro = document.createElement("div");
        registro.className = "registro-assinatura assinatura-por-solicitante";
        const cabecalho = document.createElement("strong");
        cabecalho.textContent = "Solicitante · " + pessoa;
        const ass = assinaturaDoSolicitante(guia, pessoa);
        if (somenteHistorico && !ass) continue;
        const info = document.createElement("p");
        info.textContent = ass ? [ass.nome, ass.re ? "RE " + ass.re : "RE pendente", ass.data].filter(Boolean).join(" · ") : "Pendente — esta pessoa ainda pode assinar";
        registro.append(cabecalho, info);
        if (ass) {
          if (assinaturaTemDesenho(ass)) {
            const imagem = document.createElement("img");
            imagem.src = ass.imagem; imagem.alt = "Assinatura de " + ass.nome + " como Solicitante " + pessoa; registro.append(imagem);
          } else {
            const aviso = document.createElement("span"); aviso.textContent = "Assinatura registrada (desenho não disponível nesta massa antiga)"; registro.append(aviso);
          }
        } else if (!somenteHistorico) {
          const botao = document.createElement("button");
          botao.type = "button"; botao.className = "btn btn-secondary btn-sm";
          botao.textContent = "Assinar com caneta digital · " + pessoa;
          botao.setAttribute("aria-label", `Clique aqui para assinar como ${pessoa}`);
          botao.addEventListener("click", () => {
            assinaturaEmEdicao = { guiaId: guia.id, nf: guia.nf, papel: "solicitante", pessoa };
            document.getElementById("contextoAssinatura").textContent = `${guia.id} · Solicitante · ${pessoa} · itens pendentes dessa pessoa`;
            nomeAssinatura.value = ""; reAssinatura.value = ""; limparTracoGuia(); dialogAssinatura.showModal(); nomeAssinatura.focus();
          });
          registro.append(botao);
        }
        papeis.append(registro);
      }
      continue;
    }
      const rotulo = papeisAssinaturaGuia[papel];
    const registro = document.createElement("div");
      registro.className = "registro-assinatura";
      const cabecalho = document.createElement("strong");
      cabecalho.textContent = rotulo;
      const info = document.createElement("p");
      const ass = assinaturas[papel];
      if (somenteHistorico && !ass) continue;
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
  temTracoGuia = false;
  tintaGuia.clearRect(0, 0, telaTraco.width, telaTraco.height);
  tintaGuia.fillStyle = "#ffffff";
  tintaGuia.fillRect(0, 0, telaTraco.width, telaTraco.height);
  erroAssinatura.textContent = "";
}

function resetarContextoAssinatura() {
  // Troca de solicitante nunca reutiliza nome, RE ou desenho do contexto
  // anterior. O registro já salvo permanece no histórico por pessoa.
  if (dialogAssinatura?.open) dialogAssinatura.close();
  assinaturaEmEdicao = null;
  nomeAssinatura.value = "";
  reAssinatura.value = "";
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
dialogAssinatura.onclose = () => { assinaturaEmEdicao = null; };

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
  if (ref.conferenciaGuia) {
    const resultadoConferencia = await alterarEstadoDemo(atual => {
      const guia = atual.guias.find(item => item.id === ref.guiaId && item.nf === ref.nf);
      if (!guia || guia.conferenciaAlmoxarifado?.finalizadaEm) return { erro: "A etapa de conferência foi finalizada ou a Guia não está disponível." };
      garantirItensDaGuia(guia);
      const item = itensDaGuia(guia).find(linha => linha.id === ref.itemId);
      if (!item || !itemRecebido(guia, item)) return { erro: "Confirme o recebimento deste material antes de assinar a conferência." };
      item.assinaturas ??= {};
      if (item.assinaturas.almoxarifeConferencia) return { erro: "A conferência deste material já foi assinada." };
      const data = nowLabel();
      item.assinaturas.almoxarifeConferencia = { nome, re, imagem, data };
      guia.segundaVia ??= { guiaId: guia.id, viasIguais: true, viaBalanca: "1ª via · Balança", viaOperacional: "2ª via · Almoxarifado" };
      guia.segundaVia.historico ??= [];
      guia.segundaVia.historico.push({ evento: `Conferência assinada · ${item.material}`, responsavel: nome, re, data });
      return {};
    });
    salvar.disabled = false;
    if (resultadoConferencia.erro) { erroAssinatura.textContent = resultadoConferencia.erro; return; }
    dialogAssinatura.close();
    window.__atualizarGuiaAberta?.();
    showAlert("Assinatura da conferência registrada para este material.", "ok");
    return;
  }
  if (ref.reqId) {
    const resultadoReq = await alterarEstadoDemo(atual => {
      const req = atual.requisicoes.find(item => item.id === ref.reqId);
      if (!req) return { erro: "A Requisição mudou. Feche e abra novamente." };
      req.assinaturas ??= [];
      if (req.assinaturas.some(item => item.papel === ref.papel && item.revisao === req.revisao)) {
        return { erro: "Esta assinatura já foi registrada para a revisão atual." };
      }
      req.assinaturas.push({ papel: ref.papel, nome, re, imagem, operador: nome, data: nowLabel(), revisao: req.revisao,
        itens: (req.itens || []).map(item => ({ material: item.material, centroCusto: item.centroCusto, quantidade: item.qtdSolicitada })) });
      return {};
    });
    salvar.disabled = false;
    if (resultadoReq.erro) { erroAssinatura.textContent = resultadoReq.erro; return; }
    dialogAssinatura.close();
    if (typeof abrirOrigemRequisicao === "function") abrirOrigemRequisicao(ref.reqId);
    showAlert("Assinatura da Requisição registrada.", "ok");
    return;
  }
  const resultado = await alterarEstadoDemo(atual => {
    const guia = atual.guias.find(g => g.id === ref.guiaId && g.nf === ref.nf);
    if (!guia) return { erro: "A Guia mudou. Feche e abra novamente." };
    garantirItensDaGuia(guia);
    const assinaturas = assinaturasDaGuia(guia);
    const registro = { nome, re, imagem, data: nowLabel() };
    if (ref.itemId) {
      const item = itensDaGuia(guia).find(linha => linha.id === ref.itemId);
      if (!item) return { erro: "O item selecionado não foi encontrado." };
      item.assinaturas ??= {};
      if (item.assinaturas[ref.papel]) return { erro: "Este item já possui assinatura." };
      item.assinaturas[ref.papel] = registro;
      // Materiais pertencentes ao Almoxarifado encerram a conferência
      // individual no momento da assinatura, mesmo que a entrega dos demais
      // solicitantes da mesma Guia continue pendente.
      if (ref.papel === "almoxarife" && /almoxarifado/i.test(item.solicitante || "")) {
        item.almoxarifadoFinalizadoEm = registro.data;
        item.almoxarifadoFinalizado = true;
        item.almoxarifadoFinalizadoPor = { nome, re, data: registro.data };
      }
    } else if (ref.papel === "solicitante" && ref.pessoa) {
      guia.assinaturas ??= {};
      guia.assinaturas.solicitantes ??= {};
      const assinaturaSolicitanteExistente = guia.assinaturas.solicitantes[ref.pessoa];
      if (assinaturaSolicitanteExistente && !assinaturaDaViaBalanca(guia, assinaturaSolicitanteExistente)) {
        return { erro: "Este solicitante já assinou a Guia." };
      }
      // Remove apenas o espelho legado da assinatura da via da Balança. O
      // registro original permanece na via secundária; a assinatura do
      // solicitante fica isolada no mapa por pessoa da 1ª via.
      if (assinaturaSolicitanteExistente) delete guia.assinaturas.solicitantes[ref.pessoa];
      if (assinaturaDaViaBalanca(guia, guia.assinaturas.solicitante)) delete guia.assinaturas.solicitante;
      guia.assinaturas.solicitantes[ref.pessoa] = registro;
    } else if (ref.papel === "almoxarife" && ref.pessoa) {
      guia.assinaturas ??= {};
      guia.assinaturas.almoxarifes ??= {};
      if (guia.assinaturas.almoxarifes[ref.pessoa]) return { erro: "O Almoxarife já assinou para este solicitante." };
      registro.itemIds = itensDaGuia(guia)
        .filter(item => !item.entregaGuia && nomeSolicitanteDoItem(item) === ref.pessoa)
        .map(item => item.id);
      guia.assinaturas.almoxarifes[ref.pessoa] = registro;
    } else {
      if (assinaturas[ref.papel]) return { erro: "Já existe uma assinatura deste perfil para a Guia. Reabra para consultá-la." };
      guia.assinaturas ??= {};
      guia.assinaturas[ref.papel] = registro;
    }
    // O envio automático é idempotente e só ocorre quando toda a Guia foi
    // recebida e cada item tem assinatura válida de conferência do Almoxarife.
    window.registrarEnvioGuiaAssinadaBalanca?.(guia);
    return {};
  });
  salvar.disabled = false;
  if (resultado.erro) { erroAssinatura.textContent = resultado.erro; return; }
  dialogAssinatura.close();
  // Atualiza o detalhe já aberto, preservando solicitante, itens marcados e
  // posição do fluxo. Só reabre a consulta como fallback para telas antigas.
  const atualizadaNaTela = window.__atualizarGuiaAberta?.();
  if (!atualizadaNaTela) consultarOrigemGuia(state.guias.find(g => g.id === ref.guiaId));
  const painel = document.querySelector("#detalheGuia .painel-assinaturas");
  painel?.focus({ preventScroll: true });
  showAlert("Assinatura registrada na guia.", "ok");
};

// Expõe as rotinas usadas pelo app principal mesmo quando o navegador mantém
// os scripts em escopos globais separados.
window.assinaturasDaGuia = assinaturasDaGuia;
window.assinaturaDoAlmoxarife = assinaturaDoAlmoxarife;
window.assinaturaDoSolicitante = assinaturaDoSolicitante;
window.assinaturaTemDesenho = assinaturaTemDesenho;
window.papeisExigidosNaGuia = papeisExigidosNaGuia;
window.painelAssinaturasGuia = painelAssinaturasGuia;
window.assinaturasPorItemCompletas = assinaturasPorItemCompletas;
window.resetarContextoAssinatura = resetarContextoAssinatura;
window.abrirAssinaturaRequisicao = (req, papel) => {
  const rotulo = (window.papeisRequisicao || []).find(([id]) => id === papel)?.[1] || papel;
  assinaturaEmEdicao = { reqId: req.id, papel };
  document.getElementById("contextoAssinatura").textContent = `${req.id} · ${rotulo} · solicitante: ${req.solicitante || "não informado"}`;
  nomeAssinatura.value = "";
  reAssinatura.value = "";
  limparTracoGuia();
  dialogAssinatura.showModal();
  nomeAssinatura.focus();
};
window.abrirAssinaturaConferenciaGuia = (guia, item) => {
  assinaturaEmEdicao = { guiaId: guia.id, nf: guia.nf, conferenciaGuia: true, itemId: item.id };
  document.getElementById("contextoAssinatura").textContent = `${guia.id} · ${item.material} · conferência do Almoxarifado`;
  nomeAssinatura.value = "";
  reAssinatura.value = "";
  limparTracoGuia();
  dialogAssinatura.showModal();
  nomeAssinatura.focus();
};
