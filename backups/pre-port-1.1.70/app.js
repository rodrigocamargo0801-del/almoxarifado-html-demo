const STORAGE_KEY = "almox_previa_fluxos_1_1";
const SNAPSHOT_KEY = STORAGE_KEY + "_snapshot";

// O catálogo acompanha o ZIP e também atende às guias salvas nas versões anteriores.
const cadastroMateriaisDemo = new Map([
  ["10001", { nome: "Luva Nitrílica ", setor: "Almoxarifado", endereco: "Corredor A · Estante 02 · Nível 3 · Caixa 04", qr: "QR-ALM-10001", foto: "assets/10001-luva-nitrilica-v2.png", validade: "2027-01-20" }],
  ["10002", { nome: "Óculos de Proteção", setor: "Almoxarifado", endereco: "Corredor B · Estante 01 · Nível 2 · Caixa 07", qr: "QR-ALM-10002", foto: "assets/10002-oculos-protecao-v2.png", validade: "2026-12-20" }],
  ["10003", { nome: "Parafuso Inox M8 ", setor: "Almoxarifado", endereco: "Corredor C · Gaveta 12 · Divisória 05", qr: "QR-ALM-10003", foto: "assets/10003-parafuso-inox-v2.png", validade: "2027-03-15" }]
  , ["10004", { nome: "Papel A4 75 g", setor: "Almoxarifado", endereco: "Corredor D · Estante 03 · Nível 1 · Caixa 02", qr: "QR-ALM-10004", foto: "assets/10004-papel-a4-v2.png", validade: "2028-01-10" }]
  , ["10005", { nome: "Caneta Esferográfica Azul", setor: "Almoxarifado", endereco: "Corredor D · Gaveta 04 · Divisória 02", qr: "QR-ALM-10005", foto: "assets/10005-caneta-azul-v2.png", validade: "2028-02-18" }]
  , ["10006", { nome: "Fita Isolante 20 m", setor: "Almoxarifado", endereco: "Corredor E · Estante 02 · Nível 2 · Caixa 06", qr: "QR-ALM-10006", foto: "assets/10006-fita-isolante-v2.png", validade: "2027-08-25" }]
  , ["10007", { nome: "Chave Phillips PH2", setor: "Almoxarifado", endereco: "Corredor E · Painel 01 · Gancho 08", qr: "QR-ALM-10007", foto: "assets/10007-chave-phillips-v2.png", validade: "2029-04-12" }]
  , ["10008", { nome: "Protetor Auricular Plug", setor: "Almoxarifado", endereco: "Corredor F · Estante 01 · Nível 2 · Caixa 03", qr: "QR-ALM-10008", foto: "assets/10008-protetor-auricular-v2.png", validade: "2027-11-30" }]
  , ["10009", { nome: "Capacete de Segurança", setor: "Almoxarifado", endereco: "Corredor F · Estante 04 · Nível 1 · Caixa 01", qr: "QR-ALM-10009", foto: "assets/10009-capacete-v2.png", validade: "2030-05-20" }]
  , ["10010", { nome: "Estilete Retrátil", setor: "Manutenção", foto: "assets/10010-estilete-v2.png" }]
  , ["10011", { nome: "Arruela Inox", setor: "Manutenção", foto: "assets/10011-arruela-v2.png" }]
  , ["10012", { nome: "Porca Sextavada", setor: "Manutenção", foto: "assets/10012-porca-v2.png" }]
  , ["10013", { nome: "Furadeira sem Bateria", setor: "Manutenção", foto: "assets/10013-furadeira-v2.png" }]
  , ["10014", { nome: "Colete Refletivo", setor: "Segurança", foto: "assets/10014-colete-v2.png" }]
]);

function enderecoEstoque(codigo) {
  return cadastroMateriaisDemo.get(codigo)?.endereco || "Endereço não cadastrado";
}

function qrEstoque(codigo) {
  return cadastroMateriaisDemo.get(codigo)?.qr || "QR-ALM-NÃO-CADASTRADO";
}

function normalizarEndereco(valor) {
  return String(valor || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
}

function conferirEnderecoControle(controle) {
  const caixa = controle.closest("[data-endereco-esperado]");
  const entrada = caixa?.querySelector("[data-leitura-endereco]");
  const resultado = caixa?.querySelector("[data-resultado-endereco]");
  if (!caixa || !entrada || !resultado) return;
  const leitura = normalizarEndereco(entrada.value);
  const correto = leitura === normalizarEndereco(caixa.dataset.qrEsperado) ||
    leitura === normalizarEndereco(caixa.dataset.enderecoEsperado);
  caixa.classList.toggle("conferencia-ok", correto);
  caixa.classList.toggle("conferencia-erro", !correto);
  resultado.textContent = correto ? "✓ QR confirmado: endereço compatível" : "✕ QR divergente do cadastro";
  resultado.setAttribute("aria-live", "polite");
}


// Pedidos fictícios usados pela Balança. O pedido é a origem do cadastro;
// a Guia só é criada depois que o operador seleciona os itens desejados.
const pedidosBalancaDemo = [
  {
    numero: "PED-001", nf: "NF-2026-005", fornecedor: "Fornecedor Aurora",
    pesoNF: "12,555", itens: [
      { id: "ped001-luva", material: "10001", qtd: 10, solicitante: "Solicitante Ipê" },
      { id: "ped001-oculos", material: "10002", qtd: 4, solicitante: "Solicitante Cedro" },
      { id: "ped001-parafuso", material: "10003", qtd: 8, solicitante: "Solicitante Ipê" }
    ]
  },
  {
    numero: "PED-002", nf: "NF-2026-006", fornecedor: "Fornecedor Horizonte",
    pesoNF: "3,200", itens: [
      { id: "ped002-luva", material: "10001", qtd: 3, solicitante: "Solicitante Ipê" },
      { id: "ped002-oculos", material: "10002", qtd: 2, solicitante: "Solicitante Ipê" }
    ]
  },
  {
    numero: "PED-003", nf: "NF-2026-007", fornecedor: "Fornecedor Cedro",
    pesoNF: "8,750", itens: [
      { id: "ped003-luva", material: "10001", qtd: 6, solicitante: "Solicitante Ipê" },
      { id: "ped003-oculos", material: "10002", qtd: 3, solicitante: "Solicitante Cedro" },
      { id: "ped003-parafuso", material: "10003", qtd: 12, solicitante: "Solicitante Araucária" }
    ]
  }
];

function createInitialState() {
  const itemParcial = {
    id: "linha-1", material: "10003", centroCusto: "CC-OFICINA",
    qtdSolicitada: 10, qtdEntregue: 4, qtdCancelada: 0
  };
  return {
    version: "LOCAL-1.1.54",
    createdAt: new Date().toISOString(),
    materiais: [
      { codigo: "10001", saldo: 50, reservado: 10, contagemFisica: 50, validade: "2027-01-20" },
      { codigo: "10002", saldo: 30, reservado: 4, contagemFisica: 30, validade: "2026-12-20" },
      { codigo: "10003", saldo: 119, reservado: 0, contagemFisica: 118, validade: "2027-03-15" },
      { codigo: "10004", saldo: 80, reservado: 12, contagemFisica: 80, validade: "2028-01-10" },
      { codigo: "10005", saldo: 120, reservado: 15, contagemFisica: 120, validade: "2028-02-18" },
      { codigo: "10006", saldo: 45, reservado: 6, contagemFisica: 45, validade: "2027-08-25" },
      { codigo: "10007", saldo: 24, reservado: 3, contagemFisica: 24, validade: "2029-04-12" },
      { codigo: "10008", saldo: 60, reservado: 8, contagemFisica: 60, validade: "2027-11-30" },
      { codigo: "10009", saldo: 18, reservado: 2, contagemFisica: 18, validade: "2030-05-20" }
    ].map((material) => ({ ...material, nome: cadastroMateriaisDemo.get(material.codigo).nome })),
    guias: [
      {
        id: "GUIA-001",
        nf: "NF-2026-001",
        fornecedor: "Fornecedor Aurora",
        material: "10001",
        solicitante: "Solicitante Ipê",
        qtd: 20,
        pesoNF: "12,555",
        pesoBalanca: "12,555",
        migoOk: true,
        miroOk: true,
        status: "Recebida",
        criadoEm: "2026-12-02 08:10", entregaGuiaEm: "2026-12-02 08:20",
        itens: [{ id: "guia001-luva", material: "10001", qtd: 20, solicitante: "Solicitante Ipê",
          entregaGuia: "2026-12-02 08:20", assinaturas: {
            almoxarife: { nome: "Almoxarife", re: "1001", data: "2026-12-02 08:15", imagem: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=" },
            solicitante: { nome: "Solicitante Ipê", re: "2001", data: "2026-12-02 08:16", imagem: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=" }
          } }]
      },
      {
        id: "GUIA-002", nf: "NF-2026-002", fornecedor: "Fornecedor Aurora",
        material: "10003", qtd: 8, pesoNF: "2,400", pesoBalanca: "2,400",
        solicitante: "Solicitante Cedro",
        migoOk: true, miroOk: true, status: "Aguardando Chegada", criadoEm: "2026-12-02 10:00"
      },
      {
        id: "GUIA-003", nf: "NF-2026-003", fornecedor: "Fornecedor Horizonte",
        solicitante: "Solicitante Ipê", pesoNF: "3,200", pesoBalanca: "3,200",
        migoOk: true, miroOk: true, status: "Aguardando Chegada", criadoEm: "2026-12-04 08:30",
        itens: [
          { id: "guia003-luva", material: "10001", qtd: 3, solicitante: "Solicitante Ipê" },
          { id: "guia003-oculos", material: "10002", qtd: 2, solicitante: "Solicitante Ipê" },
          { id: "guia003-avental", material: "10003", qtd: 1, solicitante: "Solicitante Cedro" }
        ]
      }
      ,{
        id: "GUIA-004-ALMOX", nf: "NF-2026-008", fornecedor: "Fornecedor Almoxarifado ",
        solicitante: "Almoxarifado", pesoNF: "4,100", pesoBalanca: "4,100",
        migoOk: true, miroOk: true, status: "Aguardando Chegada", criadoEm: "2026-12-04 09:10",
        itens: [
          { id: "guia004-almox-luva", material: "10001", qtd: 2, solicitante: "Almoxarifado", setor: "Almoxarifado" },
          { id: "guia004-cedro-oculos", material: "10002", qtd: 1, solicitante: "Solicitante Cedro", setor: "Manutenção" }
        ]
      }
    ],
    requisicoes: [
      {
        id: "REQ-001",
        solicitante: "Solicitante Ipê", re: "2001", criador: "Operador A", centroCusto: "CC-OFICINA",
        setor: "Oficina",
        versao: 1, revisao: 1, itens: [itemParcial],
        assinaturas: papeisRequisicao.map(([papel], indice) => ({
          papel, operador: "Operador A", revisao: 1, data: "2026-12-02 09:1" + indice,
          itens: [{ material: itemParcial.material, centroCusto: itemParcial.centroCusto, quantidade: 10 }]
        })),
        entregas: [{ id: "REQ-001-ENT-1", operador: "Operador A", data: "2026-12-02 09:12",
          revisao: 1, conferirEm: "03/12/2026", itens: [{ id: "linha-1", material: itemParcial.material, quantidade: 4 }] }],
        historico: [],
        obs: "Retirada parcial de teste",
        criadoEm: "2026-12-02 09:00"
      },
      {
        id: "REQ-002",
        solicitante: "Técnico", re: "2002", criador: "Operador A", revisao: 1, versao: 0,
        setor: "Manutenção",
        itens: [
          { id: "linha-1", material: "10002", centroCusto: "CC-OFICINA", qtdSolicitada: 4, qtdEntregue: 0, qtdCancelada: 0 },
          { id: "linha-2", material: "10001", centroCusto: "CC-OFICINA", qtdSolicitada: 4, qtdEntregue: 0, qtdCancelada: 0 }
        ],
        assinaturas: [], entregas: [], historico: [],
        obs: "",
        criadoEm: "2026-12-02 09:30"
      },
      {
        id: "REQ-003", solicitante: "Solicitante Cedro", re: "2003", criador: "Operador A",
        setor: "Manutenção", revisao: 1, versao: 1,
        itens: [{ id: "linha-1", material: "10003", centroCusto: "CC-MANUT", qtdSolicitada: 1, qtdEntregue: 1, qtdCancelada: 0 }],
        assinaturas: papeisRequisicao.map(([papel], indice) => ({ papel, operador: "Operador A", revisao: 1,
          data: "2026-12-02 10:0" + indice, itens: [{ material: "10003", centroCusto: "CC-MANUT", quantidade: 1 }] })),
        entregas: [{ id: "REQ-003-ENT-1", operador: "Operador A", data: "2026-12-02 10:04", revisao: 1,
          conferirEm: "03/12/2026", itens: [{ id: "linha-1", material: "10003", quantidade: 1 }] }],
        historico: [{ tipo: "Entrega confirmada", operador: "Operador A", data: "2026-12-02 10:04", revisao: 1 }],
        obs: "Entrega concluída de teste", criadoEm: "2026-12-02 10:00"
      }
    ],
    movimentacoes: [
      {
        id: "MOV-003", dataHora: "2026-12-02 10:00", tipo: "ENTRADA",
        material: "10003", qtd: 8, origem: "GUIA-002", itemId: "linha-1",
        nf: "NF-2026-002", obs: "Cadastro da NF na Balança"
      },
      {
        id: "MOV-001",
        dataHora: "2026-12-02 08:10",
        tipo: "ENTRADA",
        material: "10001",
        qtd: 20,
        origem: "GUIA-001",
        nf: "NF-2026-001",
        obs: "Entrada vinculada à Guia"
      },
      {
        id: "MOV-002",
        dataHora: "2026-12-02 09:12",
        tipo: "SAIDA",
        material: "10001",
        qtd: 4,
        origem: "REQ-001",
        responsavel: "Solicitante Ipê",
        entregaId: "REQ-001-ENT-1", itemId: "linha-1", centroCusto: "CC-OFICINA",
        obs: "Entrega parcial inicial"
      },
      {
        id: "MOV-004", dataHora: "2026-12-02 10:04", tipo: "SAIDA", material: "10003", qtd: 1,
        origem: "REQ-003", responsavel: "Solicitante Cedro", entregaId: "REQ-003-ENT-1",
        itemId: "linha-1", centroCusto: "CC-MANUT", obs: "Entrega concluída"
      }
    ]
  };
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const salvo = limparMarcaInterna(JSON.parse(raw));
      const reHistorico = { "REQ-001": "2001", "REQ-002": "2002", "REQ-003": "2003", "REQ-004": "2004" };
      let corrigido = false;
      for (const req of salvo.requisicoes || []) {
        if (!req.re && reHistorico[req.id]) { req.re = reHistorico[req.id]; corrigido = true; }
      }
      for (const material of salvo.materiais || []) {
        const cadastro = cadastroMateriaisDemo.get(material.codigo);
        if (!material.validade && cadastro?.validade) { material.validade = cadastro.validade; corrigido = true; }
      }
      if (corrigido) localStorage.setItem(STORAGE_KEY, JSON.stringify(salvo));
      const migrouMassa = garantirMassaCinquenta(salvo);
      const migrouMateriais = garantirMassaDiversificada(salvo);
      const migrouReq001Parafuso = garantirReq001ComParafuso(salvo);
      const migrouMisturaFotos = garantirMisturaMateriais(salvo);
      const migrouAssinaturasReq = garantirAssinaturasFicticiasRequisicoes(salvo);
      const migrouAssinaturasGuia = garantirGuiasComAssinaturaFicticia(salvo);
      const migrouAbertas = garantirRequisicoesAbertasPendentes(salvo);
      const alinhouCatalogo = alinharRegistrosAoCatalogo(salvo);
      if (migrouMassa || migrouMateriais || migrouReq001Parafuso || migrouMisturaFotos || migrouAssinaturasReq || migrouAssinaturasGuia || migrouAbertas || alinhouCatalogo || salvo.version !== "LOCAL-1.1.70") { salvo.version = "LOCAL-1.1.70"; localStorage.setItem(STORAGE_KEY, JSON.stringify(salvo)); }
      return salvo;
    }
  } catch (e) {}
  const inicial = createInitialState();
  garantirMassaCinquenta(inicial);
  garantirMassaDiversificada(inicial);
  garantirReq001ComParafuso(inicial);
  garantirMisturaMateriais(inicial);
  garantirAssinaturasFicticiasRequisicoes(inicial);
  garantirGuiasComAssinaturaFicticia(inicial);
  garantirRequisicoesAbertasPendentes(inicial);
  alinharRegistrosAoCatalogo(inicial);
  return inicial;
}

function limparMarcaInterna(valor) {
  if (typeof valor === "string") {
    const codigosMateriais = { "MAT-QA-001": "10001", "MAT-QA-002": "10002", "MAT-QA-003": "10003" };
    if (codigosMateriais[valor]) return codigosMateriais[valor];
    return valor.replace(/-DEMO(?=-|\b)/g, "").replace(/\bDEMO-/g, "").replace(/\bDEMO\b/g, "").replace(/\s{2,}/g, " ").trim();
  }
  if (Array.isArray(valor)) return valor.map(limparMarcaInterna);
  if (valor && typeof valor === "object") return Object.fromEntries(Object.entries(valor).map(([chave, item]) => [chave, limparMarcaInterna(item)]));
  return valor;
}

function assinaturaDemoImagem(papel, nome) {
  const cor = papel === "aprovador" ? "#1f4d8f" : papel === "almoxarife" ? "#9b2c2c" : "#17623b";
  const texto = String(nome || "Assinatura DEMO").replace(/[<>&\"']/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="200" viewBox="0 0 640 200"><rect width="640" height="200" fill="white"/><path d="M35 132 C90 55 105 160 155 105 S245 80 285 125 S365 165 410 90 S485 65 535 120 S580 145 610 85" fill="none" stroke="${cor}" stroke-width="7" stroke-linecap="round"/><text x="35" y="178" font-family="cursive" font-size="20" fill="${cor}">${texto}</text></svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

function garantirAssinaturasFicticiasRequisicoes(atual) {
  let mudou = false;
  for (const req of atual.requisicoes || []) {
    const normalizada = requisicaoComItens(req);
    if (reqEmAberto(normalizada)) continue;
    for (const assinatura of req.assinaturas || []) {
      const dados = assinatura.papel === "aprovador"
        ? { nome: "Fernanda Souza", re: "3101" }
        : assinatura.papel === "almoxarife"
          ? { nome: "João Alves", re: "1001" }
          : { nome: req.solicitante || "Carlos Oliveira", re: req.re || "2001" };
      if (!assinatura.nome) { assinatura.nome = dados.nome; mudou = true; }
      if (!assinatura.re) { assinatura.re = dados.re; mudou = true; }
      if (!assinatura.imagem) {
        assinatura.imagem = assinaturaDemoImagem(assinatura.papel, assinatura.nome || assinatura.operador);
        assinatura.simulada = true;
        mudou = true;
      }
    }
  }
  return mudou;
}

function garantirReq001ComParafuso(atual) {
  const req = (atual.requisicoes || []).find((registro) => registro.id === "REQ-001");
  if (!req) return false;
  let mudou = !req.__fixReq001Parafuso;
  for (const item of req.itens || []) {
    if (item.material !== "10003") { item.material = "10003"; mudou = true; }
  }
  for (const assinatura of req.assinaturas || []) {
    for (const item of assinatura.itens || []) {
      if (item.material !== "10003") { item.material = "10003"; mudou = true; }
    }
  }
  for (const entrega of req.entregas || []) {
    for (const item of entrega.itens || []) {
      if (item.material !== "10003") { item.material = "10003"; mudou = true; }
    }
  }
  for (const movimento of atual.movimentacoes || []) {
    if (movimento.origem === "REQ-001" && movimento.material !== "10003") {
      movimento.material = "10003";
      mudou = true;
    }
  }
  if (req.obs && !/parafuso inox m8/i.test(req.obs)) {
    req.obs = "Retirada parcial de teste · Parafuso Inox M8";
    mudou = true;
  }
  req.__fixReq001Parafuso = true;
  return mudou;
}

function garantirMisturaMateriais(atual) {
  if (atual.__misturaFotos167) return false;
  const reqOrdem = ["10003", "10006", "10001", "10008", "10004", "10007", "10002", "10009", "10005"];
  const guiaOrdem = ["10004", "10007", "10002", "10009", "10005", "10003", "10008", "10001", "10006"];
  const aplicar = (registro, codigo, itemIndex) => {
    const item = registro.itens?.[itemIndex];
    if (item) item.material = codigo;
    (registro.assinaturas || []).forEach((assinatura) => {
      const linha = assinatura.itens?.[itemIndex];
      if (linha) linha.material = codigo;
    });
    (registro.entregas || []).forEach((entrega) => {
      const linha = entrega.itens?.find((entregaItem) => entregaItem.id === item?.id) || entrega.itens?.[itemIndex];
      if (linha) linha.material = codigo;
    });
  };
  (atual.requisicoes || []).forEach((req, indice) => {
    (req.itens || []).forEach((item, itemIndex) => {
      const codigo = req.id === "REQ-001" ? "10003" : reqOrdem[(indice + itemIndex) % reqOrdem.length];
      aplicar(req, codigo, itemIndex);
    });
  });
  (atual.guias || []).forEach((guia, indice) => {
    (guia.itens || []).forEach((item, itemIndex) => {
      const codigo = guia.id === "GUIA-003" && itemIndex === 2
        ? "10003"
        : guiaOrdem[(indice + itemIndex) % guiaOrdem.length];
      item.material = codigo;
      if (guia.itens?.[0]) guia.material = guia.itens[0].material;
    });
  });
  (atual.movimentacoes || []).forEach((movimento) => {
    const origem = movimento.tipo === "ENTRADA"
      ? (atual.guias || []).find((guia) => guia.id === movimento.origem)
      : (atual.requisicoes || []).find((req) => req.id === movimento.origem);
    const itens = origem?.itens || [];
    const item = itens.find((linha) => linha.id === movimento.itemId) || itens[0];
    if (item?.material) movimento.material = item.material;
  });
  atual.__misturaFotos167 = true;
  return true;
}

function garantirGuiasComAssinaturaFicticia(atual) {
  let mudou = false;
  for (const guia of atual.guias || []) {
    if (!guiaConcluida(guia)) continue;
    for (const item of itensDaGuia(guia)) {
      for (const [papel, assinatura] of Object.entries(item.assinaturas || {})) {
        const nome = papel === "almoxarife" ? "João Alves" : (item.solicitante || "Carlos Oliveira");
        if (assinatura.nome !== nome) { assinatura.nome = nome; mudou = true; }
        if (!assinatura.re) { assinatura.re = papel === "almoxarife" ? "1001" : "2001"; mudou = true; }
        if (!assinatura.imagem || !assinaturaTemDesenho(assinatura)) {
          assinatura.imagem = assinaturaDemoImagem(papel, assinatura.nome);
          assinatura.simulada = true;
          mudou = true;
        }
      }
    }
  }
  return mudou;
}

function garantirRequisicoesAbertasPendentes(atual) {
  if (atual.__abertasPendentesAplicado) return false;
  // A migração antiga limpava assinaturas de requisições abertas no primeiro
  // carregamento. Em uma recarga isso destruía assinaturas válidas e os
  // snapshots da revisão original. A marca agora só registra que o esquema
  // foi visto; os dados existentes permanecem intactos.
  atual.__abertasPendentesAplicado = true;
  return true;
}

function garantirMassaCinquenta(atual) {
  const solicitantes = [["Solicitante Ipê", "2001", "Oficina", "CC-OFICINA"], ["Solicitante Cedro", "2002", "Manutenção", "CC-MANUT"], ["Solicitante Araucária", "2003", "Elétrica", "CC-ELETRICA"], ["Solicitante Horizonte", "2004", "Obras", "CC-OBRAS"], ["Almoxarifado", "1001", "Almoxarifado", "CC-ALMOX"]];
  const materiais = ["10001", "10002", "10003", "10004", "10005", "10006", "10007", "10008", "10009", "10010", "10011", "10012", "10013", "10014"];
  const fornecedores = ["Fornecedor Aurora", "Fornecedor Horizonte", "Fornecedor Cedro", "Fornecedor Pinheiro", "Fornecedor Vale"];
  const agora = "2026-12-05 09:00";
  let mudou = false;
  const concluida = (guia) => itensDaGuia(guia).every((item) => Boolean(item.entregaGuia || guia.entregaGuia));
  for (let indice = atual.guias.length + 1; atual.guias.length < 50; indice++) {
    const numero = String(indice).padStart(3, "0");
    const entregue = atual.guias.filter(concluida).length < 25;
    const pessoa = solicitantes[(indice - 1) % solicitantes.length];
    const material = materiais[(indice - 1) % materiais.length];
    const material2 = indice % 3 === 0 ? materiais[indice % materiais.length] : null;
    const fornecedor = fornecedores[(indice - 1) % fornecedores.length];
    const itens = [{ id: `guia-${numero}-1`, material, qtd: (indice % 7) + 1, solicitante: pessoa[0], setor: pessoa[2] }];
    if (material2 && material2 !== material) itens.push({ id: `guia-${numero}-2`, material: material2, qtd: (indice % 4) + 1, solicitante: solicitantes[indice % solicitantes.length][0], setor: solicitantes[indice % solicitantes.length][2] });
    if (entregue) itens.forEach((item) => { item.entregaGuia = agora; item.assinaturas = { almoxarife: { nome: "Almoxarife", re: "1001", data: agora }, solicitante: { nome: item.solicitante, re: pessoa[1], data: agora } }; });
    const peso = `${(indice % 9) + 1},${String(indice * 137 % 1000).padStart(3, "0")}`;
    const guia = { id: `GUIA-${numero}`, nf: `NF-2026-${String(indice + 10).padStart(3, "0")}`, fornecedor, solicitante: pessoa[0], pesoNF: peso, pesoBalanca: peso, migoOk: true, miroOk: true, status: entregue ? "Recebida" : "Aguardando Chegada", criadoEm: agora, itens };
    if (entregue) guia.entregaGuiaEm = agora;
    atual.guias.push(guia);
    if (entregue) itens.forEach((item) => atual.movimentacoes.push({ id: `MOV-${String(atual.movimentacoes.length + 1).padStart(3, "0")}`, dataHora: agora, tipo: "ENTRADA", material: item.material, qtd: item.qtd, origem: guia.id, nf: guia.nf, itemId: item.id, obs: "Entrada da Guia" }));
    mudou = true;
  }
  for (let indice = atual.requisicoes.length + 1; atual.requisicoes.length < 50; indice++) {
    const numero = String(indice).padStart(3, "0");
    const entregue = atual.requisicoes.filter((req) => !reqEmAberto(requisicaoComItens(req))).length < 25;
    const pessoa = solicitantes[(indice - 1) % solicitantes.length];
    const material = materiais[(indice - 1) % materiais.length];
    const qtd = (indice % 5) + 1;
    const item = { id: `req-${numero}-1`, material, centroCusto: pessoa[3], qtdSolicitada: qtd, qtdEntregue: entregue ? qtd : 0, qtdCancelada: 0 };
    const req = { id: `REQ-${numero}`, solicitante: pessoa[0], re: pessoa[1], criador: "Operador A", centroCusto: pessoa[3], setor: pessoa[2], revisao: 1, versao: 1, itens: [item], obs: `Cadastro de teste ${numero}: ${cadastroMateriaisDemo.get(material)?.nome || material}`, criadoEm: agora, assinaturas: [], entregas: [], historico: [] };
    if (entregue) {
      req.assinaturas = papeisRequisicao.map(([papel]) => ({ papel, operador: "Operador A", revisao: 1, data: agora, itens: [{ material, centroCusto: pessoa[3], quantidade: qtd }] }));
      req.entregas = [{ id: `${req.id}-ENT-1`, operador: "Operador A", data: agora, revisao: 1, conferirEm: "05/12/2026", itens: [{ id: item.id, material, quantidade: qtd }] }];
      req.historico = [{ tipo: "Entrega confirmada", operador: "Operador A", data: agora, revisao: 1 }];
      atual.movimentacoes.push({ id: `MOV-${String(atual.movimentacoes.length + 1).padStart(3, "0")}`, dataHora: agora, tipo: "SAIDA", material, qtd, origem: req.id, responsavel: pessoa[0], entregaId: req.entregas[0].id, itemId: item.id, centroCusto: pessoa[3], obs: "Saída da Requisição" });
    }
    atual.requisicoes.push(req);
    mudou = true;
  }
  if (mudou) atual.version = "LOCAL-1.1.62";
  return mudou;
}

function garantirMassaDiversificada(atual) {
  if (atual.__massaDiversificadaAplicada || atual.version === "LOCAL-1.1.70") return false;
  const materiais = ["10001", "10002", "10003", "10004", "10005", "10006", "10007", "10008", "10009", "10010", "10011", "10012", "10013", "10014"];
  const atualizarItem = (item, indice) => {
    if (!item) return;
    const codigo = materiais[indice % materiais.length];
    item.material = codigo;
  };
  materiais.forEach((codigo, indice) => {
    if (!atual.materiais.some((m) => m.codigo === codigo)) {
      const cadastro = cadastroMateriaisDemo.get(codigo);
      atual.materiais.push({ codigo, saldo: 20 + indice * 10, reservado: indice, contagemFisica: 20 + indice * 10, validade: cadastro.validade, nome: cadastro.nome });
    }
  });
  (atual.requisicoes || []).forEach((req, indiceReq) => {
    (req.itens || []).forEach((item, itemIndex) => atualizarItem(item, indiceReq + itemIndex));
    const cadastro = cadastroMateriaisDemo.get(req.itens?.[0]?.material);
    if (cadastro) req.obs = `Cadastro de teste ${req.id.replace("REQ-", "")}: ${cadastro.nome}`;
    (req.assinaturas || []).forEach((assinatura) => (assinatura.itens || []).forEach((item) => atualizarItem(item, indiceReq)));
    (req.entregas || []).forEach((entrega) => (entrega.itens || []).forEach((item) => atualizarItem(item, indiceReq)));
  });
  (atual.guias || []).forEach((guia, indiceGuia) => {
    (guia.itens || []).forEach((item, itemIndex) => atualizarItem(item, indiceGuia + itemIndex));
    if (guia.itens?.[0]) guia.material = guia.itens[0].material;
  });
  (atual.movimentacoes || []).forEach((movimento, indice) => atualizarItem(movimento, indice));
  (atual.movimentacoes || []).forEach((movimento) => {
    const origem = movimento.tipo === "ENTRADA"
      ? (atual.guias || []).find((guia) => guia.id === movimento.origem)
      : (atual.requisicoes || []).find((req) => req.id === movimento.origem);
    const itens = origem ? itensDaGuia(origem) : (origem?.itens || []);
    const item = itens.find((linha) => linha.id === movimento.itemId) || itens[0];
    if (item?.material) movimento.material = item.material;
  });
  atual.__massaDiversificadaAplicada = true;
  atual.version = "LOCAL-1.1.70";
  return true;
}

function alinharRegistrosAoCatalogo(atual) {
  let mudou = false;
  const get = (codigo) => cadastroMateriaisDemo.get(String(codigo));
  const alinharItem = (item) => {
    const codigo = String(item?.material || "");
    if (!get(codigo)) return;
    if (item.material !== codigo) { item.material = codigo; mudou = true; }
    if (item.nome && item.nome !== get(codigo).nome) { item.nome = get(codigo).nome; mudou = true; }
    if (item.foto && item.foto !== get(codigo).foto) { item.foto = get(codigo).foto; mudou = true; }
  };
  const origemItem = (origem, itemId) => {
    const guia = (atual.guias || []).find((g) => g.id === origem);
    if (guia) { const itens = itensDaGuia(guia); return itens.find((i) => i.id === itemId) || itens[0]; }
    const req = (atual.requisicoes || []).find((r) => r.id === origem);
    return req?.itens?.find((i) => i.id === itemId) || req?.itens?.[0];
  };
  for (const guia of atual.guias || []) {
    const itens = itensDaGuia(guia); itens.forEach(alinharItem);
    if (itens[0] && guia.material !== itens[0].material) { guia.material = itens[0].material; mudou = true; }
  }
  for (const req of atual.requisicoes || []) {
    (req.itens || []).forEach(alinharItem);
    const primeiro = req.itens?.[0], nome = get(primeiro?.material)?.nome;
    if (primeiro && typeof req.obs === "string" && /^Cadastro de teste\s+\d+\s*:/i.test(req.obs)) {
      const nova = `${req.obs.slice(0, req.obs.indexOf(":") + 1)} ${nome || primeiro.material}`;
      if (req.obs !== nova) { req.obs = nova; mudou = true; }
    }
    for (const entrega of req.entregas || []) for (const item of entrega.itens || []) {
      if (get(item.material)) { alinharItem(item); continue; }
      const origem = req.itens?.find((i) => i.id === item.id) || primeiro;
      if (origem && item.material !== origem.material) { item.material = origem.material; mudou = true; }
    }
    for (const assinatura of req.assinaturas || []) for (const item of assinatura.itens || []) {
      // Nunca sobrescrever o material histórico assinado quando já existe no catálogo:
      // preserva o snapshot exato que foi assinado antes de eventuais edições.
      if (get(item.material)) { alinharItem(item); continue; }
      const origem = req.itens?.find((i) => i.id === item.id || i.material === item.material) || primeiro;
      if (origem && item.material !== origem.material) { item.material = origem.material; mudou = true; }
    }
  }
  for (const movimento of atual.movimentacoes || []) {
    if (get(movimento.material)) { alinharItem(movimento); continue; }
    const item = origemItem(movimento.origem, movimento.itemId);
    if (item && movimento.material !== item.material) { movimento.material = item.material; mudou = true; }
  }
  return mudou;
}

function lerEstadoAtual() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw === null ? structuredClone(state) : JSON.parse(raw);
}

async function alterarEstadoDemo(transformar) {
  let resultado;
  const alterar = () => {
    const atual = lerEstadoAtual();
    resultado = transformar(atual) ?? {};
    if (resultado.erro) {
      state = lerEstadoAtual();
    } else {
      const novo = resultado.estado ?? atual;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(novo));
      state = novo;
    }
  };
  try {
    if (navigator.locks) await navigator.locks.request(STORAGE_KEY, alterar);
    else alterar();
  } catch {
    return { erro: "Não foi possível salvar no navegador. Os dados anteriores foram preservados." };
  }
  renderAll();
  return resultado;
}

function nowLabel() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function showAlert(msg, type = "info") {
  const box = document.getElementById("alertBox");
  box.textContent = msg;
  box.className = `alert ${type}`;
  clearTimeout(box._timer);
  box._timer = setTimeout(() => box.classList.add("hidden"), 6000);
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const hashBuf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

function parsePeso3Decimais(str) {
  const clean = String(str || "").trim();
  if (!/^\d+([.,]\d{3})$/.test(clean)) return null;
  return clean.replace(".", ",");
}

// Navegação por abas
document.querySelectorAll(".tab").forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

function switchTab(tabId) {
  if (typeof window.resetarEstadoAssinaturaGuia === "function") window.resetarEstadoAssinaturaGuia();
  document.querySelectorAll(".tab").forEach((button) => {
    const active = button.dataset.tab === tabId;
    button.classList.toggle("active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  if (tabId === "requisicoes") setRequisitionMode("cadastro");
  document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("active", p.id === `tab-${tabId}`));
}

document.getElementById("btnGoBackup").addEventListener("click", () => switchTab("backup"));
function iniciarRequisicao() {
  switchTab("requisicoes");
  setRequisitionMode("cadastro");
  mostrarVistaReq("cadastro");
  document.getElementById("reqSolicitante").focus();
}
document.getElementById("abrirRequisicoes").addEventListener("click", iniciarRequisicao);
document.getElementById("btnNovaReq").addEventListener("click", iniciarRequisicao);
document.getElementById("abrirBalanca").addEventListener("click", () => {
  switchTab("balanca");
  document.getElementById("pedidoNumero").focus();
});
document.getElementById("abrirConsultaGuias").addEventListener("click", () => {
  switchTab("guias");
  document.getElementById("tituloGuias").focus();
});

// Renderização geral
function renderAll() {
  renderSummary();
  renderMaterialSelects();
  renderGuias();
  renderHistoricoGuias();
  renderRequisicoes();
  renderRequisitionLookup();
  renderHistoricoRequisicoes();
  renderMovimentacoes();
  renderInventario();
}

function renderSummary() {
  const totalSaldo = state.materiais.reduce((acc, m) => acc + m.saldo, 0);
  const totalRes = state.materiais.reduce((acc, m) => acc + m.reservado, 0);
  document.getElementById("summaryCards").innerHTML = `
    <div class="stat-card"><div class="stat-label">Guias Emitidas</div><div class="stat-value">${state.guias.length}</div></div>
    <div class="stat-card"><div class="stat-label">Requisições</div><div class="stat-value">${state.requisicoes.length}</div></div>
    <div class="stat-card"><div class="stat-label">Movimentações</div><div class="stat-value">${state.movimentacoes.length}</div></div>
    <div class="stat-card"><div class="stat-label">Saldo Total / Reservado</div><div class="stat-value">${totalSaldo} / ${totalRes}</div></div>
  `;
  const hoje = new Date().toISOString().slice(0, 10);
  const limite = new Date(); limite.setDate(limite.getDate() + 60);
  const limiteTexto = limite.toISOString().slice(0, 10);
  const alertas = state.materiais.filter((m) => m.validade && m.validade <= limiteTexto);
  document.getElementById("alertasValidade").innerHTML = alertas.length
    ? `<h3>Validade do Almoxarifado</h3><p>${alertas.length} material(is) vencido(s) ou com vencimento nos próximos 60 dias.</p><ul>${alertas.map((m) => `<li><strong>${htmlText(m.codigo)} — ${htmlText(m.nome)}</strong>: ${m.validade < hoje ? "vencido em" : "vence em"} ${htmlText(m.validade)} · saldo ${htmlText(m.saldo - m.reservado)}</li>`).join("")}</ul><button type="button" class="btn btn-secondary btn-sm" data-tab="inventario" id="abrirValidades">Ver materiais e validade</button>`
    : `<h3>Validade do Almoxarifado</h3><p>Nenhum material vence nos próximos 60 dias.</p>`;
  document.getElementById("abrirValidades")?.addEventListener("click", () => switchTab("inventario"));
}

function preencherMateriais(select) {
  const selecionado = select.value;
  select.replaceChildren(...state.materiais.map((m) => new Option(
    m.codigo + " — " + m.nome + " (Disp.: " + (m.saldo - m.reservado) + ")", m.codigo
  )));
  if (state.materiais.some((m) => m.codigo === selecionado)) select.value = selecionado;
}

function renderMaterialSelects() {
  for (const select of document.querySelectorAll("[data-material-balanca], [data-material-req]")) {
    preencherMateriais(select);
  }
}

// BALANÇA & GUIA
const acessoGuia = document.getElementById("btnAbrirGuiaGerada");
const balFeedback = document.getElementById("balancaFeedback");
const formBalanca = document.getElementById("formBalanca");
const pedidoNumeroInput = document.getElementById("pedidoNumero");
const pedidoFeedback = document.getElementById("pedidoFeedback");
const pedidoResumo = document.getElementById("pedidoResumo");
const itensPedido = document.getElementById("itensPedido");
const dadosPesagem = document.getElementById("dadosPesagem");
const pesoNFInput = document.getElementById("pesoNF");
const pesoBalancaInput = document.getElementById("pesoBalanca");
const gerarGuiaButton = document.getElementById("gerarGuia");
let pedidoAberto = null;

function limparPedido(mensagem = "") {
  pedidoAberto = null;
  pedidoResumo.hidden = true;
  itensPedido.hidden = true;
  dadosPesagem.hidden = true;
  gerarGuiaButton.disabled = true;
  document.getElementById("btnAbrirGuiaGerada").hidden = true;
  pedidoFeedback.textContent = mensagem;
  pedidoFeedback.className = mensagem ? "inline-msg err" : "inline-msg";
}

function renderPedido(pedido) {
  pedidoAberto = pedido;
  pedidoResumo.hidden = false;
  pedidoResumo.innerHTML = `<strong>${htmlText(pedido.numero)}</strong> · NF ${htmlText(pedido.nf)} · Fornecedor: ${htmlText(pedido.fornecedor)}`;
  itensPedido.hidden = false;
  itensPedido.innerHTML = pedido.itens.map((item, indice) => {
    const nome = cadastroMateriaisDemo.get(item.material)?.nome ?? item.material;
    const endereco = enderecoEstoque(item.material);
    const almoxarifado = /almoxarifado/i.test(item.solicitante || "");
    return `<label class="item-card pedido-item">
      <span class="row-2"><span><input type="checkbox" data-pedido-item="${htmlText(item.id)}"> Selecionar item ${indice + 1}</span><strong>${htmlText(nome)}</strong></span>
      <span>Código: ${htmlText(item.material)}${almoxarifado ? " · Endereço: " + htmlText(endereco) : ""} · Quantidade: ${item.qtd} · Solicitante: ${htmlText(item.solicitante)}</span>
    </label>`;
  }).join("");
  dadosPesagem.hidden = false;
  pesoNFInput.value = pedido.pesoNF;
  pesoBalancaInput.value = "";
  gerarGuiaButton.disabled = false;
  pedidoFeedback.textContent = "Pedido aberto. Selecione os itens que serão recebidos nesta Guia.";
  pedidoFeedback.className = "inline-msg ok";
}

function abrirPedido() {
  const numero = pedidoNumeroInput.value.trim().toUpperCase();
  const pedido = pedidosBalancaDemo.find((item) => item.numero.toUpperCase() === numero);
  if (!pedido) {
    limparPedido("Pedido não encontrado. Informe o número completo do pedido.");
    return;
  }
  renderPedido(pedido);
}

document.getElementById("buscarPedido").addEventListener("click", abrirPedido);
pedidoNumeroInput.addEventListener("change", abrirPedido);

function itensDaGuia(guia) {
  return guia.itens ?? [{ id: "linha-1", material: guia.material, qtd: guia.qtd,
    solicitante: guia.solicitante, assinaturas: guia.assinaturas, entregaGuia: guia.entregaGuia }];
}

function descreverItensGuia(guia) {
  return itensDaGuia(guia).map((item) => item.material + " · Qtd: " + item.qtd).join(" | ");
}

function salvarNotaNaBalanca(atual, cadastro) {
  const { nf, fornecedor, pesoNF, pesoBalanca, itens } = cadastro;
  const existente = atual.guias.find((guia) => guia.nf.trim().toUpperCase() === nf.toUpperCase());
  const guia = existente ?? {
    ...cadastro, id: "GUIA-" + String(atual.guias.length + 1).padStart(3, "0"),
    status: "Aguardando Chegada", criadoEm: nowLabel(), migoOk: false, miroOk: false
  };
  const linhas = itensDaGuia(guia);
  if (existente && (linhas.length !== itens.length ||
      linhas.some((linha, i) => linha.material !== itens[i].material || linha.qtd !== itens[i].qtd ||
        (linha.solicitante && linha.solicitante !== itens[i].solicitante)) ||
      guia.pesoNF !== pesoNF || guia.pesoBalanca !== pesoBalanca ||
      (guia.fornecedor && guia.fornecedor !== fornecedor))) {
    return { erro: "A NF já possui a guia " + guia.id + " com dados diferentes. Confira a guia existente." };
  }
  // Guias antigas têm um só item e podem ter uma entrada sem itemId ou NF.
  const anteriores = atual.movimentacoes.filter((mov) => mov.tipo === "ENTRADA" && mov.origem === guia.id);
  const dataHora = nowLabel();
  for (const linha of linhas) {
    const lancada = anteriores.find((mov) => mov.itemId === linha.id || (!mov.itemId && linhas.length === 1));
    if (lancada) {
      if (lancada.material !== linha.material || lancada.qtd !== linha.qtd) {
        return { erro: "A entrada existente diverge dos itens da guia " + guia.id + "." };
      }
      lancada.itemId = linha.id;
      lancada.nf = guia.nf;
      continue;
    }
    const mat = atual.materiais.find((item) => item.codigo === linha.material);
    if (!mat || !Number.isSafeInteger(linha.qtd) || linha.qtd < 1 ||
        !Number.isSafeInteger(mat.saldo + linha.qtd)) {
      return { erro: "Confira o material, a quantidade e o saldo do item da NF." };
    }
    mat.saldo += linha.qtd;
    const entrada = registrarMovimento(atual, "ENTRADA", linha.material, linha.qtd, guia.id,
      "Cadastro da NF na Balança", dataHora);
    entrada.nf = guia.nf;
    entrada.itemId = linha.id;
  }
  if (!existente) atual.guias.unshift(guia);
      atual.version = "LOCAL-1.1.54";
  return { id: guia.id, existente: Boolean(existente) };
}

function mostrarFeedbackBalanca(mensagem, tipo) {
  balFeedback.textContent = mensagem;
  balFeedback.className = `inline-msg ${tipo}`;
}

function erroDosPesos(pesoNF, pesoBalanca) {
  if (pesoNF === null || pesoBalanca === null) {
    return "Informe os dois pesos com exatamente 3 casas decimais (ex.: 12,555).";
  }
  if (pesoNF !== pesoBalanca) {
    return `BLOQUEADO: divergência entre peso da NF (${pesoNF}) e peso da Balança (${pesoBalanca}).`;
  }
  return null;
}

formBalanca.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!pedidoAberto) {
    limparPedido("Abra um pedido antes de gerar a Guia.");
    return;
  }
  const selecionados = Array.from(itensPedido.querySelectorAll("[data-pedido-item]:checked"),
    (checkbox) => pedidoAberto.itens.find((item) => item.id === checkbox.dataset.pedidoItem)).filter(Boolean);
  if (!selecionados.length) {
    mostrarFeedbackBalanca("Selecione pelo menos um item do pedido.", "err");
    return;
  }
  if (!formBalanca.reportValidity()) return;
  const pesoNF = parsePeso3Decimais(pesoNFInput.value);
  const pesoBalanca = parsePeso3Decimais(pesoBalancaInput.value);
  const erro = erroDosPesos(pesoNF, pesoBalanca);
  if (erro) {
    mostrarFeedbackBalanca(erro, "err");
    return;
  }

  const nf = pedidoAberto.nf;
  const itens = selecionados;
  const fornecedor = pedidoAberto.fornecedor;
  const resultado = await alterarEstadoDemo((atual) =>
    salvarNotaNaBalanca(atual, { pedidoNumero: pedidoAberto.numero, nf, fornecedor, pesoNF, pesoBalanca, itens }));
  if (resultado.erro) {
    mostrarFeedbackBalanca(resultado.erro, "err");
    return;
  }
  mostrarFeedbackBalanca(resultado.existente ? "Este pedido já possui a guia " + resultado.id + ". Estoque conferido." :
    "Guia " + resultado.id + " gerada em Aguardando Chegada. Itens selecionados cadastrados e estoque atualizado.", "ok");
  acessoGuia.dataset.guia = resultado.id;
  acessoGuia.hidden = false;
});

formBalanca.addEventListener("input", () => {
  balFeedback.textContent = "";
  document.getElementById("btnAbrirGuiaGerada").hidden = true;
});
acessoGuia.addEventListener("click", () => {
  const guia = state.guias.find((g) => g.id === acessoGuia.dataset.guia);
  if (guia) consultarOrigemGuia(guia);
});

const guideForm = document.getElementById("formConsultaGuia");
const guideDetail = document.getElementById("detalheGuia");
let selectedNF = "";
let vistaGuias = "abertas";

function dataDentroDoFiltro(dataTexto, de, ate) {
  const data = String(dataTexto || "").slice(0, 10).replace(/\//g, "-");
  return (!de || data >= de) && (!ate || data <= ate);
}

function guiaConcluida(guia) {
  const itens = itensDaGuia(guia);
  return itens.length > 0 && itens.every((item) => Boolean(item.entregaGuia || guia.entregaGuia));
}

function movimentosDaGuia(guia) {
  return state.movimentacoes.filter((mov) => mov.origem === guia.id);
}

guideForm.addEventListener("submit", (event) => {
  event.preventDefault();
  selectedNF = document.getElementById("consultaGuiaNF").value.trim();
  renderGuias();
});
guideForm.addEventListener("reset", () => {
  selectedNF = "";
  renderGuias();
});

function renderHistoricoGuias() {
  const busca = document.getElementById("historicoGuiaBusca").value.trim().toLowerCase();
  const de = document.getElementById("historicoGuiaDe").value;
  const ate = document.getElementById("historicoGuiaAte").value;
  const concluidas = state.guias.filter((guia) => guiaConcluida(guia) &&
    (!busca || [guia.id, guia.nf].join(" ").toLowerCase().includes(busca)) &&
    dataDentroDoFiltro(guia.entregaGuiaEm || guia.recebidaEm || guia.criadoEm, de, ate));
  const lista = document.getElementById("listaHistoricoGuias");
  document.getElementById("statusHistoricoGuias").textContent = concluidas.length
    ? `${concluidas.length} guia(s) concluída(s) encontrada(s).`
    : "Nenhuma guia concluída encontrada. Guias parciais ou pendentes continuam em aberto.";
  lista.innerHTML = concluidas.map((guia) => {
    const itens = itensDaGuia(guia).map((item) => `${item.material} × ${item.qtd} · ${item.solicitante || "Solicitante não informado"}`).join("; ");
    const assinaturas = Object.entries(assinaturasDaGuia(guia)).map(([papel, assinatura]) =>
      `${papel}: ${assinatura.nome || assinatura.operador || "assinado"} (RE ${assinatura.re || "não informado"})`).join("; ") || "Assinaturas registradas na linha concluída";
    const movimentos = movimentosDaGuia(guia).map((mov) => `${mov.id} · ${mov.tipo} · ${mov.material} × ${mov.qtd}`).join("; ") || "Nenhuma movimentação vinculada";
    return `<article class="item-card"><div class="item-head"><strong>${htmlText(guia.id)}</strong><span class="pill ok">Entregue</span></div>` +
      `<p>Número/NF: ${htmlText(guia.id)} · ${htmlText(guia.nf)} · Data: ${htmlText(guia.entregaGuiaEm || guia.recebidaEm || guia.criadoEm)}</p>` +
      `<p>Itens: ${htmlText(itens)}</p><p>Assinaturas: ${htmlText(assinaturas)}</p><p>Movimentações: ${htmlText(movimentos)}</p>` +
      `<button type="button" class="btn btn-primary btn-sm" data-historico-guia="${htmlText(guia.id)}" aria-disabled="false">Abrir guia entregue</button></article>`;
  }).join("") || "<p class=\"muted\">Nenhum registro para os filtros informados.</p>";
  lista.querySelectorAll("[data-historico-guia]").forEach((button) => button.addEventListener("click", () => {
    const guia = state.guias.find((item) => item.id === button.dataset.historicoGuia);
    if (guia) consultarOrigemGuia(guia);
  }));
}

document.getElementById("formHistoricoGuias").addEventListener("submit", (event) => {
  event.preventDefault();
  renderHistoricoGuias();
});
document.getElementById("formHistoricoGuias").addEventListener("reset", () => setTimeout(renderHistoricoGuias));

function renderGuias() {
  document.getElementById("cardGuiasAbertas").hidden = vistaGuias !== "abertas";
  // Exibe somente o painel correspondente à aba escolhida; evita misturar
  // a lista de entregues com as Guias em aberto.
  // Mantém as abas visíveis também na lista aberta; só o conteúdo do
  // histórico é alternado para que o usuário consiga chegar às entregues.
  document.getElementById("historicoGuiasCard").hidden = false;
  document.getElementById("formHistoricoGuias").hidden = vistaGuias !== "entregues";
  document.getElementById("statusHistoricoGuias").hidden = vistaGuias !== "entregues";
  document.getElementById("listaHistoricoGuias").hidden = vistaGuias !== "entregues";
  const list = document.getElementById("listaGuias");
  const porVista = state.guias.filter((guide) => vistaGuias === "entregues" ? guiaConcluida(guide) : !guiaConcluida(guide));
  const guides = selectedNF ? porVista.filter((guide) => guide.nf.toUpperCase() === selectedNF.toUpperCase()) : porVista;
  list.replaceChildren();
  guideDetail.hidden = true;
  guideDetail.replaceChildren();
  document.getElementById("statusConsultaGuias").textContent = guides.length
    ? `${guides.length} guia(s) ${vistaGuias === "entregues" ? "entregue(s)" : "em aberto"} encontrada(s).`
    : `Nenhuma guia ${vistaGuias === "entregues" ? "entregue" : "em aberto"} encontrada.`;

  for (const guide of guides) {
    const card = document.createElement("article");
    card.className = "item-card";
    const title = document.createElement("strong");
    title.textContent = `${guide.id} — ${guide.nf}`;
    const summary = document.createElement("p");
    summary.textContent = descreverItensGuia(guide) + " · " + situacaoGuia(guide);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-secondary btn-sm";
    button.textContent = `Abrir guia ${guide.id}`;
    button.addEventListener("click", () => abrirGuia(guide, button));
    card.append(title, summary, button);
    list.append(card);
  }
}

function atualizarVistaGuias(vista) {
  vistaGuias = vista;
  document.getElementById("mostrarGuiasAbertas").setAttribute("aria-pressed", String(vista === "abertas"));
  document.getElementById("mostrarGuiasEntregues").setAttribute("aria-pressed", String(vista === "entregues"));
  document.getElementById("mostrarGuiasAbertas").setAttribute("aria-selected", String(vista === "abertas"));
  document.getElementById("mostrarGuiasEntregues").setAttribute("aria-selected", String(vista === "entregues"));
  renderGuias();
  renderHistoricoGuias();
}

document.getElementById("mostrarGuiasAbertas").addEventListener("click", () => atualizarVistaGuias("abertas"));
document.getElementById("mostrarGuiasEntregues").addEventListener("click", () => atualizarVistaGuias("entregues"));

function situacaoGuia(guia) {
  if (guia.status === "Emitida" && state.movimentacoes.some((m) => m.tipo === "ENTRADA" && m.origem === guia.id)) return "Recebida";
  return guia.status === "Aguardando recebimento" ? "Aguardando Chegada" : guia.status;
}

function consultarOrigemGuia(guia) {
  switchTab("guias");
  selectedNF = guia.nf;
  const campo = document.getElementById("consultaGuiaNF");
  campo.value = selectedNF;
  renderGuias();
  abrirGuia(guia, campo);
}

async function confirmarRecebimento(id, botao) {
  botao.disabled = true;
  const resultado = await alterarEstadoDemo((atual) => {
    const guia = atual.guias.find((g) => g.id === id);
    if (!guia) return { erro: "Guia não encontrada." };
    if (guia.status === "Recebida") return { mensagem: "O recebimento desta guia já está registrado." };
    guia.status = "Recebida";
    guia.recebidaEm = nowLabel();
    return { mensagem: id + " recebida. Situação da guia atualizada." };
  });
  botao.disabled = false;
  const guia = state.guias.find((g) => g.id === id);
  if (guia) consultarOrigemGuia(guia);
  showAlert(resultado.erro || resultado.mensagem, resultado.erro ? "err" : "ok");
}

async function registrarEtapaFiscal(id, etapa, botao) {
  botao.disabled = true;
  const resultado = await alterarEstadoDemo((atual) => {
    const guia = atual.guias.find((g) => g.id === id);
    if (!guia) return { erro: "Guia não encontrada." };
    if (etapa === "MIGO") guia.migoOk = true;
    else if (etapa === "MIRO" && guia.migoOk) guia.miroOk = true;
    else return { erro: "Registre MIGO OK para liberar MIRO." };
    return {};
  });
  botao.disabled = false;
  const guia = state.guias.find((g) => g.id === id);
  if (guia) consultarOrigemGuia(guia);
  showAlert(resultado.erro || (etapa + " OK registrada para " + id + "."), resultado.erro ? "err" : "ok");
}

function abrirGuia(guide, origin) {
  const todosItens = itensDaGuia(guide);
  const solicitantes = [...new Set(todosItens.map(item => item.solicitante || "Não informado"))];
  let filtroSolicitante = "";
  // Nenhum material deve iniciar marcado. A seleção é sempre uma decisão explícita do usuário.
  let selecionados = new Set();
  let mensagemSelecao = "";
  const render = () => {
    const title = document.createElement("strong");
    title.textContent = `Detalhe da ${guide.id}`;
    const summary = document.createElement("p");
    summary.textContent = `NF: ${guide.nf} · Fornecedor: ${guide.fornecedor || "Sem registro"}`;
    const filtro = document.createElement("label");
    filtro.textContent = "Filtrar por solicitante";
    const select = document.createElement("select");
    select.setAttribute("aria-label", "Filtrar por solicitante");
    const todos = document.createElement("option");
    todos.value = ""; todos.textContent = "Todos os solicitantes"; select.append(todos);
    solicitantes.forEach(nome => { const opt = document.createElement("option"); opt.value = nome; opt.textContent = nome; select.append(opt); });
    select.value = filtroSolicitante;
    select.addEventListener("change", () => {
      filtroSolicitante = select.value;
      const grupo = filtroSolicitante
        ? todosItens.filter(item => (item.solicitante || "Não informado") === filtroSolicitante)
        : todosItens;
      // Trocar o filtro não pode selecionar materiais automaticamente.
      selecionados = new Set();
      render();
    });
    filtro.append(select);
    const itens = document.createElement("ul");
    itens.className = "guia-itens";
    const legendaEstados = document.createElement("p");
    legendaEstados.className = "guia-legenda-estados";
    legendaEstados.innerHTML = '<span class="estado-chave estado-chave-pendente">Pendente</span> <span class="estado-chave estado-chave-entregue">Entregue</span>';
    const visiveis = todosItens.filter(item => !filtroSolicitante || (item.solicitante || "Não informado") === filtroSolicitante);
    for (const item of visiveis) {
    const linha = document.createElement("li");
    const entregue = Boolean(item.entregaGuia);
    linha.className = entregue ? "guia-item entregue" : "guia-item pendente";
    const cadastro = cadastroMateriaisDemo.get(item.material);
    // O código é a fonte de verdade: nomes antigos no estado local não podem
    // ficar divergentes da foto cadastrada para o mesmo material.
    const nome = cadastro?.nome ?? state.materiais.find((material) => material.codigo === item.material)?.nome;
    const endereco = enderecoEstoque(item.material);
    const almoxarifado = /almoxarifado/i.test(item.solicitante || "");
    const descricao = document.createElement("span");
    descricao.className = "guia-item-descricao";
    descricao.textContent = [item.material, nome].filter(Boolean).join(" — ") +
      (almoxarifado ? " · Endereço: " + endereco + " · QR: " + qrEstoque(item.material) : "") + " · Qtd: " + item.qtd + " · Solicitante: " + (item.solicitante || "Não informado") + (item.setor ? " · Setor: " + item.setor : "");
    const visual = document.createElement("span");
    visual.className = "guia-foto";
    if (cadastro?.foto) {
      const foto = document.createElement("img");
      foto.alt = "Imagem demonstrativa de " + cadastro.nome;
      foto.addEventListener("error", () => { visual.textContent = "Foto pendente"; }, { once: true });
      foto.src = cadastro.foto;
      visual.append(foto);
    } else {
      visual.textContent = "Foto pendente";
    }
    const marcar = document.createElement("input");
    marcar.type = "checkbox"; marcar.checked = selecionados.has(item.id);
    marcar.disabled = entregue;
    marcar.setAttribute("aria-label", "Selecionar " + descricao.textContent);
    marcar.addEventListener("change", () => {
      const almoxarifado = /almoxarifado/i.test(item.solicitante || "");
      if (marcar.checked && almoxarifado) {
        selecionados = new Set([item.id]);
      } else if (marcar.checked) selecionados.add(item.id); else selecionados.delete(item.id);
      render();
    });
    linha.prepend(marcar);
    const estado = document.createElement("span");
    estado.className = entregue ? "estado-item entregue" : "estado-item pendente";
    estado.textContent = entregue ? "Entregue" : "Pendente";
    linha.append(visual, descricao, estado);
    if (almoxarifado) {
      const conferencia = document.createElement("div");
      conferencia.className = "conferencia-endereco";
      conferencia.dataset.enderecoEsperado = endereco;
      conferencia.dataset.qrEsperado = qrEstoque(item.material);
      conferencia.innerHTML = `<div class="qr" aria-label="QR Code fictício ${htmlText(qrEstoque(item.material))}"><span aria-hidden="true">▦</span><code>${htmlText(qrEstoque(item.material))}</code></div><label>Ler QR do endereço físico<input type="text" data-leitura-endereco placeholder="Ex.: ${htmlText(qrEstoque(item.material))}" aria-label="QR Code escaneado de ${htmlText(item.material)}"></label><button type="button" class="btn btn-secondary btn-sm" data-acao-endereco>Conferir QR</button><span data-resultado-endereco class="resultado-endereco" role="status"></span>`;
      linha.append(conferencia);
    }
    itens.append(linha);
  }
  const confirmarSelecao = document.createElement("button");
  confirmarSelecao.type = "button"; confirmarSelecao.className = "btn btn-primary btn-sm";
  confirmarSelecao.textContent = "Confirmar itens selecionados";
  const feedbackSelecao = document.createElement("p");
  feedbackSelecao.className = mensagemSelecao ? "inline-msg ok" : "inline-msg";
  feedbackSelecao.textContent = mensagemSelecao;
  confirmarSelecao.addEventListener("click", () => {
    mensagemSelecao = `${selecionados.size} item(ns) selecionado(s). Assinatura e entrega ficam limitadas a essa seleção.`;
    render();
  });
  const back = document.createElement("button");
  back.type = "button";
  back.className = "btn btn-secondary btn-sm";
  back.textContent = "Voltar à consulta";
  back.addEventListener("click", () => {
    guideDetail.hidden = true;
    origin.focus();
  });
  const recebida = situacaoGuia(guide) === "Recebida";
  const situacao = document.createElement("p");
  situacao.textContent = situacaoGuia(guide) + (recebida && guide.recebidaEm ? " em " + guide.recebidaEm : "");
  const itensSelecionados = todosItens.filter(item => selecionados.has(item.id));
  const guiaParaAssinatura = { ...guide, itens: itensSelecionados };
  const painelGuia = itensSelecionados.length ? guiaParaAssinatura : { ...guide, __bloquearAssinaturaSemSelecao: true };
  guideDetail.replaceChildren(title, summary, filtro, legendaEstados, itens, confirmarSelecao, feedbackSelecao, situacao, painelAssinaturasGuia(painelGuia));
  const pendentesSelecionados = itensSelecionados.filter(item => !item.entregaGuia);
  const selecaoJaRecebida = itensSelecionados.length > 0 && pendentesSelecionados.length === 0;
  const assinaturasGuia = assinaturasDaGuia(guide);
  const assinaturasCompletas = pendentesSelecionados.length > 0 &&
    (!window.assinaturasPorItemCompletas || window.assinaturasPorItemCompletas(guiaParaAssinatura)) &&
    // A exigência de assinatura é calculada somente para as linhas pendentes
    // selecionadas. Em uma Guia mista, entregar apenas uma linha do
    // Almoxarifado não pode exigir a assinatura geral do solicitante de outra
    // linha; já uma linha de outro setor mantém os papéis do fluxo geral.
    papeisExigidosNaGuia(guiaParaAssinatura).every(papel => assinaturasGuia[papel] && /^\d{4,10}$/.test(assinaturasGuia[papel].re));
  const entregaEstado = document.createElement("p");
  entregaEstado.className = "guia-estado-entrega";
  entregaEstado.setAttribute("role", "status");
  entregaEstado.textContent = assinaturasCompletas
    ? `${pendentesSelecionados.length} linha(s) pronta(s) para finalizar a entrega.`
    : itensSelecionados.length === 0
      ? "Selecione ao menos uma linha pendente para habilitar a entrega."
    : selecaoJaRecebida
      ? "A seleção atual já foi recebida. Escolha uma linha pendente."
    : "Para finalizar: conclua as assinaturas exigidas da Guia (com RE válido e desenho).";
  const finalizar = document.createElement("button");
  finalizar.type = "button";
  finalizar.className = "btn btn-primary";
  finalizar.textContent = "Finalizar entrega e registrar saída";
  finalizar.disabled = !assinaturasCompletas;
  finalizar.title = assinaturasCompletas ? "Confirmar somente as linhas selecionadas" :
    selecaoJaRecebida ? "A seleção atual já foi recebida" :
    "Selecione itens pendentes e conclua as assinaturas exigidas da Guia";
  finalizar.addEventListener("click", async () => {
    finalizar.disabled = true;
    const resultado = await finalizarEntregaGuia(guide.id, itensSelecionados.map(item => item.id));
    if (!resultado.erro && typeof window.resetarEstadoAssinaturaGuia === "function") {
      window.resetarEstadoAssinaturaGuia();
    }
    const atualizada = state.guias.find(item => item.id === guide.id);
    if (atualizada) consultarOrigemGuia(atualizada);
    showAlert(resultado.erro || resultado.mensagem, resultado.erro ? "err" : "ok");
  });
  const acoesEntrega = document.createElement("div");
  acoesEntrega.className = "guia-acoes";
  acoesEntrega.append(entregaEstado, finalizar);
  guideDetail.append(acoesEntrega);
  if (!guide.itens && !state.movimentacoes.some((m) => m.tipo === "ENTRADA" && m.origem === guide.id)) {
    const aviso = document.createElement("p");
    aviso.textContent = "Guia de versão anterior sem entrada registrada. Para lançar o item, salve novamente a mesma NF na Balança.";
    guideDetail.append(aviso);
  }
  if (!recebida) {
    const confirmar = document.createElement("button");
    confirmar.type = "button";
    confirmar.className = "btn btn-primary";
    confirmar.textContent = "Confirmar recebimento";
    confirmar.addEventListener("click", () => confirmarRecebimento(guide.id, confirmar));
    guideDetail.append(confirmar);
  }
  if (!guide.miroOk) {
    const fiscal = document.createElement("fieldset");
    const legenda = document.createElement("legend");
    legenda.textContent = "Etapas fiscais";
    fiscal.append(legenda);
    for (const etapa of ["MIGO", "MIRO"]) {
      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = "btn btn-secondary btn-sm";
      botao.textContent = etapa === "MIGO" && guide.migoOk ? "MIGO OK" : "Registrar " + etapa + " OK";
      botao.disabled = etapa === "MIGO" ? guide.migoOk : !guide.migoOk;
      botao.addEventListener("click", () => registrarEtapaFiscal(guide.id, etapa, botao));
      fiscal.append(botao);
    }
    guideDetail.append(fiscal);
  }
  guideDetail.append(back);
  guideDetail.hidden = false;
  guideDetail.focus();
  };
  render();
}

async function finalizarEntregaGuia(guiaId, itemIds) {
  return alterarEstadoDemo((atual) => {
    const guia = atual.guias.find(item => item.id === guiaId);
    const itens = guia && itensDaGuia(guia).filter(item => itemIds.includes(item.id));
    if (!guia || !itens?.length) return { erro: "Selecione ao menos uma linha pendente." };
    const pendentes = itens.filter(item => !item.entregaGuia);
    if (!pendentes.length) return { mensagem: "A entrega dessas linhas já foi registrada; nada foi duplicado." };
    const guiaSelecionada = { ...guia, itens };
    const assinaturas = assinaturasDaGuia(guia);
    if ((window.assinaturasPorItemCompletas && !window.assinaturasPorItemCompletas(guiaSelecionada)) || papeisExigidosNaGuia(guiaSelecionada).some(papel =>
      !assinaturas[papel] || !/^\d{4,10}$/.test(assinaturas[papel].re))) {
      return { erro: "Conclua as assinaturas exigidas da Guia com RE válido." };
    }
    const dataHora = nowLabel();
    for (const item of pendentes) {
      const duplicada = atual.movimentacoes.some(mov => mov.tipo === "SAIDA" && mov.origem === guia.id && mov.itemId === item.id && mov.entregaGuia);
      if (duplicada) {
        item.entregaGuia = item.entregaGuia || dataHora;
        continue;
      }
      const movimento = registrarMovimento(atual, "SAIDA", item.material, item.qtd, guia.id,
        "Finalização de entrega por linha na Guia ", dataHora);
      movimento.itemId = item.id;
      movimento.nf = guia.nf;
      movimento.entregaGuia = true;
      item.entregaGuia = dataHora;
      // Guias antigas de uma única linha não têm `itens`; nesse formato o
      // objeto normalizado é temporário, então persista o estado no próprio guia.
      if (!guia.itens) guia.entregaGuia = dataHora;
    }
    guia.entregaGuiaEm = guia.entregaGuiaEm || dataHora;
    const todosEntregues = itensDaGuia(guia).every(item => Boolean(item.entregaGuia));
    guia.status = todosEntregues ? "Entregue" : "Parcial";
    atual.version = "LOCAL-1.1.54";
    return { mensagem: todosEntregues
      ? `${pendentes.length} linha(s) finalizada(s). A Guia foi movida para o Histórico de Guias.`
      : `${pendentes.length} linha(s) finalizada(s). Os itens restantes permanecem pendentes.` };
  });
}

// REQUISIÇÕES
const reqModeButtons = document.querySelectorAll("[data-modo-req]");
const reqSearchResult = document.getElementById("resultadoConsultaReq");
const reqSearchStatus = document.getElementById("statusConsultaReq");
let selectedReqNumber = "";

function setRequisitionMode(mode = "cadastro") {
  document.getElementById("painelConsultaReq").hidden = true;
  document.getElementById("painelOperacoesReq").hidden = false;
  reqModeButtons.forEach((button) => {
    const active = button.dataset.modoReq === mode;
    button.setAttribute("aria-pressed", String(active));
    button.setAttribute("aria-selected", String(active));
  });
  if (typeof mostrarVistaReq === "function") mostrarVistaReq(mode);
}

reqModeButtons.forEach((button) => button.addEventListener("click", () => setRequisitionMode(button.dataset.modoReq)));
const reqSearchForm = document.getElementById("formConsultaReq");
reqSearchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  selectedReqNumber = document.getElementById("consultaReqNumero").value.trim();
  renderRequisitionLookup();
});
reqSearchForm.addEventListener("reset", () => {
  selectedReqNumber = "";
  renderRequisitionLookup();
});

function renderRequisitionLookup() {
  const req = state.requisicoes.find((item) => item.id === selectedReqNumber);
  reqSearchResult.hidden = !req;
  reqSearchResult.replaceChildren();
  if (!req) {
    reqSearchStatus.textContent = selectedReqNumber
      ? "Requisição não encontrada."
      : "Informe o número completo da requisição.";
    return;
  }
  reqSearchStatus.textContent = "Requisição encontrada.";
  const normalizada = requisicaoComItens(req);
  reqSearchResult.append(renderDetalheRequisicaoUnificado(normalizada, reqEmAberto(normalizada)));
}

function renderAssinaturasRequisicaoUnificado(req, editavel) {
  const painel = document.createElement("section");
  painel.className = "painel-assinaturas";
  const temPreservada = typeof window.reqTemAssinaturaPreservada === "function" && window.reqTemAssinaturaPreservada(req);
  painel.innerHTML = temPreservada
    ? "<h3>Assinaturas da requisição</h3><p>Assinaturas anteriores preservadas sem exigir reassinatura. Elas permanecem vinculadas à revisão e aos itens originalmente assinados (não representam assinatura sobre os dados editados; veja antes/depois no histórico).</p>"
    : "<h3>Assinaturas da requisição</h3><p>As assinaturas seguem o mesmo quadro da Guia de Recebimento. Os desenhos abaixo são fictícios e exclusivos da DEMO.</p>";
  const papeis = document.createElement("div");
  papeis.className = "papeis-assinatura";
  for (const [id, rotulo] of (window.papeisRequisicao || [])) {
    const registro = typeof window.obterAssinaturaPapel === "function"
      ? window.obterAssinaturaPapel(req, id)
      : (req.assinaturas || []).find((item) => item.papel === id);
    const bloco = document.createElement("div");
    bloco.className = "registro-assinatura";
    const titulo = document.createElement("strong");
    titulo.textContent = rotulo;
    bloco.append(titulo);
    if (registro) {
      const info = document.createElement("p");
      info.textContent = `${registro.nome || registro.operador || "Assinatura simulada"} · RE ${registro.re || "—"} · ${registro.data || "—"} · Rev. ${registro.revisao ?? 1}`;
      bloco.append(info);
      if (typeof window.assinaturaPreservadaAposEdicao === "function" && window.assinaturaPreservadaAposEdicao(req, registro)) {
        const aviso = document.createElement("p");
        aviso.className = "muted";
        const itensOriginais = typeof window.descreverItensSnapshot === "function"
          ? window.descreverItensSnapshot(registro.itens || [])
          : (registro.itens || []).map((i) => `${i.material} × ${i.quantidade}`).join("; ");
        aviso.textContent = `Preservada da rev. ${registro.revisao} (assinada sobre: ${itensOriginais || "—"}; não representa assinatura sobre os dados editados da rev. ${req.revisao}).`;
        bloco.append(aviso);
      }
      if (registro.imagem) {
        const imagem = document.createElement("img");
        imagem.src = registro.imagem;
        imagem.alt = `Assinatura fictícia de ${rotulo}`;
        bloco.append(imagem);
      }
    } else if (editavel) {
      const botao = document.createElement("button");
      botao.type = "button"; botao.className = "btn btn-secondary btn-sm";
      botao.textContent = "Assinar com caneta digital · " + rotulo.toLowerCase();
      botao.dataset.reqDetalheAssinatura = id;
      if (typeof proximoPapel === "function" && proximoPapel(req) !== id) botao.disabled = true;
      bloco.append(botao);
    } else {
      const pendente = document.createElement("span");
      pendente.className = "pill warn"; pendente.textContent = "Assinatura não registrada";
      bloco.append(pendente);
    }
    papeis.append(bloco);
  }
  painel.append(papeis);
  return painel;
}

function renderDetalheRequisicaoUnificado(req, editavel) {
  const podeEditar = editavel && (typeof podeOperarRequisicao !== "function" || podeOperarRequisicao());
  const detalhe = document.createElement("section");
  detalhe.className = "guia-detail requisicao-detail-unificado";
  detalhe.dataset.requisicaoDetalheId = req.id;
  const titulo = document.createElement("strong");
  titulo.textContent = `Detalhe da ${req.id} · Revisão ${req.revisao ?? 1}`;
  const resumo = document.createElement("p");
  resumo.textContent = `${descreverSolicitanteReq(req)} · Status: ${estadoRequisicao(req)} · Finalidade / observação: ${req.obs || "Não informada"}`;
  detalhe.append(titulo, resumo);
  const itens = document.createElement("div");
  itens.innerHTML = renderItensRequisicao(req, podeEditar);
  detalhe.append(itens.firstElementChild);
  detalhe.append(renderAssinaturasRequisicaoUnificado(req, podeEditar));
  const historico = document.createElement("div");
  historico.innerHTML = renderHistoricoReq(req);
  detalhe.append(historico.firstElementChild);
  const movimentos = state.movimentacoes.filter((mov) => mov.origem === req.id);
  const mov = document.createElement("p");
  mov.className = "muted";
  mov.textContent = "Movimentações vinculadas: " + (movimentos.map((item) => `${item.id} · ${item.tipo} · ${item.material} × ${item.qtd}`).join("; ") || "Nenhuma");
  detalhe.append(mov);
  if (podeEditar) {
    const acoes = document.createElement("div");
    acoes.className = "btn-row";
    const salvarEdicao = document.createElement("button");
    salvarEdicao.type = "button"; salvarEdicao.className = "btn btn-secondary";
    salvarEdicao.textContent = "Salvar alterações dos itens";
    salvarEdicao.dataset.reqDetalheSalvar = req.id;
    acoes.append(salvarEdicao);
    if (reqAssinada(req)) {
      const entregar = document.createElement("button");
      entregar.type = "button"; entregar.className = "btn btn-primary";
      entregar.textContent = "Registrar entrega ao solicitante";
      entregar.dataset.reqDetalheEntrega = req.id;
      acoes.append(entregar);
    }
    detalhe.append(acoes);
  }
  detalhe.querySelectorAll("[data-req-detalhe-salvar]").forEach((button) => button.addEventListener("click", () => {
    if (typeof window.salvarAlteracoesItensRequisicao === "function") {
      window.salvarAlteracoesItensRequisicao(req, detalhe, button);
    }
  }));
  detalhe.querySelectorAll("[data-req-detalhe-assinatura]").forEach((button) => button.addEventListener("click", () => {
    if (typeof window.coletarEdicoesDoContainer === "function" && typeof window.houveAlteracaoNaoSalva === "function" &&
        window.houveAlteracaoNaoSalva(window.coletarEdicoesDoContainer(detalhe, req), req)) {
      showAlert("Salve as alterações de material/quantidade antes de continuar.", "err");
      return;
    }
    window.abrirAssinaturaRequisicao(req, button.dataset.reqDetalheAssinatura);
  }));
  detalhe.querySelectorAll("[data-req-detalhe-entrega]").forEach((button) => button.addEventListener("click", () => {
    if (typeof window.coletarEdicoesDoContainer === "function" && typeof window.houveAlteracaoNaoSalva === "function" &&
        window.houveAlteracaoNaoSalva(window.coletarEdicoesDoContainer(detalhe, req), req)) {
      showAlert("Salve as alterações de material/quantidade antes de continuar.", "err");
      return;
    }
    abrirEntregaReq(req);
  }));
  return detalhe;
}

function renderHistoricoRequisicoes() {
  const busca = document.getElementById("historicoReqBusca").value.trim().toLowerCase();
  const de = document.getElementById("historicoReqDe").value;
  const ate = document.getElementById("historicoReqAte").value;
  const encerradas = state.requisicoes.map(requisicaoComItens).filter((req) => !reqEmAberto(req) &&
    (!busca || req.id.toLowerCase().includes(busca)) &&
    (typeof correspondeBuscaGlobalReq !== "function" || correspondeBuscaGlobalReq(req)) &&
    dataDentroDoFiltro(req.entregas?.at(-1)?.data || req.criadoEm, de, ate));
  if (typeof vistaReq === "undefined" || vistaReq === "historico") {
    atualizarStatusBuscaGlobalReq?.(encerradas.length, "histórico");
  }
  const lista = document.getElementById("listaHistoricoReq");
  document.getElementById("statusHistoricoReq").textContent = encerradas.length
    ? `${encerradas.length} requisição(ões) encerrada(s) encontrada(s).`
    : "Nenhuma requisição encerrada encontrada. Entregas parciais ou pendentes continuam em aberto.";
  lista.innerHTML = encerradas.map((req) => {
    const situacao = estadoRequisicao(req);
    const assinaturas = (req.assinaturas || []).map((a) => {
      const itensAssinados = typeof window.descreverItensSnapshot === "function"
        ? window.descreverItensSnapshot(a.itens || [])
        : (a.itens || []).map((i) => `${i.material} × ${i.quantidade}`).join(", ");
      const nota = Number(a.revisao) !== Number(req.revisao)
        ? ` (preservada da rev. ${a.revisao}; assinada sobre: ${itensAssinados || "—"})`
        : ` (rev. ${a.revisao}; itens: ${itensAssinados || "—"})`;
      return `${a.papel}: ${a.nome || a.operador || "—"} · RE ${a.re || "—"} · ${a.data || "—"}${nota}`;
    }).join("; ") || "Nenhuma";
    const movimentos = state.movimentacoes.filter((mov) => mov.origem === req.id).map((mov) => `${mov.id} · ${mov.tipo} · ${mov.material} × ${mov.qtd}`).join("; ") || "Nenhuma";
    return `<article class="item-card req-history-card"><div class="item-head"><div><span class="eyebrow">HISTÓRICO SALVO · </span><br><strong>${htmlText(req.id)}</strong></div><span class="pill ${situacao === "Entregue" ? "ok" : "warn"}">${htmlText(situacao)}</span></div>` +
      `<p>Data: ${htmlText(req.entregas?.at(-1)?.data || req.criadoEm)} · ${htmlText(descreverSolicitanteReq(req))} · Revisão ${htmlText(req.revisao ?? 1)}</p>` +
      `<p>Finalidade / observação: ${htmlText(req.obs || "Não informada")}</p>${renderItensRequisicao(req, false)}<p>Assinaturas: ${htmlText(assinaturas)}</p><p>Movimentações vinculadas: ${htmlText(movimentos)}</p>${renderHistoricoReq(req)}` +
      `<button type="button" class="btn btn-primary btn-sm" data-historico-req="${htmlText(req.id)}" aria-label="Abrir detalhes da ${htmlText(req.id)}" aria-disabled="false">Abrir detalhes</button></article>`;
  }).join("") || "<p class=\"muted\">Nenhum registro para os filtros informados.</p>";
  lista.querySelectorAll("[data-historico-req]").forEach((button) => button.addEventListener("click", () => {
    setRequisitionMode("historico");
    selectedReqNumber = button.dataset.historicoReq;
    document.getElementById("consultaReqNumero").value = selectedReqNumber;
    renderRequisitionLookup();
    document.getElementById("resultadoConsultaReq").scrollIntoView({ behavior: "smooth", block: "start" });
  }));
}

document.getElementById("formHistoricoReq").addEventListener("submit", (event) => {
  event.preventDefault();
  renderHistoricoRequisicoes();
});
document.getElementById("formHistoricoReq").addEventListener("reset", () => setTimeout(renderHistoricoRequisicoes));

function htmlText(value) {
  const chars = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value ?? "").replace(/[&<>"']/g, (char) => chars[char]);
}

// MOVIMENTAÇÕES
function registrarMovimento(atual, tipo, material, qtd, origem, obs, dataHora = nowLabel()) {
  const mov = {
    id: "MOV-" + String(atual.movimentacoes.length + 1).padStart(3, "0"),
    dataHora, tipo, material, qtd, origem, obs
  };
  atual.movimentacoes.unshift(mov);
  return mov;
}

document.getElementById("tabelaMovimentacoes").addEventListener("click", (event) => {
  const botao = event.target.closest("button[data-origem]");
  if (!botao) return;
  const { origem, tipo } = botao.dataset;
  if (tipo === "ENTRADA") {
    const guide = state.guias.find((item) => item.id === origem);
    if (!guide) return;
    consultarOrigemGuia(guide);
  } else {
    switchTab("requisicoes");
    setRequisitionMode("abertas");
    abrirOrigemRequisicao(origem);
  }
});

function origemMovimento(mov) {
  const documentos = mov.tipo === "ENTRADA" ? state.guias : state.requisicoes;
  if (!documentos.some((documento) => documento.id === mov.origem)) return htmlText(mov.origem || "—");
  return '<button type="button" class="btn btn-secondary btn-sm" data-origem="' + htmlText(mov.origem) +
    '" data-tipo="' + htmlText(mov.tipo) + '">' + htmlText(mov.origem) + '</button>';
}

document.getElementById("filtroMovTipo").addEventListener("change", renderMovimentacoes);
document.getElementById("filtroMovBusca").addEventListener("input", renderMovimentacoes);

function renderMovimentacoes() {
  const tipo = document.getElementById("filtroMovTipo").value;
  const busca = document.getElementById("filtroMovBusca").value.trim().toLowerCase();
  const rows = state.movimentacoes.filter((m) => {
    if (tipo !== "TODOS" && m.tipo !== tipo) return false;
    if (busca && ![m.id, m.material, m.origem, m.nf, m.responsavel, m.obs].join(" ").toLowerCase().includes(busca)) return false;
    return true;
  });

  const tabela = document.getElementById("tabelaMovimentacoes");
  if (!rows.length) {
    tabela.innerHTML = '<tr><td colspan="7">Nenhuma movimentação encontrada.</td></tr>';
    return;
  }
  tabela.innerHTML = rows
    .map((m) => `
      <tr>
        <td>${htmlText(m.id)}</td>
        <td>${htmlText(m.dataHora)}</td>
        <td><span class="pill ${m.tipo === "ENTRADA" ? "ok" : "err"}">${m.tipo === "ENTRADA" ? "Entrada" : "Saída"}</span></td>
        <td>${htmlText(m.material)}</td>
        <td>${htmlText(m.qtd)}</td>
        <td>${origemMovimento(m)}${m.nf ? "<br>NF " + htmlText(m.nf) : ""}${m.responsavel ? "<br>Retirada por " + htmlText(m.responsavel) : ""}</td>
        <td>${htmlText(m.obs || "—")}</td>
      </tr>
    `).join("");
}

// INVENTÁRIO
document.getElementById("tabelaInventario").addEventListener("change", async (event) => {
  const campo = event.target.closest("input[data-contagem]");
  if (!campo) return;
  const num = campo.valueAsNumber;
  if (!Number.isSafeInteger(num) || num < 0) {
    const material = state.materiais.find((m) => m.codigo === campo.dataset.contagem);
    campo.value = material?.contagemFisica ?? "";
    showAlert("Informe uma contagem inteira maior ou igual a zero.", "err");
    return;
  }
  const resultado = await alterarEstadoDemo((atual) => {
    const mat = atual.materiais.find((m) => m.codigo === campo.dataset.contagem);
    if (!mat) return { erro: "Material não encontrado." };
    mat.contagemFisica = num;
  });
  if (resultado.erro) renderInventario();
  showAlert(resultado.erro || "Contagem física registrada. O saldo do sistema foi preservado.", resultado.erro ? "err" : "ok");
});

function renderInventario() {
  document.getElementById("tabelaInventario").innerHTML = state.materiais
    .map((m) => {
      const diff = m.contagemFisica - m.saldo;
      const hoje = new Date().toISOString().slice(0, 10);
      const limite = new Date(); limite.setDate(limite.getDate() + 60);
      const limiteTexto = limite.toISOString().slice(0, 10);
      const validadeStatus = !m.validade ? "Sem validade cadastrada" : m.validade < hoje ? "Vencido" : m.validade <= limiteTexto ? "Vence em até 60 dias" : "Válido";
      const status = diff === 0
        ? `<span class="pill ok">Igual</span>`
        : `<span class="pill err">Divergência (${diff > 0 ? "+" : ""}${diff})</span>`;
      return `
        <tr>
          <td>${htmlText(m.codigo)}</td>
          <td>${htmlText(m.nome)}</td>
          <td>${htmlText(m.saldo)}</td>
          <td>${htmlText(m.reservado)}</td>
          <td>${m.saldo - m.reservado}</td>
          <td>${htmlText(m.validade || "—")} · <span class="pill ${validadeStatus === "Válido" ? "ok" : "warn"}">${htmlText(validadeStatus)}</span></td>
          <td><input type="number" min="0" value="${htmlText(m.contagemFisica)}" style="width:90px" step="1" data-contagem="${htmlText(m.codigo)}" aria-label="Contagem física de ${htmlText(m.codigo)}" /></td>
          <td>${status}</td>
        </tr>
      `;
    }).join("");
}

// BACKUP & RESTAURAÇÃO COM SHA-256
async function buildBackupEnvelope() {
  const dados = lerEstadoAtual();
  const payloadStr = JSON.stringify(dados);
  const hash = await sha256Hex(payloadStr);
  return {
    backupFormat: "ALMOX-BACKUP-V1",
    exportedAt: new Date().toISOString(),
    sha256: hash,
    state: dados
  };
}

async function saveLocalSnapshot() {
  const env = await buildBackupEnvelope();
  localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(env));
  document.getElementById("lastBackupInfo").innerHTML =
    `<strong>Snapshot salvo no navegador</strong><br/>Data: ${env.exportedAt}<br/>SHA-256: <code>${env.sha256}</code>`;
  showAlert("Snapshot local salvo com hash SHA-256.", "ok");
}

document.getElementById("btnQuickBackup").addEventListener("click", saveLocalSnapshot);
document.getElementById("btnSaveLocalSnapshot").addEventListener("click", saveLocalSnapshot);

document.getElementById("btnExportBackup").addEventListener("click", async () => {
  const env = await buildBackupEnvelope();
  const blob = new Blob([JSON.stringify(env, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `almoxarifado-backup-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.json`;
  a.click();
  URL.revokeObjectURL(url);
  document.getElementById("lastBackupInfo").innerHTML =
    `<strong>Backup JSON exportado</strong><br/>Data: ${env.exportedAt}<br/>SHA-256: <code>${env.sha256}</code>`;
  showAlert("Backup JSON gerado e baixado com hash SHA-256.", "ok");
});

async function restoreFromEnvelope(env, origemLabel) {
  const log = document.getElementById("restoreLog");
  if (!env || env.backupFormat !== "ALMOX-BACKUP-V1" || !env.state || !env.sha256) {
    showAlert("Arquivo de backup inválido.", "err");
    return;
  }
  const calcHash = await sha256Hex(JSON.stringify(env.state));
  if (calcHash !== env.sha256) {
    log.classList.remove("hidden");
    log.textContent = "Falha de integridade. Esperado " + env.sha256 + " · Calculado " + calcHash;
    showAlert("Restauração bloqueada: hash SHA-256 não confere.", "err");
    return;
  }
  const resultado = await alterarEstadoDemo(() => ({ estado: env.state }));
  if (resultado.erro) {
    showAlert(resultado.erro, "err");
    return;
  }
  log.classList.remove("hidden");
  log.textContent = "Restauração comprovada (" + origemLabel + ") · Backup de " + env.exportedAt + " · SHA-256 " + calcHash;
  showAlert("Backup restaurado com integridade SHA-256 confirmada.", "ok");
}

document.getElementById("btnRestoreFile").addEventListener("click", async () => {
  const input = document.getElementById("fileRestore");
  if (!input.files || !input.files[0]) {
    showAlert("Selecione um arquivo .json de backup primeiro.", "err");
    return;
  }
  try {
    const text = await input.files[0].text();
    const env = JSON.parse(text);
    await restoreFromEnvelope(env, input.files[0].name);
  } catch (e) {
    showAlert("Erro ao ler o arquivo JSON de backup.", "err");
  }
});

document.getElementById("btnRestoreSnapshot").addEventListener("click", async () => {
  const raw = localStorage.getItem(SNAPSHOT_KEY);
  if (!raw) {
    showAlert("Nenhum snapshot salvo no navegador ainda.", "err");
    return;
  }
  await restoreFromEnvelope(JSON.parse(raw), "Snapshot do Navegador");
});

document.getElementById("btnResetDemo").addEventListener("click", async () => {
  const resultado = await alterarEstadoDemo(() => ({ estado: createInitialState() }));
  showAlert(resultado.erro || "Ambiente restaurado para a massa  inicial.", resultado.erro ? "err" : "info");
});

document.addEventListener("click", (evento) => {
  const botao = evento.target.closest("[data-acao-endereco]");
  if (botao) conferirEnderecoControle(botao);
});
document.addEventListener("keydown", (evento) => {
  if (evento.key === "Enter" && evento.target.matches("[data-leitura-endereco]")) {
    evento.preventDefault();
    conferirEnderecoControle(evento.target);
  }
});

// A Balança começa vazia: o operador abre um pedido e seleciona os itens.
novaLinhaReq();
renderAll();
const abaInicial = new URLSearchParams(window.location.search).get("aba");
if (["inicio", "guias", "balanca", "requisicoes", "movimentacoes", "inventario", "backup"].includes(abaInicial)) {
  switchTab(abaInicial);
}






