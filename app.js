const STORAGE_KEY = "almox_previa_fluxos_1_1";
const SNAPSHOT_KEY = STORAGE_KEY + "_snapshot";

// O catálogo acompanha o ZIP e também atende às guias salvas nas versões anteriores.
const cadastroMateriaisDemo = new Map([
  ["10001", { nome: "Luva Nitrílica ", setor: "Almoxarifado", endereco: "Corredor A · Estante 02 · Nível 3 · Caixa 04", qr: "QR-ALM-10001", foto: "assets/10001-luva-nitrilica-v2.png", validadeIndeterminada: true }],
  ["10002", { nome: "Óculos de Proteção", setor: "Almoxarifado", endereco: "Corredor B · Estante 01 · Nível 2 · Caixa 07", qr: "QR-ALM-10002", foto: "assets/10002-oculos-protecao-v2.png", validadeIndeterminada: true }],
  ["10003", { nome: "Parafuso Inox M8 ", setor: "Almoxarifado", endereco: "Corredor C · Gaveta 12 · Divisória 05", qr: "QR-ALM-10003", foto: "assets/10003-parafuso-inox-v2.png", validadeIndeterminada: true }]
]);

[
  ["10004", { nome: "Papel A4 75 g", setor: "Administrativo", foto: "assets/10004-papel-a4-v2.png", validadeIndeterminada: true }],
  ["10005", { nome: "Caneta Esferográfica Azul", setor: "Administrativo", foto: "assets/10005-caneta-azul-v2.png", validadeIndeterminada: true }],
  ["10006", { nome: "Fita Isolante 20 m", setor: "Manutenção", endereco: "Corredor E · Estante 02 · Nível 2 · Caixa 06", qr: "QR-ALM-10006", foto: "assets/10006-fita-isolante-v2.png?v=catalogo-20261206", validadeIndeterminada: true }],
  ["10007", { nome: "Chave Phillips PH2", setor: "Manutenção", endereco: "Corredor E · Painel 01 · Gancho 08", qr: "QR-ALM-10007", foto: "assets/10007-chave-phillips-v2.png?v=catalogo-20261206", validadeIndeterminada: true }],
  ["10008", { nome: "Protetor Auricular Plug", setor: "Almoxarifado", endereco: "Corredor F · Estante 01 · Nível 2 · Caixa 03", qr: "QR-ALM-10008", foto: "assets/10008-protetor-auricular-v2.png?v=catalogo-20261206", validadeIndeterminada: true }],
  ["10009", { nome: "Capacete de Segurança", setor: "Almoxarifado", endereco: "Corredor F · Estante 04 · Nível 1 · Caixa 01", qr: "QR-ALM-10009", foto: "assets/10009-capacete-v2.png", validadeIndeterminada: true }],
  ["10010", { nome: "Estilete Retrátil", setor: "Manutenção", foto: "assets/10010-estilete-v2.png", validadeIndeterminada: true }],
  ["10011", { nome: "Arruela Inox", setor: "Manutenção", foto: "assets/10011-arruela-v2.png", validadeIndeterminada: true }],
  ["10012", { nome: "Porca Sextavada", setor: "Manutenção", foto: "assets/10012-porca-v2.png", validadeIndeterminada: true }],
  ["10013", { nome: "Furadeira sem Bateria", setor: "Manutenção", foto: "assets/10013-furadeira-v2.png", validadeIndeterminada: true }],
  ["10014", { nome: "Colete Refletivo", setor: "Segurança", foto: "assets/10014-colete-v2.png", validadeIndeterminada: true }]
].forEach(([codigo, cadastro]) => cadastroMateriaisDemo.set(codigo, cadastro));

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
    numero: "PED-001", nf: "NF-2026-005", fornecedor: "Fornecedor Aurora", transportadora: "Transportadora Aurora",
    pesoNF: "12,555", itens: [
      { id: "ped001-luva", material: "10001", qtd: 10, solicitante: "Roberto" },
      { id: "ped001-oculos", material: "10002", qtd: 4, solicitante: "Maria" },
      { id: "ped001-parafuso", material: "10003", qtd: 8, solicitante: "Roberto" }
    ]
  },
  {
    numero: "PED-002", nf: "NF-2026-006", fornecedor: "Fornecedor Horizonte", transportadora: "Transportadora Horizonte",
    pesoNF: "3,200", itens: [
      { id: "ped002-luva", material: "10001", qtd: 3, solicitante: "Roberto" },
      { id: "ped002-oculos", material: "10002", qtd: 2, solicitante: "Roberto" }
    ]
  },
  {
    numero: "PED-003", nf: "NF-2026-007", fornecedor: "Fornecedor Cedro", transportadora: "Transportadora Cedro",
    pesoNF: "8,750", itens: [
      { id: "ped003-luva", material: "10001", qtd: 6, solicitante: "Roberto" },
      { id: "ped003-oculos", material: "10002", qtd: 3, solicitante: "Maria" },
      { id: "ped003-parafuso", material: "10003", qtd: 12, solicitante: "João" }
    ]
  },
  {
    numero: "PED-TESTE-001", nf: "NF-TESTE-001", fornecedor: "Fornecedor Norte", transportadora: "Transportadora Norte",
    pesoNF: "15,500", itens: [
      { id: "pedteste001-fita", material: "10006", qtd: 8, solicitante: "Roberto" },
      { id: "pedteste001-chave", material: "10007", qtd: 2, solicitante: "Maria" },
      { id: "pedteste001-protetor", material: "10008", qtd: 5, solicitante: "Marina" },
      { id: "pedteste001-estilete", material: "10010", qtd: 3, solicitante: "Ricardo" }
    ]
  },
  {
    numero: "PED-TESTE-002", nf: "NF-TESTE-002", fornecedor: "Fornecedor Sul", transportadora: "Transportadora Sul",
    pesoNF: "22,750", itens: [
      { id: "pedteste002-arruela", material: "10011", qtd: 12, solicitante: "João" },
      { id: "pedteste002-porca", material: "10012", qtd: 12, solicitante: "Maria" },
      { id: "pedteste002-furadeira", material: "10013", qtd: 2, solicitante: "Ricardo" },
      { id: "pedteste002-colete", material: "10014", qtd: 4, solicitante: "Marina" }
    ]
  },
  {
    numero: "PED-TESTE-003", nf: "NF-TESTE-003", fornecedor: "Fornecedor Centro", transportadora: "Transportadora Centro",
    pesoNF: "9,250", itens: [
      { id: "pedteste003-luva", material: "10001", qtd: 10, solicitante: "Roberto" },
      { id: "pedteste003-papel", material: "10004", qtd: 5, solicitante: "Marina" },
      { id: "pedteste003-capacete", material: "10009", qtd: 3, solicitante: "João" }
    ]
  },
  {
    numero: "PED-TESTE-004", nf: "NF-TESTE-004", fornecedor: "Fornecedor Leste", transportadora: "Transportadora Leste",
    pesoNF: "18,430", itens: [
      { id: "pedteste004-caneta", material: "10005", qtd: 6, solicitante: "Ricardo" },
      { id: "pedteste004-arruela", material: "10011", qtd: 14, solicitante: "Marina" },
      { id: "pedteste004-colete", material: "10014", qtd: 2, solicitante: "João" }
    ]
  },
  {
    numero: "PED-TESTE-005", nf: "NF-TESTE-005", fornecedor: "Fornecedor Oeste", transportadora: "Transportadora Oeste",
    pesoNF: "11,275", itens: [
      { id: "pedteste005-capacete", material: "10009", qtd: 2, solicitante: "Roberto" },
      { id: "pedteste005-furadeira", material: "10013", qtd: 1, solicitante: "Maria" },
      { id: "pedteste005-papel", material: "10004", qtd: 8, solicitante: "Marina" },
      { id: "pedteste005-estilete", material: "10010", qtd: 3, solicitante: "Ricardo" }
    ]
  },
  {
    numero: "PED-TESTE-006", nf: "NF-TESTE-006", fornecedor: "Fornecedor Sul", transportadora: "Transportadora Rota Sul",
    pesoNF: "7,860", itens: [
      { id: "pedteste006-luva", material: "10001", qtd: 12, solicitante: "Maria" },
      { id: "pedteste006-oculos", material: "10002", qtd: 4, solicitante: "João" },
      { id: "pedteste006-chave", material: "10007", qtd: 2, solicitante: "Roberto" }
    ]
  }
,

];

// Pedidos sintéticos exclusivos da aba Testes. Só entram na Balança quando selecionados lá.
const pedidosBalancaTeste = [
  {
    numero: "PED-004", nf: "NF-2026-008", fornecedor: "Fornecedor Pinheiro", transportadora: "Transportadora Rota Pinheiro",
    pesoNF: "2,840", itens: [
      { id: "ped004-10001", material: "10001", qtd: 5, solicitante: "Roberto" },
      { id: "ped004-10006", material: "10006", qtd: 4, solicitante: "Marina" }
    ]
  },
  {
    numero: "PED-005", nf: "NF-2026-009", fornecedor: "Fornecedor Vale", transportadora: "Transportadora Rota Vale",
    pesoNF: "6,120", itens: [
      { id: "ped005-10002", material: "10002", qtd: 3, solicitante: "Maria" },
      { id: "ped005-10007", material: "10007", qtd: 1, solicitante: "Ricardo" }
    ]
  },
  {
    numero: "PED-006", nf: "NF-2026-010", fornecedor: "Fornecedor Aurora", transportadora: "Transportadora Rota Aurora",
    pesoNF: "11,300", itens: [
      { id: "ped006-10003", material: "10003", qtd: 10, solicitante: "João" },
      { id: "ped006-10010", material: "10010", qtd: 2, solicitante: "Roberto" }
    ]
  },
  {
    numero: "PED-007", nf: "NF-2026-011", fornecedor: "Fornecedor Horizonte", transportadora: "Transportadora Rota Horizonte",
    pesoNF: "4,670", itens: [
      { id: "ped007-10004", material: "10004", qtd: 6, solicitante: "Marina" },
      { id: "ped007-10005", material: "10005", qtd: 8, solicitante: "Maria" }
    ]
  },
  {
    numero: "PED-008", nf: "NF-2026-012", fornecedor: "Fornecedor Cedro", transportadora: "Transportadora Rota Cedro",
    pesoNF: "13,250", itens: [
      { id: "ped008-10008", material: "10008", qtd: 5, solicitante: "Ricardo" },
      { id: "ped008-10009", material: "10009", qtd: 2, solicitante: "João" }
    ]
  },
  {
    numero: "PED-009", nf: "NF-2026-013", fornecedor: "Fornecedor Pinheiro", transportadora: "Transportadora Rota Pinheiro",
    pesoNF: "3,910", itens: [
      { id: "ped009-10011", material: "10011", qtd: 10, solicitante: "Maria" },
      { id: "ped009-10012", material: "10012", qtd: 8, solicitante: "Roberto" }
    ]
  },
  {
    numero: "PED-010", nf: "NF-2026-014", fornecedor: "Fornecedor Vale", transportadora: "Transportadora Rota Vale",
    pesoNF: "17,600", itens: [
      { id: "ped010-10013", material: "10013", qtd: 1, solicitante: "Ricardo" },
      { id: "ped010-10014", material: "10014", qtd: 3, solicitante: "Marina" }
    ]
  },
  {
    numero: "PED-011", nf: "NF-2026-015", fornecedor: "Fornecedor Aurora", transportadora: "Transportadora Rota Aurora",
    pesoNF: "5,480", itens: [
      { id: "ped011-10001", material: "10001", qtd: 7, solicitante: "João" },
      { id: "ped011-10002", material: "10002", qtd: 2, solicitante: "Roberto" }
    ]
  },
  {
    numero: "PED-012", nf: "NF-2026-016", fornecedor: "Fornecedor Horizonte", transportadora: "Transportadora Rota Horizonte",
    pesoNF: "9,730", itens: [
      { id: "ped012-10003", material: "10003", qtd: 6, solicitante: "Maria" },
      { id: "ped012-10006", material: "10006", qtd: 3, solicitante: "Ricardo" }
    ]
  },
  {
    numero: "PED-013", nf: "NF-2026-017", fornecedor: "Fornecedor Cedro", transportadora: "Transportadora Rota Cedro",
    pesoNF: "7,110", itens: [
      { id: "ped013-10007", material: "10007", qtd: 2, solicitante: "Marina" },
      { id: "ped013-10010", material: "10010", qtd: 4, solicitante: "João" }
    ]
  }
];

function garantirViasVinculadas(guia, data = nowLabel()) {
  if (!guia || guia.segundaVia) return false;
  guia.segundaVia = {
    guiaId: guia.id,
    destinatario: "Almoxarifado · 2ª via operacional",
    enviadaEm: data,
    assinaturaAlmoxarifado: null,
    viasIguais: true,
    viaBalanca: "1ª via · Balança",
    viaOperacional: "2ª via · Almoxarifado · conferência e entrega por solicitante",
    etapa: "aguardando_conferencia_almoxarifado",
    historico: []
  };
  return true;
}

function criarRequisicoesDemoAguardandoEntrega() {
  const exemplos = [
    ["Ana", "2101", "Manutenção", "CC-MANUT", "10002", 2, "10010", 1],
    ["Bruno", "2102", "Oficina", "CC-OFICINA", "10003", 4, "10007", 2],
    ["Carla", "2103", "Elétrica", "CC-ELETRICA", "10001", 3, "10006", 2],
    ["Daniel", "2104", "Obras", "CC-OBRAS", "10009", 1, "10014", 2],
    ["Elisa", "2105", "Manutenção", "CC-MANUT", "10004", 5, "10005", 4],
    ["Felipe", "2106", "Oficina", "CC-OFICINA", "10011", 6, "10012", 6],
    ["Gabriela", "2107", "Almoxarifado", "CC-ALMOX", "10008", 2, "10002", 1],
    ["Henrique", "2108", "Elétrica", "CC-ELETRICA", "10013", 1, "10003", 2],
    ["Isabela", "2109", "Obras", "CC-OBRAS", "10006", 3, "10001", 2],
    ["Lucas", "2110", "Manutenção", "CC-MANUT", "10007", 2, "10010", 2]
  ];
  return exemplos.map((exemplo, indice) => {
    const [solicitante, re, setor, centroCusto, material1, qtd1, material2, qtd2] = exemplo;
    const numero = String(indice + 101).padStart(3, "0");
    return {
      id: `REQ-${numero}`, solicitante, re, criador: "Operador DEMO", setor, centroCusto,
      revisao: 1, versao: 0,
      itens: [
        { id: `req${numero}-linha-1`, material: material1, centroCusto, qtdSolicitada: qtd1, qtdEntregue: 0, qtdCancelada: 0 },
        { id: `req${numero}-linha-2`, material: material2, centroCusto, qtdSolicitada: qtd2, qtdEntregue: 0, qtdCancelada: 0 }
      ],
      assinaturas: [], entregas: [], historico: [],
      obs: "Exemplo fictício aguardando entrega", somenteTeste: true,
      criadoEm: `2026-12-${String(5 + (indice % 4)).padStart(2, "0")} ${String(8 + (indice % 8)).padStart(2, "0")}:00`
    };
  });
}

function marcarRequisicoesTesteComoIsoladas(atual) {
  const idsTeste = new Set(criarRequisicoesDemoAguardandoEntrega().map((req) => req.id));
  let mudou = false;
  for (const req of atual.requisicoes || []) {
    if (idsTeste.has(req.id) && !req.somenteTeste) {
      req.somenteTeste = true;
      mudou = true;
    }
  }
  return mudou;
}

window.requisicoesTesteDemo = criarRequisicoesDemoAguardandoEntrega();

function createInitialState() {
  const itemParcial = {
    id: "linha-1", material: "10001", centroCusto: "CC-OFICINA",
    qtdSolicitada: 10, qtdEntregue: 0, qtdCancelada: 0
  };
  return {
    version: "LOCAL-1.1.78-fluxo",
    createdAt: new Date().toISOString(),
    materiais: [
      { codigo: "10001", saldo: 30, reservado: 14, contagemFisica: 30, validade: "2027-01-20" },
      { codigo: "10002", saldo: 30, reservado: 4, contagemFisica: 30, validade: "2026-12-20" },
      { codigo: "10003", saldo: 111, reservado: 1, contagemFisica: 110, validade: "2027-03-15" }
    ].map((material) => ({ ...material, nome: cadastroMateriaisDemo.get(material.codigo).nome })),
    guias: [
      {
        id: "GUIA-001",
        nf: "NF-2026-001",
        fornecedor: "Fornecedor Aurora",
        material: "10001",
        solicitante: "Roberto",
        qtd: 20,
        pesoNF: "12,555",
        pesoBalanca: "12,555",
        migoOk: true,
        miroOk: true,
        status: "Aguardando Chegada",
        criadoEm: "2026-12-02 08:10",
        itens: [{ id: "guia001-luva", material: "10001", qtd: 20, solicitante: "Roberto", assinaturas: {} }]
      },
      {
        id: "GUIA-002", nf: "NF-2026-002", fornecedor: "Fornecedor Aurora",
        material: "10003", qtd: 8, pesoNF: "2,400", pesoBalanca: "2,400",
        solicitante: "Maria",
         migoOk: true, miroOk: true, status: "Aguardando Chegada", criadoEm: "2026-12-02 10:00",
         itens: [{ id: "linha-1", material: "10003", qtd: 8, solicitante: "Maria", assinaturas: {} }]
      },
      {
        id: "GUIA-003", nf: "NF-2026-003", fornecedor: "Fornecedor Horizonte",
        solicitante: "Roberto", pesoNF: "3,200", pesoBalanca: "3,200",
        migoOk: true, miroOk: true, status: "Aguardando Chegada", criadoEm: "2026-12-04 08:30",
        itens: [
          { id: "guia003-luva", material: "10001", qtd: 3, solicitante: "Roberto" },
          { id: "guia003-oculos", material: "10002", qtd: 2, solicitante: "Roberto" },
          { id: "guia003-avental", material: "10003", qtd: 1, solicitante: "Maria" }
        ]
      }
      ,{
        id: "GUIA-004-ALMOX", nf: "NF-2026-008", fornecedor: "Fornecedor Almoxarifado ",
        solicitante: "Almoxarifado", pesoNF: "4,100", pesoBalanca: "4,100",
        migoOk: true, miroOk: true, status: "Aguardando Chegada", criadoEm: "2026-12-04 09:10",
        itens: [
          { id: "guia004-almox-luva", material: "10001", qtd: 2, solicitante: "Almoxarifado", setor: "Almoxarifado" },
          { id: "guia004-cedro-oculos", material: "10002", qtd: 1, solicitante: "Maria", setor: "Manutenção" }
        ]
      }
    ],
    requisicoes: [
      {
        id: "REQ-001",
        solicitante: "Roberto", re: "2001", criador: "Operador A", centroCusto: "CC-OFICINA",
        setor: "Oficina",
        versao: 1, revisao: 1, itens: [itemParcial],
        assinaturas: [],
        entregas: [],
        historico: [],
        obs: "Requisição fictícia em aberto",
        criadoEm: "2026-12-02 09:00"
      },
      {
        id: "REQ-002",
        solicitante: "João", re: "2002", criador: "Operador A", revisao: 1, versao: 0,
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
        id: "REQ-003", solicitante: "Maria", re: "2003", criador: "Operador A",
        setor: "Manutenção", revisao: 1, versao: 1,
        itens: [{ id: "linha-1", material: "10003", centroCusto: "CC-MANUT", qtdSolicitada: 1, qtdEntregue: 0, qtdCancelada: 0 }],
        assinaturas: [], entregas: [], historico: [],
        obs: "Requisição fictícia em aberto", criadoEm: "2026-12-02 10:00"
      },
    ],
    movimentacoes: []
  };
}

let state = loadState();

function loadState() {
  let raw = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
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
      const transportadorasAtualizadas = preencherTransportadorasExistentes(salvo);
      corrigido = corrigido || transportadorasAtualizadas;
      for (const guia of salvo.guias || []) {
        corrigido = garantirItensDaGuia(guia) || corrigido;
        corrigido = sincronizarAssinaturasDuasViasAlmoxarifado(guia) || corrigido;
      }
      if (corrigido) localStorage.setItem(STORAGE_KEY, JSON.stringify(salvo));
      const requisicoesTesteIsoladas = marcarRequisicoesTesteComoIsoladas(salvo);
      const guiasAmpliadas = garantirCinquentaGuias(salvo);
      const assinaturasSimuladas = adicionarSimulacoesAssinatura(salvo);
      const materiaisAmpliados = ampliarMassaComMateriais(salvo);
      const registrosAlinhados = alinharRegistrosAoCatalogo(salvo);
      if (requisicoesTesteIsoladas || guiasAmpliadas || assinaturasSimuladas || materiaisAmpliados || registrosAlinhados || salvo.version !== "LOCAL-1.1.78-fluxo") { salvo.version = "LOCAL-1.1.78-fluxo"; localStorage.setItem(STORAGE_KEY, JSON.stringify(salvo)); }
      return salvo;
    }
  } catch (e) {
    // Recupera a cópia DEMO quando uma versão anterior deixou um marcador
    // inválido (por exemplo, a string literal "undefined") no armazenamento.
    if (raw === "undefined" || raw === "null") {
      try { localStorage.removeItem(STORAGE_KEY); } catch (erroDeLimpeza) {}
    }
  }
  const inicial = criarMassaInicialCompleta();
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(inicial)); } catch (erroDePersistenciaInicial) {}
  return inicial;
}

// Compartilhado pelo primeiro carregamento e pelo botão de reset para que a
// massa inicial não mude de tamanho depois do primeiro reload.
function criarMassaInicialCompleta() {
  const inicial = createInitialState();
  inicial.guias.forEach((guia) => garantirViasVinculadas(guia, guia.criadoEm || nowLabel()));
  garantirCinquentaGuias(inicial);
  ampliarMassaComMateriais(inicial);
  alinharRegistrosAoCatalogo(inicial);
  adicionarSimulacoesAssinatura(inicial);
  preencherTransportadorasExistentes(inicial);
  return inicial;
}

// Migra registros antigos para que a transportadora fique gravada no pedido
// de entrada e na Guia, sem apagar os demais dados da DEMO.
function preencherTransportadorasExistentes(atual) {
  let mudou = false;
  for (const guia of atual.guias || []) {
    const transportadora = String(guia.transportadora || transportadoraDoFornecedor(guia.fornecedor) || "").trim();
    if (transportadora && guia.transportadora !== transportadora) { guia.transportadora = transportadora; mudou = true; }
  }
  return mudou;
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

function assinaturaSimuladaDataUrl(seed = "assinatura") {
  const variacao = [...String(seed)].reduce((total, caractere) => total + caractere.charCodeAt(0), 0) % 18;
  const deslocamento = 52 + variacao;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="120" viewBox="0 0 420 120"><rect width="420" height="120" fill="white"/><path d="M18 ${deslocamento} C 55 20, 75 98, 112 ${deslocamento - 12} S 172 28, 205 ${deslocamento} S 270 92, 300 ${deslocamento - 10} S 350 35, 402 ${deslocamento}" fill="none" stroke="#14213d" stroke-width="5" stroke-linecap="round"/><path d="M36 94 C 132 82, 258 104, 386 86" fill="none" stroke="#b10f2e" stroke-width="2" stroke-linecap="round"/></svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

function adicionarSimulacoesAssinatura(atual) {
  let mudou = false;
  const preencher = (registro, chave) => {
    if (registro && (!registro.imagem || (registro.imagem.startsWith?.("data:image/png;base64,") && registro.imagem.length <= 300))) {
      registro.imagem = assinaturaSimuladaDataUrl(chave);
      mudou = true;
    }
  };
  for (const guia of atual.guias || []) {
    for (const [papel, assinatura] of Object.entries(guia.assinaturas || {})) preencher(assinatura, `${guia.id}-${papel}`);
    for (const item of itensDaGuia(guia)) {
      for (const [papel, assinatura] of Object.entries(item.assinaturas || {})) preencher(assinatura, `${guia.id}-${item.id}-${papel}`);
    }
  }
  for (const req of atual.requisicoes || []) {
    for (const assinatura of req.assinaturas || []) preencher(assinatura, `${req.id}-${assinatura.papel}-${assinatura.revisao}`);
  }
  return mudou;
}

function ampliarMassaComMateriais(atual) {
  const catalogo = [...cadastroMateriaisDemo.keys()];
  const agora = "2026-12-05 09:00";
  let mudou = false;
  for (const codigo of catalogo) {
    const cadastro = cadastroMateriaisDemo.get(codigo);
    const existente = atual.materiais.find((item) => item.codigo === codigo);
    if (existente && cadastro?.validadeIndeterminada && existente.validade) {
      delete existente.validade;
      existente.validadeIndeterminada = true;
      mudou = true;
    } else if (existente && cadastro?.validade && existente.validade !== cadastro.validade) {
      existente.validade = cadastro.validade;
      delete existente.validadeIndeterminada;
      mudou = true;
    }
    if (existente && cadastro?.validadeIndeterminada && !existente.validadeIndeterminada) {
      existente.validadeIndeterminada = true;
      mudou = true;
    }
    if (!existente) {
      atual.materiais.push({
        codigo, saldo: 40, reservado: 0, contagemFisica: 40,
        ...(cadastro.validade ? { validade: cadastro.validade } : {}),
        validadeIndeterminada: Boolean(cadastro.validadeIndeterminada),
        nome: cadastro.nome
      });
      mudou = true;
    }
  }
  // Registros persistidos já têm identidade de material. Nunca os reindexe
  // durante o carregamento: isso corrompe Guias antigas e recém-geradas após F5.
  const garantirMaterial = (item, indice) => {
    if (!item || item.material) return;
    const codigo = catalogo[indice % catalogo.length];
    item.material = codigo;
    mudou = true;
  };
  (atual.guias || []).forEach((guia, indice) => itensDaGuia(guia).forEach((item, itemIndice) => garantirMaterial(item, indice * 2 + itemIndice)));
  (atual.requisicoes || []).forEach((req, indice) => {
    (req.itens || []).forEach((item, itemIndice) => garantirMaterial(item, indice * 3 + itemIndice));
    if (req.id === "REQ-001" && !req.entregas?.length && (req.itens || []).some((item) => Number(item.qtdEntregue) > 0)) {
      const item = req.itens.find((registro) => Number(registro.qtdEntregue) > 0);
      req.entregas = [{ id: "REQ-001-ENT-1", operador: "Operador A", data: "2026-12-02 09:12", revisao: req.revisao || 1, conferirEm: "03/12/2026", itens: [{ id: item.id, material: item.material, quantidade: Number(item.qtdEntregue) }] }];
      mudou = true;
    }
    if (!reqEmAberto(requisicaoComItens(req))) {
      const nomes = { aprovador: "Ana Aprovadora", almoxarife: "Carlos Almoxarife", recebedor: /almoxarifado/i.test(req.solicitante || "") ? "Marcos Almoxarifado" : (req.solicitante || "Solicitante") };
      if ((req.assinaturas || []).length !== 3) {
        const item = req.itens?.[0];
        req.assinaturas = ["aprovador", "almoxarife", "recebedor"].map((papel, assinaturaIndice) => ({
          papel, nome: nomes[papel], operador: nomes[papel], re: papel === "recebedor" ? (req.re || "2001") : papel === "almoxarife" ? "1001" : "3001",
          revisao: req.revisao || 1, data: agora, imagem: assinaturaSimuladaDataUrl(`${req.id}-${papel}`),
          itens: item ? [{ material: item.material, centroCusto: item.centroCusto, quantidade: item.qtdSolicitada }] : []
        }));
        mudou = true;
      }
      // Assinaturas persistidas são evidência histórica. Não reescrever nome,
      // RE, desenho ou revisão no carregamento/F5.
    }
  });
  return mudou;
}

// Após trocar a massa para o catálogo completo, os registros antigos ainda
// podem carregar material/observação de uma distribuição anterior. Recalcula
// todas as referências derivadas pelo código e pelo itemId, sem sobrescrever
// assinaturas ou quantidades.
function alinharRegistrosAoCatalogo(atual) {
  let mudou = false;
  const cadastro = (codigo) => cadastroMateriaisDemo.get(String(codigo));
  const alinharItem = (item) => {
    const codigo = String(item?.material || "");
    if (!cadastro(codigo)) return;
    if (item.material !== codigo) { item.material = codigo; mudou = true; }
    const nome = cadastro(codigo).nome;
    if (item.nome && item.nome !== nome) { item.nome = nome; mudou = true; }
    if (item.foto && item.foto !== cadastro(codigo).foto) { item.foto = cadastro(codigo).foto; mudou = true; }
  };
  const itemDaOrigem = (origem, itemId) => {
    const guia = atual.guias?.find((item) => item.id === origem);
    if (guia) return itensDaGuia(guia).find((item) => item.id === itemId) || itensDaGuia(guia)[0];
    const req = atual.requisicoes?.find((item) => item.id === origem);
    if (req) return req.itens?.find((item) => item.id === itemId) || req.itens?.[0];
    return null;
  };
  for (const guia of atual.guias || []) {
    const itens = itensDaGuia(guia);
    itens.forEach(alinharItem);
    if (itens[0]) {
      if (guia.material !== itens[0].material) { guia.material = itens[0].material; mudou = true; }
      const nome = cadastro(itens[0].material)?.nome;
      if (guia.nome && guia.nome !== nome) { guia.nome = nome; mudou = true; }
    }
  }
  for (const req of atual.requisicoes || []) {
    (req.itens || []).forEach(alinharItem);
    const primeiro = req.itens?.[0];
    const nome = cadastro(primeiro?.material)?.nome;
    if (primeiro && typeof req.obs === "string" && /^Cadastro de teste\s+\d+\s*:/i.test(req.obs)) {
      const prefixo = req.obs.slice(0, req.obs.indexOf(":") + 1);
      const novaObs = `${prefixo} ${nome || primeiro.material}`;
      if (req.obs !== novaObs) { req.obs = novaObs; mudou = true; }
    }
    for (const entrega of req.entregas || []) {
      for (const item of entrega.itens || []) {
        const origem = req.itens?.find((registro) => registro.id === item.id) || primeiro;
        if (origem && item.material !== origem.material) { item.material = origem.material; mudou = true; }
      }
    }
    for (const assinatura of req.assinaturas || []) {
      for (const item of assinatura.itens || []) {
        const origem = req.itens?.find((registro) => registro.material === item.material) || primeiro;
        if (origem && item.material !== origem.material) { item.material = origem.material; mudou = true; }
      }
    }
  }
  for (const mov of atual.movimentacoes || []) {
    const origem = itemDaOrigem(mov.origem, mov.itemId);
    if (origem && mov.material !== origem.material) { mov.material = origem.material; mudou = true; }
  }
  return mudou;
}

function garantirCinquentaGuias(atual) {
  const solicitantes = [["Roberto", "2001", "Oficina", "CC-OFICINA"], ["Maria", "2002", "Manutenção", "CC-MANUT"], ["João", "2003", "Elétrica", "CC-ELETRICA"], ["Marina", "2004", "Obras", "CC-OBRAS"], ["Almoxarifado", "1001", "Almoxarifado", "CC-ALMOX"]];
  const materiais = ["10001", "10002", "10003", "10004", "10005", "10006", "10007", "10008", "10009", "10010", "10011", "10012", "10013", "10014"];
  const fornecedores = ["Fornecedor Aurora", "Fornecedor Horizonte", "Fornecedor Cedro", "Fornecedor Pinheiro", "Fornecedor Vale"];
  const agora = "2026-12-05 09:00";
  let mudou = false;
  for (let indice = atual.guias.length + 1; atual.guias.length < 50; indice++) {
    const numero = String(indice).padStart(3, "0");
    const pessoa = solicitantes[(indice - 1) % solicitantes.length];
    const material = materiais[(indice - 1) % materiais.length];
    const material2 = indice % 3 === 0 ? materiais[indice % materiais.length] : null;
    const fornecedor = fornecedores[(indice - 1) % fornecedores.length];
    const itens = [{ id: `guia-${numero}-1`, material, qtd: (indice % 7) + 1, solicitante: pessoa[0], setor: pessoa[2] }];
    if (material2 && material2 !== material) itens.push({ id: `guia-${numero}-2`, material: material2, qtd: (indice % 4) + 1, solicitante: solicitantes[indice % solicitantes.length][0], setor: solicitantes[indice % solicitantes.length][2] });
    const peso = `${(indice % 9) + 1},${String(indice * 137 % 1000).padStart(3, "0")}`;
    const guia = { id: `GUIA-${numero}`, nf: `NF-2026-${String(indice + 10).padStart(3, "0")}`, fornecedor, transportadora: transportadoraDoFornecedor(fornecedor), solicitante: pessoa[0], pesoNF: peso, pesoBalanca: peso, migoOk: true, miroOk: true, status: "Aguardando Chegada", criadoEm: agora, itens };
    garantirViasVinculadas(guia, agora);
    atual.guias.push(guia);
    mudou = true;
  }
  atual.version = "LOCAL-1.1.78-fluxo";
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
    // A DEMO usa localStorage como fonte local. A Lock API podia deixar uma
    // aba antiga com o callback pendente e devolver o alerta sem garantir que
    // o estado clicado tivesse sido gravado. A gravação direta é síncrona e
    // idempotente para os handlers desta tela.
    alterar();
  } catch {
    return { erro: "Não foi possível salvar no navegador. Os dados anteriores foram preservados." };
  }
  // A mutação já foi persistida acima. Uma falha de renderização não deve
  // rejeitar a Promise nem deixar modais de assinatura aparentando não salvar.
  // O próximo render completo (por exemplo, após recarga) reconstruirá a tela.
  try {
    renderAll();
  } catch (erroRender) {
    console.error("Estado salvo; falha ao atualizar a interface.", erroRender);
  }
  return resultado;
}

function nowLabel() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function assinaturaValidaParaEnvio(registro) {
  return Boolean(registro && /^\d{4,10}$/.test(String(registro.re || "")) &&
    (window.assinaturaTemDesenho ? window.assinaturaTemDesenho(registro) : Boolean(registro.imagem)));
}

// Replica a assinatura da conferência nas duas vias somente quando o
// Almoxarifado é o solicitante exclusivo de todos os materiais da Guia.
function sincronizarAssinaturasDuasViasAlmoxarifado(guia) {
  const itens = itensDaGuia(guia);
  if (!itens.length || !itens.every(item =>
    String(item.solicitante || "").trim().toLowerCase() === "almoxarifado")) return false;
  const copiaBalanca = guia.envioBalanca?.guiaAssinada;
  const itensCopia = copiaBalanca ? itensDaGuia(copiaBalanca) : [];
  const assinaturas = itens.map((item, indice) => {
    const itemCopia = itensCopia.find(copia => copia.id && copia.id === item.id) ||
      itensCopia.find(copia => copia.material === item.material) ||
      itensCopia[indice];
    const assinaturaViaPorItem = guia.segundaVia?.assinaturasAlmoxarifadoPorItem?.find(registro =>
      (registro.itemId && registro.itemId === item.id) || registro.material === item.material)?.assinatura;
    const assinaturaViaBalancaPorItem = copiaBalanca?.segundaVia?.assinaturasAlmoxarifadoPorItem?.find(registro =>
      (registro.itemId && registro.itemId === item.id) || registro.material === item.material)?.assinatura;
    const candidatas = [
      item.assinaturas?.almoxarifeConferencia,
      item.assinaturas?.almoxarife,
      itemCopia?.assinaturas?.almoxarifeConferencia,
      itemCopia?.assinaturas?.almoxarife,
      assinaturaViaPorItem,
      assinaturaViaBalancaPorItem,
      guia.segundaVia?.assinaturaAlmoxarifado,
      copiaBalanca?.segundaVia?.assinaturaAlmoxarifado
    ];
    return candidatas.find(assinaturaValidaParaEnvio) || null;
  });
  // Reaproveita somente uma assinatura real que já esteja salva em uma das vias.
  if (!assinaturas.every(assinaturaValidaParaEnvio)) return false;
  let mudou = false;
  const data = guia.conferenciaAlmoxarifado?.finalizadaEm || guia.criadoEm || assinaturas[0].data || nowLabel();
  for (let indice = 0; indice < itens.length; indice++) {
    const item = itens[indice];
    if (!assinaturaValidaParaEnvio(item.assinaturas?.almoxarifeConferencia)) {
      item.assinaturas ??= {};
      item.assinaturas.almoxarifeConferencia = structuredClone(assinaturas[indice]);
      mudou = true;
    }
  }
  if (garantirViasVinculadas(guia, data)) mudou = true;
  const segundaVia = guia.segundaVia;
  const registrosPorItem = itens.map((item, indice) => ({
    itemId: item.id,
    material: item.material,
    assinatura: structuredClone(assinaturas[indice])
  }));
  const primeiraAssinatura = assinaturas[0];
  const assinaturaUnica = assinaturas.every(assinatura =>
    assinatura.nome === primeiraAssinatura.nome &&
    assinatura.re === primeiraAssinatura.re &&
    assinatura.imagem === primeiraAssinatura.imagem);
  const assinaturaSalva = assinaturaUnica ? structuredClone(primeiraAssinatura) : null;
  if (JSON.stringify(segundaVia.assinaturasAlmoxarifadoPorItem || []) !== JSON.stringify(registrosPorItem)) {
    segundaVia.assinaturasAlmoxarifadoPorItem = registrosPorItem;
    mudou = true;
  }
  if (JSON.stringify(segundaVia.assinaturaAlmoxarifado || null) !== JSON.stringify(assinaturaSalva)) {
    segundaVia.assinaturaAlmoxarifado = assinaturaSalva;
    mudou = true;
  }
  if (segundaVia.assinaturaCompartilhadaEntreVias !== true || segundaVia.viasIguais !== true) mudou = true;
  segundaVia.assinaturaCompartilhadaEntreVias = true;
  segundaVia.viasIguais = true;
  segundaVia.historico ??= [];
  if (!segundaVia.historico.some(item => item.evento === "Assinatura do Almoxarifado aplicada às duas vias")) {
    segundaVia.historico.push({
      evento: "Assinatura do Almoxarifado aplicada às duas vias",
      responsavel: assinaturaUnica ? primeiraAssinatura.nome || "Almoxarifado" : "Almoxarifado",
      re: assinaturaUnica ? primeiraAssinatura.re || "" : "",
      data
    });
    mudou = true;
  }
  if (copiaBalanca) {
    const itensCopiaAtualizados = itensDaGuia(copiaBalanca);
    for (const registro of registrosPorItem) {
      const itemCopia = itensCopiaAtualizados.find(item => item.id && item.id === registro.itemId) ||
        itensCopiaAtualizados.find(item => item.material === registro.material);
      if (!itemCopia) continue;
      itemCopia.assinaturas ??= {};
      const assinaturaAtual = itemCopia.assinaturas.almoxarifeConferencia;
      if (!assinaturaValidaParaEnvio(assinaturaAtual) ||
        assinaturaAtual.nome !== registro.assinatura.nome ||
        assinaturaAtual.re !== registro.assinatura.re ||
        assinaturaAtual.imagem !== registro.assinatura.imagem) {
        itemCopia.assinaturas.almoxarifeConferencia = structuredClone(registro.assinatura);
        mudou = true;
      }
    }
    if (JSON.stringify(copiaBalanca.segundaVia || null) !== JSON.stringify(segundaVia)) {
      copiaBalanca.segundaVia = structuredClone(segundaVia);
      mudou = true;
    }
  }
  return mudou;
}
// Arquiva a 1ª via somente depois da conferência e das assinaturas do
// Almoxarifado. A chave da Guia evita novo envio ou novo movimento de estoque.
function registrarEnvioGuiaAssinadaBalanca(guia) {
  if (!guia) return false;
  const sincronizouVias = sincronizarAssinaturasDuasViasAlmoxarifado(guia);
  if (guia.envioBalanca?.guiaAssinada) return sincronizouVias;
  const itens = itensDaGuia(guia);
  if (!itens.length || !itens.every(item => itemRecebido(guia, item))) return sincronizouVias;
  const assinaturas = itens.map(item => item.assinaturas?.almoxarifeConferencia);
  if (!assinaturas.every(assinaturaValidaParaEnvio)) return sincronizouVias;
  const enviadaEm = nowLabel();
  const guiaAssinada = structuredClone(guia);
  delete guiaAssinada.envioBalanca;
  guia.envioBalanca = {
    guiaId: guia.id,
    enviadaEm,
    guiaAssinada,
    historico: [{ evento: "Conferência assinada arquivada na 1ª via da Balança", responsavel: "Almoxarifado", data: enviadaEm }]
  };
  if (guia.segundaVia) guia.segundaVia.etapa = "conferencia_finalizada_entrega_pendente";
  if (sincronizarAssinaturasDuasViasAlmoxarifado(guia)) {
    guia.envioBalanca.guiaAssinada.segundaVia = structuredClone(guia.segundaVia);
  }
  return true;
}

async function finalizarConferenciaGuia(guiaId, botao) {
  if (botao) botao.disabled = true;
  const resultado = await alterarEstadoDemo(atual => {
    const guia = atual.guias.find(item => item.id === guiaId);
    if (!guia) return { erro: "Guia não encontrada." };
    if (guia.envioBalanca?.guiaAssinada) return { mensagem: "A conferência já foi arquivada na Balança; nenhum novo movimento foi lançado." };
    garantirItensDaGuia(guia);
    const itens = itensDaGuia(guia);
    if (!itens.length || !itens.every(item => itemRecebido(guia, item))) return { erro: "Confirme o recebimento de cada material antes de finalizar a conferência." };
    if (!itens.every(item => assinaturaValidaParaEnvio(item.assinaturas?.almoxarifeConferencia))) return { erro: "Assine digitalmente a conferência de cada material antes de finalizar." };
    const data = nowLabel();
    guia.conferenciaAlmoxarifado ??= {};
    guia.conferenciaAlmoxarifado.finalizadaEm = data;
    guia.conferenciaAlmoxarifado.responsavel = "Almoxarifado";
    guia.segundaVia ??= { guiaId: guia.id, enviadaEm: guia.criadoEm || data, viaBalanca: "1ª via · Balança", viaOperacional: "2ª via · Almoxarifado" };
    guia.segundaVia.etapa = "conferencia_finalizada_entrega_pendente";
    guia.segundaVia.historico ??= [];
    guia.segundaVia.historico.push({ evento: "Conferência finalizada; via assinada enviada ao arquivo da Balança", responsavel: "Almoxarifado", data });
    for (const item of itens.filter(linha => /almoxarifado/i.test(linha.solicitante || ""))) {
      item.almoxarifadoFinalizadoEm ??= data;
      item.almoxarifadoFinalizado = true;
    }
    guia.status = "Conferência finalizada";
    if (!registrarEnvioGuiaAssinadaBalanca(guia)) return { erro: "Não foi possível arquivar a via assinada." };
    return { mensagem: `Conferência finalizada. A via assinada da ${guia.id} está no arquivo da Balança.` };
  });
  if (botao) botao.disabled = false;
  const guia = state.guias.find(item => item.id === guiaId);
  if (guia) consultarOrigemGuia(guia);
  showAlert(resultado.erro || resultado.mensagem, resultado.erro ? "err" : "ok");
  return resultado;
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
  document.querySelectorAll(".tab").forEach((button) => {
    const active = button.dataset.tab === tabId;
    button.classList.toggle("active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  if (tabId === "requisicoes") setRequisitionMode("cadastro");
  document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("active", p.id === `tab-${tabId}`));
  if (tabId === "balanca") renderBalancaGuiasAssinadas();
}

function atualizarVistaPrincipalBalanca(vista) {
  const paineis = {
    gerar: "painelBalancaGerar",
    consultar: "painelBalancaConsultar",
    arquivo: "painelBalancaArquivoPrincipal"
  };
  const abas = {
    gerar: "abaBalancaGerar",
    consultar: "abaBalancaConsultar",
    arquivo: "abaBalancaArquivoPrincipal"
  };
  Object.entries(paineis).forEach(([chave, id]) => {
    const ativo = chave === vista;
    document.getElementById(id)?.toggleAttribute("hidden", !ativo);
    const aba = document.getElementById(abas[chave]);
    aba?.setAttribute("aria-selected", String(ativo));
    aba?.setAttribute("aria-pressed", String(ativo));
  });
  if (vista === "arquivo") renderBalancaGuiasAssinadas();
}
document.getElementById("abaBalancaGerar")?.addEventListener("click", () => atualizarVistaPrincipalBalanca("gerar"));
document.getElementById("abaBalancaConsultar")?.addEventListener("click", () => atualizarVistaPrincipalBalanca("consultar"));
document.getElementById("abaBalancaArquivoPrincipal")?.addEventListener("click", () => atualizarVistaPrincipalBalanca("arquivo"));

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
  renderBalancaGuiasAssinadas();
  renderRequisicoes();
  renderRequisitionLookup();
  renderHistoricoRequisicoes();
  renderMovimentacoes();
  renderInventario();
  renderMassaTeste();
}

function renderMassaTeste() {
  const pedidosEl = document.getElementById("massaTestePedidos");
  const requisicoesEl = document.getElementById("massaTesteRequisicoes");
  if (!pedidosEl || !requisicoesEl) return;

  pedidosEl.innerHTML = pedidosBalancaTeste.map((pedido) => {
    const itens = pedido.itens.map((item) => {
      const nome = cadastroMateriaisDemo.get(item.material)?.nome || item.material;
      return `${htmlText(nome)} × ${item.qtd} · ${htmlText(item.solicitante)}`;
    }).join("<br>");
    return `<article class="item-card"><div class="item-head"><div><strong>${htmlText(pedido.numero)}</strong><br><span class="muted">${htmlText(pedido.nf)} · ${htmlText(pedido.fornecedor)}</span></div><span class="pill warn">Pronto para teste</span></div><p>${itens}</p><button type="button" class="btn btn-primary btn-sm" data-abrir-pedido-teste="${htmlText(pedido.numero)}">Abrir na Balança</button></article>`;
  }).join("");

  const fixtures = window.requisicoesTesteDemo || [];
  requisicoesEl.innerHTML = fixtures.map((fixture) => {
    const salvo = state.requisicoes.find((registro) => registro.id === fixture.id);
    const req = salvo ? requisicaoComItens(salvo) : fixture;
    const entregue = (req.itens || []).some((item) => Number(item.qtdEntregue) > 0);
    const cancelada = (req.itens || []).some((item) => Number(item.qtdCancelada) > 0);
    const comAtividade = entregue || cancelada || (req.assinaturas || []).length || (req.entregas || []).length;
    const ativo = Boolean(salvo && !salvo.somenteTeste);
    const estado = ativo ? "Na fila operacional" : (comAtividade ? estadoRequisicao(req) : "Pendente de entrega");
    const bloquear = ativo || Boolean(comAtividade);
    const itens = req.itens.map((item) => `${htmlText(item.material)} × ${htmlText(item.qtdSolicitada)}`).join(" · ");
    const botao = bloquear
      ? `<button type="button" class="btn btn-secondary btn-sm" disabled>${ativo ? "Já está na fila operacional" : "Teste já iniciado"}</button>`
      : `<button type="button" class="btn btn-primary btn-sm" data-ativar-requisicao-teste="${htmlText(req.id)}">Colocar na fila Pendente de entrega</button>`;
    return `<article class="item-card"><div class="item-head"><div><strong>${htmlText(req.id)}</strong><br><span class="muted">${htmlText(req.solicitante)} · ${htmlText(req.setor)}</span></div><span class="pill ${ativo ? "ok" : "warn"}">${htmlText(estado)}</span></div><p>${itens}</p>${botao}</article>`;
  }).join("");
}

document.getElementById("massaTestePedidos")?.addEventListener("click", (evento) => {
  const botao = evento.target.closest("[data-abrir-pedido-teste]");
  if (!botao) return;
  const pedido = pedidosBalancaTeste.find((item) => item.numero === botao.dataset.abrirPedidoTeste);
  if (!pedido) return;
  switchTab("balanca");
  atualizarVistaPrincipalBalanca("gerar");
  pedidoNumeroInput.value = pedido.numero;
  renderPedido(pedido);
  pedidoNumeroInput.focus();
});

function renderSummary() {
  const totalSaldo = state.materiais.reduce((acc, m) => acc + m.saldo, 0);
  const totalRes = state.materiais.reduce((acc, m) => acc + m.reservado, 0);
  document.getElementById("summaryCards").innerHTML = `
    <div class="stat-card"><div class="stat-label">Guias Emitidas</div><div class="stat-value">${state.guias.length}</div></div>
    <div class="stat-card"><div class="stat-label">Requisições</div><div class="stat-value">${state.requisicoes.filter((req) => !req.somenteTeste).length}</div></div>
    <div class="stat-card"><div class="stat-label">Movimentações</div><div class="stat-value">${state.movimentacoes.length}</div></div>
    <div class="stat-card"><div class="stat-label">Saldo Total / Reservado</div><div class="stat-value">${totalSaldo} / ${totalRes}</div></div>
  `;
  const agora = new Date();
  const dataLocal = (data) => `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}-${String(data.getDate()).padStart(2, "0")}`;
  const hoje = dataLocal(agora);
  const formatarValidade = (valor) => {
    const partes = String(valor || "").split("-");
    return partes.length === 3 ? partes.reverse().join("/") : (valor || "—");
  };
  const vencidos = state.materiais
    .filter((material) => Boolean(material.validade) && !material.validadeIndeterminada && material.validade < hoje)
    .sort((a,b) => a.validade.localeCompare(b.validade));
  const painelVencidos = document.getElementById("produtosVencidosDashboard");
  painelVencidos.innerHTML = `<div class="produtos-vencidos-topo"><div><h3 id="tituloProdutosVencidos">Produtos vencidos</h3><p class="muted">${vencidos.length} produto(s) com data confirmada de vencimento anterior a ${htmlText(formatarValidade(hoje))}. Itens sem lote/validade confirmados não entram nesta lista.</p></div><button type="button" class="btn btn-secondary btn-sm" id="abrirProdutosVencidos" data-tab="inventario">Ver inventário</button></div>` +
    (vencidos.length
      ? `<div class="produtos-vencidos-lista">${vencidos.map((material) => {
          const cadastro = cadastroMateriaisDemo.get(String(material.codigo));
          const nome = material.nome || cadastro?.nome || "Produto";
          const imagem = cadastro?.foto
            ? `<img data-foto-vencido src="${htmlText(cadastro.foto)}" alt="Foto de ${htmlText(nome)}" loading="lazy">`
            : `<span class="produto-vencido-sem-foto">Foto não cadastrada</span>`;
          const disponivel = Math.max(0, Number(material.saldo || 0) - Number(material.reservado || 0));
          return `<article class="produto-vencido"><div class="produto-vencido-imagem">${imagem}</div><div class="produto-vencido-dados"><strong>${htmlText(material.codigo)} — ${htmlText(nome)}</strong><span>Vencido em ${htmlText(formatarValidade(material.validade))}</span><span>Saldo: ${htmlText(material.saldo)} · Reservado: ${htmlText(material.reservado)} · Disponível: ${htmlText(disponivel)}</span>${cadastro?.endereco ? `<span class="muted">${htmlText(cadastro.endereco)}</span>` : ""}</div></article>`;
        }).join("")}</div>`
      : `<p class="muted">Nenhum produto vencido cadastrado no estoque.</p>`);
  painelVencidos.querySelectorAll("img[data-foto-vencido]").forEach((imagem) => {
    imagem.addEventListener("error", () => {
      const texto = document.createElement("span");
      texto.className = "produto-vencido-sem-foto";
      texto.textContent = "Foto indisponível";
      imagem.replaceWith(texto);
    }, { once: true });
  });
  document.getElementById("abrirProdutosVencidos")?.addEventListener("click", () => switchTab("inventario"));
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
  pedidoResumo.innerHTML = `<strong>${htmlText(pedido.numero)}</strong> · NF ${htmlText(pedido.nf)} · Fornecedor: ${htmlText(pedido.fornecedor)} · Transportadora: ${htmlText(pedido.transportadora || transportadoraDoFornecedor(pedido.fornecedor) || "Não informada")}`;
  itensPedido.hidden = false;
  itensPedido.innerHTML = pedido.itens.map((item, indice) => {
    const nome = cadastroMateriaisDemo.get(item.material)?.nome ?? item.material;
    const endereco = enderecoEstoque(item.material);
    const almoxarifado = /almoxarifado/i.test(item.solicitante || "") && Boolean(cadastroMateriaisDemo.get(item.material)?.qr);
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

function garantirItensDaGuia(guia) {
  if (!guia || Array.isArray(guia.itens)) return false;
  guia.itens = [{
    id: "linha-1",
    material: guia.material,
    qtd: guia.qtd,
    solicitante: guia.solicitante,
    recebidoEm: guia.recebidoEm || guia.recebidaEm || null,
    assinaturas: guia.assinaturas ? structuredClone(guia.assinaturas) : {},
    entregaGuia: guia.entregaGuia || null
  }];
  return true;
}

function envioBalancaRegistrado(guia) {
  return Boolean(guia?.envioBalanca?.enviadaEm && guia?.envioBalanca?.guiaAssinada);
}

function dataRecebimentoAlmoxarifado(guia, item) {
  const dataAlmoxarifado = item?.recebimentoAlmoxarifadoEm;
  if (dataAlmoxarifado) return dataAlmoxarifado;
  const data = item?.recebidoEm;
  if (!data) return null;
  if (item.recebimentoOrigem === "Almoxarifado") return data;
  const confirmacaoBalanca = guia?.envioBalanca?.confirmacaoBalanca?.data;
  if (envioBalancaRegistrado(guia) && data === confirmacaoBalanca) {
    // Compatibilidade sem apagar dados legados: uma data idêntica à da
    // Balança só conta como recebimento do Almoxarifado se o snapshot enviado
    // já registrava essa confirmação do item antes da confirmação na Balança.
    const itensSnapshot = guia.envioBalanca?.guiaAssinada?.itens || [];
    const indice = itensDaGuia(guia).indexOf(item);
    const snapshot = itensSnapshot.find(linha => linha.id === item.id) || itensSnapshot[indice];
    return snapshot?.recebidoEm || null;
  }
  return data;
}

function itemRecebido(guia, item) {
  // O status agregado legado pode ter sido contaminado pela confirmação da
  // Balança. Para guias enviadas, só valem as datas próprias do Almoxarifado.
  return Boolean(dataRecebimentoAlmoxarifado(guia, item)) ||
    (!envioBalancaRegistrado(guia) && guia?.status === "Recebida");
}

function dataRecebimentoMateriais(guia) {
  const datas = itensDaGuia(guia).map(item => dataRecebimentoAlmoxarifado(guia, item)).filter(Boolean).sort();
  if (datas.length) return datas[datas.length - 1];
  return envioBalancaRegistrado(guia) ? null : (guia?.recebidaEm || null);
}

function descreverItensGuia(guia) {
  return itensDaGuia(guia).map((item) => item.material + " · Qtd: " + item.qtd).join(" | ");
}

function salvarNotaNaBalanca(atual, cadastro) {
  const { nf, fornecedor, transportadora, pesoNF, pesoBalanca, itens } = cadastro;
  const existente = atual.guias.find((guia) => guia.nf.trim().toUpperCase() === nf.toUpperCase());
  const guia = existente ?? {
    ...cadastro, transportadora: transportadora || transportadoraDoFornecedor(fornecedor), id: "GUIA-" + String(atual.guias.length + 1).padStart(3, "0"),
    status: "Aguardando Chegada", criadoEm: nowLabel(), migoOk: false, miroOk: false
  };
  const linhas = itensDaGuia(guia);
  if (existente && (linhas.length !== itens.length ||
      linhas.some((linha, i) => linha.material !== itens[i].material || linha.qtd !== itens[i].qtd ||
        (linha.solicitante && linha.solicitante !== itens[i].solicitante)) ||
      guia.pesoNF !== pesoNF || guia.pesoBalanca !== pesoBalanca ||
      (guia.fornecedor && guia.fornecedor !== fornecedor) ||
      (transportadora && transportadoraDaGuia(guia) !== transportadora))) {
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
  // A 1ª via fica com a Balança; a 2ª via vinculada segue para o Almoxarifado.
  garantirViasVinculadas(guia, dataHora);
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
  const transportadora = pedidoAberto.transportadora || transportadoraDoFornecedor(fornecedor);
  const resultado = await alterarEstadoDemo((atual) =>
    salvarNotaNaBalanca(atual, { pedidoNumero: pedidoAberto.numero, nf, fornecedor, transportadora, pesoNF, pesoBalanca, itens }));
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
const cardGuiasAbertas = document.getElementById("cardGuiasAbertas");
const historicoGuiasCard = document.getElementById("historicoGuiasCard");

function posicionarDetalheGuiaNaVista() {
  const destino = vistaGuias === "entregues" ? historicoGuiasCard : cardGuiasAbertas;
  if (guideDetail.parentElement !== destino) destino.append(guideDetail);
}
let selectedNF = "";
let selectedTransportadora = "";
let vistaGuias = "abertas";
let consultaGuiaHistorica = false;
let vistaBalancaGuias = "recebidas";

function transportadoraDoFornecedor(fornecedor) {
  const nome = String(fornecedor || "").trim();
  if (!nome) return "";
  return nome.replace(/^Fornecedor\s+/i, "Transportadora ");
}

function transportadoraDaGuia(guia) {
  return String(guia.transportadora || transportadoraDoFornecedor(guia.fornecedor) || "").trim();
}

function dataDentroDoFiltro(dataTexto, de, ate) {
  const data = String(dataTexto || "").slice(0, 10).replace(/\//g, "-");
  return (!de || data >= de) && (!ate || data <= ate);
}

function guiaConcluida(guia) {
  const itens = itensDaGuia(guia);
  return itens.length > 0 && itens.every(item => itemEntregaConcluida(item) || (itens.length === 1 && Boolean(guia.entregaGuia)));
}

function itemEntregaConcluida(item) {
  return Boolean(item?.entregaGuia || item?.almoxarifadoFinalizadoEm);
}

function movimentosDaGuia(guia) {
  return state.movimentacoes.filter((mov) => mov.origem === guia.id);
}

guideForm.addEventListener("submit", (event) => {
  event.preventDefault();
  selectedNF = document.getElementById("consultaGuiaNF").value.trim();
  selectedTransportadora = document.getElementById("consultaGuiaTransportadora")?.value.trim() || "";
  renderGuias();
});
guideForm.addEventListener("reset", () => {
  selectedNF = "";
  selectedTransportadora = "";
  renderGuias();
});

function renderHistoricoGuias() {
  const busca = document.getElementById("historicoGuiaBusca").value.trim().toLowerCase();
  const transportadora = document.getElementById("historicoGuiaTransportadora")?.value.trim().toLowerCase() || "";
  const de = document.getElementById("historicoGuiaDe").value;
  const ate = document.getElementById("historicoGuiaAte").value;
  const concluidas = state.guias.filter((guia) => guiaConcluida(guia) &&
    (!busca || [guia.id, guia.nf].join(" ").toLowerCase().includes(busca)) &&
    (!transportadora || transportadoraDaGuia(guia).toLowerCase().includes(transportadora)) &&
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
    const segundaViaHistorico = guia.envioBalanca?.guiaAssinada
      ? `2ª via assinada pelo Almoxarifado e arquivada na Balança em ${guia.envioBalanca.enviadaEm}`
      : guia.segundaVia?.enviadaEm ? "2ª via vinculada; conferência do Almoxarifado pendente" : "2ª via ainda não registrada";
    return `<article class="item-card"><div class="item-head"><strong>${htmlText(guia.id)}</strong><span class="pill ok">Entregue</span></div>` +
      `<p>Número/NF: ${htmlText(guia.id)} · ${htmlText(guia.nf)} · Transportadora: ${htmlText(transportadoraDaGuia(guia) || "Não informada")} · Data: ${htmlText(guia.entregaGuiaEm || guia.recebidaEm || guia.criadoEm)}</p>` +
      `<p>Itens: ${htmlText(itens)}</p><p>Assinaturas: ${htmlText(assinaturas)}</p><p>Movimentações: ${htmlText(movimentos)}</p>` +
      `<p class="guia-segunda-via-lista-status"><strong>Histórico da segunda via:</strong> ${htmlText(segundaViaHistorico)}</p>` +
      `<button type="button" class="btn btn-primary btn-sm" data-historico-guia="${htmlText(guia.id)}" aria-disabled="false">Abrir guia entregue</button></article>`;
  }).join("") || "<p class=\"muted\">Nenhum registro para os filtros informados.</p>";
  lista.querySelectorAll("[data-historico-guia]").forEach((button) => button.addEventListener("click", () => {
    const guia = state.guias.find((item) => item.id === button.dataset.historicoGuia);
    if (guia) consultarOrigemGuia(guia);
  }));
}

function renderBalancaGuiasAssinadas(vista = vistaBalancaGuias) {
  vistaBalancaGuias = vista === "historico" ? "historico" : "recebidas";
  const recentes = vistaBalancaGuias === "recebidas";
  const painelRecentes = document.getElementById("painelBalancaRecebidas");
  const painelBusca = document.getElementById("painelBalancaHistorico");
  const abaRecentes = document.getElementById("abaBalancaRecebidas");
  const abaBusca = document.getElementById("abaBalancaHistorico");
  const lista = document.getElementById(recentes ? "listaBalancaRecebidas" : "listaHistoricoBalanca");
  const status = document.getElementById(recentes ? "statusBalancaRecebidas" : "statusHistoricoBalanca");
  if (!painelRecentes || !painelBusca || !lista || !status) return;

  painelRecentes.hidden = !recentes;
  painelBusca.hidden = recentes;
  abaRecentes.setAttribute("aria-selected", String(recentes));
  abaRecentes.setAttribute("aria-pressed", String(recentes));
  abaBusca.setAttribute("aria-selected", String(!recentes));
  abaBusca.setAttribute("aria-pressed", String(!recentes));

  const busca = recentes ? "" : (document.getElementById("buscaHistoricoBalanca")?.value || "").trim().toLowerCase();
  const arquivadas = [...new Map(state.guias
    .filter(guia => guia.envioBalanca?.guiaAssinada)
    .map(guia => [guia.id, guia])).values()]
    .filter(guia => !busca || [guia.id, guia.nf].some(valor => String(valor || "").toLowerCase().includes(busca)));
  status.textContent = arquivadas.length
    ? `${arquivadas.length} via(s) assinada(s) ${recentes ? "no arquivo" : "encontrada(s) no arquivo"}.`
    : (recentes ? "Nenhuma via assinada arquivada ainda." : "Nenhuma Guia ou NF encontrada no arquivo.");
  lista.replaceChildren();

  for (const guia of arquivadas) {
    const envio = guia.envioBalanca;
    const copia = envio.guiaAssinada;
    const card = document.createElement("article");
    card.className = "item-card";
    const topo = document.createElement("div");
    topo.className = "item-head";
    const numero = document.createElement("strong");
    numero.textContent = `${guia.id} · ${guia.nf}`;
    const pill = document.createElement("span");
    pill.className = "pill ok";
    pill.textContent = "Conferência assinada · Arquivada";
    topo.append(numero, pill);
    const detalhe = document.createElement("p");
    detalhe.textContent = `Cópia integral da Guia recebida no arquivo da Balança em ${envio.enviadaEm}. ${transportadoraDaGuia(guia) || "Transportadora não informada"}`;
    card.append(topo, detalhe);
    card.append(renderizarViaAssinadaBalanca(guia));
    const eventos = document.createElement("p");
    eventos.className = "guia-segunda-via-lista-status";
    eventos.textContent = `Histórico: ${(envio.historico || []).map(item => `${item.evento} — ${item.responsavel} — ${item.data}`).join("; ")}`;
    card.append(eventos);
    lista.append(card);
  }
}

document.getElementById("abaBalancaRecebidas")?.addEventListener("click", () => renderBalancaGuiasAssinadas("recebidas"));
document.getElementById("abaBalancaHistorico")?.addEventListener("click", () => renderBalancaGuiasAssinadas("historico"));
document.getElementById("formHistoricoBalanca")?.addEventListener("submit", event => {
  event.preventDefault();
  renderBalancaGuiasAssinadas("historico");
});
document.getElementById("formHistoricoBalanca")?.addEventListener("reset", () => setTimeout(() => renderBalancaGuiasAssinadas("historico")));

document.getElementById("formHistoricoGuias").addEventListener("submit", (event) => {
  event.preventDefault();
  renderHistoricoGuias();
});
document.getElementById("formHistoricoGuias").addEventListener("reset", () => setTimeout(renderHistoricoGuias));

function renderGuias() {
  // As abas são exclusivas: Guias entregues nunca pode exibir o cartão de abertas,
  // mesmo quando uma consulta histórica deixou o detalhe de uma guia selecionado.
  posicionarDetalheGuiaNaVista();
  document.getElementById("cardGuiasAbertas").hidden = vistaGuias !== "abertas";
  document.getElementById("historicoGuiasCard").hidden = vistaGuias !== "entregues";
  document.getElementById("formHistoricoGuias").hidden = vistaGuias !== "entregues";
  document.getElementById("statusHistoricoGuias").hidden = vistaGuias !== "entregues";
  document.getElementById("listaHistoricoGuias").hidden = vistaGuias !== "entregues";
  const list = document.getElementById("listaGuias");
  const porVista = state.guias.filter((guide) => vistaGuias === "entregues" ? guiaConcluida(guide) : !guiaConcluida(guide));
  const guides = porVista.filter((guide) =>
    (!selectedNF || [guide.id, guide.nf].some((valor) => String(valor || "").toUpperCase().includes(selectedNF.toUpperCase()))) &&
    (!selectedTransportadora || transportadoraDaGuia(guide).toLowerCase().includes(selectedTransportadora.toLowerCase())));
  list.hidden = consultaGuiaHistorica;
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
    summary.textContent = descreverItensGuia(guide) + " · " + situacaoGuia(guide) + " · " + (transportadoraDaGuia(guide) || "Transportadora não informada");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-primary btn-sm";
    button.disabled = false;
    button.setAttribute("aria-disabled", "false");
    button.textContent = `Abrir guia ${guide.id}`;
    button.addEventListener("click", () => abrirGuia(guide, button));
    card.append(title, summary, button);
    list.append(card);
  }
}

function atualizarVistaGuias(vista) {
  consultaGuiaHistorica = false;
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

document.getElementById("buscarGuiaBalanca")?.addEventListener("click", () => {
  const busca = document.getElementById("buscaGuiaBalanca").value.trim().toLowerCase();
  const guia = state.guias.find((item) => !busca || [item.id, item.nf, transportadoraDaGuia(item)].some((valor) => String(valor || "").toLowerCase().includes(busca)));
  const status = document.getElementById("statusBuscaGuiaBalanca");
  if (!guia) {
    status.textContent = "Nenhuma Guia, NF ou transportadora encontrada.";
    return;
  }
  status.textContent = `Abrindo ${guia.id}.`;
  consultarOrigemGuia(guia);
});

function situacaoGuia(guia) {
  const itens = itensDaGuia(guia);
  if ((itens.length > 0 && itens.every(item => itemRecebido(guia, item))) ||
      (!envioBalancaRegistrado(guia) && guia.status === "Recebida")) return "Recebida no Almoxarifado";
  if (itens.some(item => itemRecebido(guia, item))) return "Recebimento parcial no Almoxarifado";
  if (envioBalancaRegistrado(guia)) return "Aguardando recebimento no Almoxarifado";
  return guia.status === "Aguardando recebimento" ? "Aguardando Chegada" : guia.status;
}

async function confirmarRecebimentoItem(guiaId, itemId, botao) {
  botao.disabled = true;
  const resultado = await alterarEstadoDemo(atual => {
    const guia = atual.guias.find(item => item.id === guiaId);
    garantirItensDaGuia(guia);
    const linha = guia && itensDaGuia(guia).find(item => item.id === itemId);
    if (!guia || !linha) return { erro: "Item da Guia não encontrado." };
    if (guia.envioBalanca?.guiaAssinada) return { erro: "A conferência foi finalizada; não é possível alterá-la." };
    if (itemEntregaConcluida(linha)) return { erro: "Este item já foi finalizado." };
    if (itemRecebido(guia, linha)) return { mensagem: "O recebimento deste item já está registrado." };
    // Mantém recebidoEm legado intacto (inclusive se tiver vindo da Balança) e
    // grava a confirmação operacional do Almoxarifado em campo próprio.
    linha.recebimentoAlmoxarifadoEm = nowLabel();
    linha.recebimentoOrigem = "Almoxarifado";
    const itens = itensDaGuia(guia);
    if (itens.every(item => Boolean(dataRecebimentoAlmoxarifado(guia, item)))) {
      guia.status = "Recebida";
      guia.recebidaEm = dataRecebimentoAlmoxarifado(guia, linha);
    } else {
      guia.status = "Recebimento parcial";
    }
    return { mensagem: `${linha.material} recebido. Confira o próximo item.` };
  });
  botao.disabled = false;
  if (resultado.erro) { showAlert(resultado.erro, "err"); return; }
  // Releia o estado persistido antes de redesenhar o detalhe. Isso evita que
  // uma Guia aberta em outra aba fique mostrando “Aguardando recebimento”
  // mesmo depois de o item já estar recebido, deixando a seleção unitária
  // corretamente disponível.
  state = lerEstadoAtual();
  const guia = state.guias.find(item => item.id === guiaId);
  if (guia) {
    if (window.__atualizarGuiaAberta?.()) {
      // O detalhe atual foi redesenhado com a Guia persistida.
    } else {
      consultarOrigemGuia(guia);
    }
  }
  showAlert(resultado.mensagem, "ok");
}

function consultarOrigemGuia(guia) {
  consultaGuiaHistorica = guiaConcluida(guia) && vistaGuias === "entregues";
  switchTab("guias");
  selectedNF = guia.nf;
  const campo = document.getElementById("consultaGuiaNF");
  campo.value = selectedNF;
  renderGuias();
  abrirGuia(guia, campo);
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

function painelAcompanhamentoEntregasGuia(guia) {
  const painel = document.createElement("section");
  painel.className = "painel-entregas-guia";
  painel.setAttribute("aria-label", "Acompanhamento das entregas e assinaturas");
  const titulo = document.createElement("h3");
  titulo.textContent = "Entregas e assinaturas";
  painel.append(titulo);
  const itens = itensDaGuia(guia);
  const entregues = itens.filter((item) => Boolean(item.entregaGuia));
  const pendentes = itens.filter((item) => !item.entregaGuia);
  const resumo = document.createElement("p");
  resumo.className = "guia-resumo-entrega";
  resumo.textContent = entregues.length && pendentes.length
    ? `Entrega parcial: ${entregues.length} item(ns) entregue(s) e ${pendentes.length} pendente(s).`
    : entregues.length
      ? `Entrega concluída: ${entregues.length} item(ns) entregue(s).`
      : "Nenhuma entrega registrada ainda.";
  painel.append(resumo);
  const lista = document.createElement("ul");
  lista.className = "lista-entregas-guia";
  for (const item of itens) {
    const linha = document.createElement("li");
    const almoxFinalizado = Boolean(item.almoxarifadoFinalizado || item.almoxarifadoFinalizadoEm);
    linha.className = item.entregaGuia || almoxFinalizado ? "entrega-guia registrada" : "entrega-guia pendente";
    const cadastro = cadastroMateriaisDemo.get(item.material);
    const cabecalho = document.createElement("strong");
    const estadoItem = item.entregaGuia ? "Entregue" : almoxFinalizado ? "Finalizado pelo Almoxarifado" : "Pendente";
    cabecalho.textContent = `${item.material} — ${cadastro?.nome || item.material} · Qtd: ${item.qtd} · ${estadoItem}`;
    linha.append(cabecalho);
    const detalhes = document.createElement("div");
    detalhes.className = "entrega-guia-assinaturas";
    if (item.entregaGuia) {
      const pessoa = item.solicitante || "Não informado";
      const almox = item.assinaturas?.almoxarife || (/almoxarifado/i.test(pessoa) ? null : (window.assinaturaDoAlmoxarife ? window.assinaturaDoAlmoxarife(guia, pessoa) : null));
      const solicitante = /almoxarifado/i.test(pessoa) ? null : (item.assinaturas?.solicitante || (window.assinaturaDoSolicitante ? window.assinaturaDoSolicitante(guia, pessoa) : null));
      const data = document.createElement("span");
      data.textContent = `Data da entrega: ${item.entregaGuia}`;
      detalhes.append(data);
      const almoxInfo = document.createElement("span");
      almoxInfo.textContent = almox ? `Almoxarife: ${almox.nome || "não informado"} · RE ${almox.re || "não informado"}` : "Almoxarife: assinatura não localizada";
      detalhes.append(almoxInfo);
      if (solicitante) {
        const solicitanteInfo = document.createElement("span");
        solicitanteInfo.textContent = `Solicitante (${pessoa}): ${solicitante.nome || "não informado"} · RE ${solicitante.re || "não informado"}`;
        detalhes.append(solicitanteInfo);
      }
    } else if (almoxFinalizado) {
      detalhes.textContent = `Almoxarifado: conferência finalizada e registrada em ${item.almoxarifadoFinalizadoEm}. A entrega por solicitante dos demais itens permanece independente.`;
    } else {
      detalhes.textContent = `Solicitante: ${item.solicitante || "não informado"}. A entrega e as assinaturas ainda estão pendentes.`;
    }
    linha.append(detalhes);
    lista.append(linha);
  }
  painel.append(lista);
  return painel;
}

function painelAssinaturasConferencia(guia) {
  const painel = document.createElement("section");
  painel.className = "painel-assinaturas";
  const titulo = document.createElement("h3");
  titulo.textContent = "Conferência da 2ª via · Almoxarifado";
  painel.append(titulo);
  const orientacao = document.createElement("p");
  orientacao.textContent = "Confirme o recebimento de cada material e assine cada linha. Ao finalizar, a cópia assinada ficará arquivada na Balança por Guia e NF.";
  painel.append(orientacao);
  for (const item of itensDaGuia(guia)) {
    const linha = document.createElement("div");
    linha.className = "registro-assinatura assinatura-por-item";
    const tituloItem = document.createElement("strong");
    tituloItem.textContent = `${item.material} × ${item.qtd} · ${item.solicitante || "Solicitante não informado"}`;
    linha.append(tituloItem);
    const assinatura = item.assinaturas?.almoxarifeConferencia;
    const estado = document.createElement("p");
    estado.textContent = !itemRecebido(guia, item)
      ? "Pendente · confirme o recebimento deste material primeiro."
      : assinatura
        ? `Conferido e assinado por ${assinatura.nome || "Almoxarifado"} · RE ${assinatura.re || "não informado"} · ${assinatura.data || ""}`
        : "Recebido · assinatura da conferência pendente.";
    linha.append(estado);
    if (assinatura?.imagem && window.assinaturaTemDesenho?.(assinatura)) {
      const imagem = document.createElement("img");
      imagem.src = assinatura.imagem;
      imagem.alt = `Assinatura da conferência de ${item.material}`;
      linha.append(imagem);
    }
    if (itemRecebido(guia, item) && !assinatura && !guia.conferenciaAlmoxarifado?.finalizadaEm) {
      const assinar = document.createElement("button");
      assinar.type = "button";
      assinar.className = "btn btn-secondary btn-sm";
      assinar.textContent = "Assinar conferência com caneta digital";
      assinar.addEventListener("click", () => window.abrirAssinaturaConferenciaGuia?.(guia, item));
      linha.append(assinar);
    }
    painel.append(linha);
  }
  if (!guia.conferenciaAlmoxarifado?.finalizadaEm) {
    const concluir = document.createElement("button");
    concluir.type = "button";
    concluir.className = "btn btn-primary";
    concluir.textContent = "Finalizar conferência e enviar via assinada à Balança";
    concluir.disabled = !itensDaGuia(guia).length || !itensDaGuia(guia).every(item =>
      itemRecebido(guia, item) && assinaturaValidaParaEnvio(item.assinaturas?.almoxarifeConferencia));
    concluir.addEventListener("click", () => finalizarConferenciaGuia(guia.id, concluir));
    painel.append(concluir);
  } else {
    const concluida = document.createElement("p");
    concluida.setAttribute("role", "status");
    concluida.textContent = `Conferência finalizada em ${guia.conferenciaAlmoxarifado.finalizadaEm}; via assinada arquivada na Balança.`;
    painel.append(concluida);
  }
  return painel;
}

function renderizarViaAssinadaBalanca(guide, destino = "balanca") {
  const copia = guide.envioBalanca?.guiaAssinada;
  const painel = document.createElement("section");
  painel.className = "card via-balanca-arquivada";
  const titulo = document.createElement("h3");
  titulo.textContent = "Cópia completa da Guia de entrada";
  const status = document.createElement("p");
  status.setAttribute("role", "status");
  status.textContent = copia
    ? destino === "almoxarifado"
      ? `Via assinada enviada pelo Almoxarifado em ${guide.envioBalanca.enviadaEm}. Esta é a mesma cópia integral da Balança, com a assinatura compartilhada do Almoxarifado.`
      : `Via assinada enviada pelo Almoxarifado em ${guide.envioBalanca.enviadaEm}. Esta é a cópia integral arquivada na Balança.`
    : "A via assinada aparecerá aqui depois que o Almoxarifado concluir a conferência e enviar.";
  painel.append(titulo, status);
  if (!copia) return painel;

  // A via da Balança espelha a apresentação da Guia de entrada: cabeçalho,
  // resumo, legenda, materiais, imagens, estados e assinaturas da conferência.
  // O snapshot mantém os valores como estavam quando a via foi enviada.
  const cabecalho = document.createElement("div");
  cabecalho.className = "gd-layout via-balanca-copia";
  const tituloGuia = document.createElement("strong");
  tituloGuia.className = "gd-title";
  tituloGuia.textContent = `Detalhe da ${copia.id || guide.id}`;
  const resumo = document.createElement("p");
  resumo.className = "gd-summary";
  resumo.textContent = `NF: ${copia.nf || guide.nf || "Não informada"} · Fornecedor: ${copia.fornecedor || "Sem registro"} · Transportadora: ${transportadoraDaGuia(copia) || transportadoraDaGuia(guide) || "Não informada"}`;
  cabecalho.append(tituloGuia, resumo);

  const dados = document.createElement("dl");
  dados.className = "via-balanca-dados-guia";
  const valorFiscal = (ok) => ok ? "Sim" : "Não";
  const campos = [
    ["Número da Guia", copia.id || guide.id],
    ["Número do pedido", copia.pedidoNumero || copia.numeroPedido || "Não informado"],
    ["Nota fiscal", copia.nf || guide.nf || "Não informada"],
    ["Fornecedor", copia.fornecedor || "Não informado"],
    ["Transportadora", transportadoraDaGuia(copia) || transportadoraDaGuia(guide) || "Não informada"],
    ["Peso da NF", copia.pesoNF || "Não informado"],
    ["Peso na Balança", copia.pesoBalanca || "Não informado"],
    ["Situação", copia.status || "Não informada"],
    ["MIGO", valorFiscal(copia.migoOk)],
    ["MIRO", valorFiscal(copia.miroOk)],
    ["Criada em", copia.criadoEm || "Não informada"],
    ["Recebida em", copia.recebidaEm || dataRecebimentoMateriais(copia) || "Não informada"],
    ["Conferência finalizada em", copia.conferenciaAlmoxarifado?.finalizadaEm || guide.conferenciaAlmoxarifado?.finalizadaEm || "Não informada"],
    ["Responsável pela conferência", copia.conferenciaAlmoxarifado?.responsavel || guide.conferenciaAlmoxarifado?.responsavel || "Almoxarifado"]
  ];
  for (const [rotulo, conteudo] of campos) {
    const termo = document.createElement("dt");
    termo.textContent = rotulo;
    const definicao = document.createElement("dd");
    definicao.textContent = String(conteudo);
    dados.append(termo, definicao);
  }
  cabecalho.append(dados);
  const legenda = document.createElement("p");
  legenda.className = "guia-legenda-estados";
  legenda.innerHTML = '<span class="estado-chave estado-chave-pendente">Pendente</span> <span class="estado-chave estado-chave-entregue">Conferido</span>';
  cabecalho.append(legenda);
  const listaItens = document.createElement("ul");
  listaItens.className = "guia-itens gd-items";
  for (const item of itensDaGuia(copia)) {
    const linha = document.createElement("li");
    const conferido = assinaturaValidaParaEnvio(item.assinaturas?.almoxarifeConferencia);
    linha.className = conferido ? "guia-item entregue" : "guia-item pendente";
    const espaco = document.createElement("span");
    espaco.className = "guia-item-selecionar-vazio";
    espaco.setAttribute("aria-hidden", "true");
    const cadastro = cadastroMateriaisDemo.get(item.material);
    const nomeMaterial = cadastro?.nome || state.materiais.find(material => material.codigo === item.material)?.nome;
    const fotoWrap = document.createElement("span");
    fotoWrap.className = "guia-foto";
    if (cadastro?.foto) {
      const foto = document.createElement("img");
      foto.src = cadastro.foto;
      foto.alt = `Imagem demonstrativa de ${nomeMaterial || item.material}`;
      fotoWrap.append(foto);
    } else fotoWrap.textContent = "Foto pendente";
    const descricao = document.createElement("span");
    descricao.className = "guia-item-descricao";
    const almoxarifado = /almoxarifado/i.test(item.solicitante || "");
    descricao.textContent = [item.material, nomeMaterial].filter(Boolean).join(" — ") +
      (almoxarifado ? ` · Endereço: ${enderecoEstoque(item.material)} · QR: ${qrEstoque(item.material)}` : "") +
      ` · Qtd: ${item.qtd} · Solicitante: ${item.solicitante || "Não informado"}` +
      (item.setor ? ` · Setor: ${item.setor}` : "");
    const estado = document.createElement("span");
    estado.className = conferido ? "estado-item entregue" : "estado-item pendente";
    estado.textContent = conferido ? "Conferido pelo Almoxarifado" : "Conferência pendente";
    linha.append(espaco, fotoWrap, descricao, estado);

    const assinatura = item.assinaturas?.almoxarifeConferencia;
    const assinaturas = document.createElement("div");
    assinaturas.className = "guia-item-assinaturas";
    assinaturas.setAttribute("aria-label", "Assinatura do Almoxarifado na conferência da Guia");
    const detalhe = document.createElement("span");
    detalhe.textContent = assinatura
      ? `Almoxarifado: ${assinatura.nome || "não informado"} · RE ${assinatura.re || "não informado"} · ${assinatura.data || ""} · Recebido em ${dataRecebimentoAlmoxarifado(copia, item) || "não informado"}`
      : "Assinatura da conferência não localizada nesta cópia.";
    assinaturas.append(detalhe);
    if (assinatura?.imagem && window.assinaturaTemDesenho?.(assinatura)) {
      const imagem = document.createElement("img");
      imagem.src = assinatura.imagem;
      imagem.alt = `Assinatura do Almoxarifado para ${item.material}`;
      assinaturas.append(imagem);
    }
    linha.append(assinaturas);
    listaItens.append(linha);
  }
  cabecalho.append(listaItens);
  painel.append(cabecalho);
  return painel;
}

function abrirGuia(guide, origin) {
  // A primeira tela conduz conferência/assinatura e envio da cópia à Balança.
  // A tela operacional do Almoxarifado só é liberada após esse envio.
  guideDetail.className = "detail-box gd-layout via-operacional";
  // Mantém a Guia aberta após uma assinatura: o salvamento pode atualizar
  // apenas o detalhe atual, sem reabrir a consulta e perder o filtro.
  window.__atualizarGuiaAberta = null;
  let filtroSolicitante = "";
  // Durante o recebimento, o filtro apenas consulta os itens: nenhuma seleção
  // automática ocorre antes de a entrada ser confirmada. Depois do recebimento,
  // o filtro prepara os itens pendentes para a entrega.
  let selecionados = new Set();
  let primeiraRenderizacao = true;
  let telaGuiaAtiva = guide.envioBalanca?.guiaAssinada ? "almoxarifado" : "balanca";
  const render = () => {
    const todosItens = itensDaGuia(guide);
    const conferenciaFinalizada = Boolean(guide.envioBalanca?.guiaAssinada);
    const solicitantes = [...new Set(todosItens.map(item => item.solicitante || "Não informado"))];
    const title = document.createElement("strong");
    title.className = "gd-title";
    title.textContent = `Detalhe da ${guide.id}`;
    const summary = document.createElement("p");
    summary.className = "gd-summary";
    summary.textContent = `NF: ${guide.nf} · Fornecedor: ${guide.fornecedor || "Sem registro"} · Transportadora: ${transportadoraDaGuia(guide) || "Não informada"}`;
    const filtro = document.createElement("label");
    filtro.className = "gd-filter";
    filtro.textContent = "Filtrar por solicitante";
    const select = document.createElement("select");
    select.setAttribute("aria-label", "Filtrar por solicitante");
    const todos = document.createElement("option");
    todos.value = ""; todos.textContent = "Todos os solicitantes"; select.append(todos);
    solicitantes.forEach(nome => { const opt = document.createElement("option"); opt.value = nome; opt.textContent = nome; select.append(opt); });
    select.value = filtroSolicitante;
    select.addEventListener("change", () => {
      filtroSolicitante = select.value;
      // Cada solicitante inicia um contexto independente de assinatura do
      // Almoxarife. Ao trocar a pessoa, descarte qualquer rascunho aberto
      // antes de preparar os itens pendentes do novo contexto.
      window.resetarContextoAssinatura?.();
      const grupo = conferenciaFinalizada && filtroSolicitante
        ? todosItens.filter(item =>
          (item.solicitante || "Não informado") === filtroSolicitante &&
          !itemEntregaConcluida(item) && itemRecebido(guide, item))
        : [];
      // A seleção automática é exclusiva da etapa de entrega e prepara todos
      // os itens pendentes da pessoa, inclusive em outras páginas da Guia.
      selecionados = new Set(grupo.map(item => item.id));
      render();
    });
    filtro.append(select);
    const itens = document.createElement("ul");
    itens.className = "guia-itens gd-items";
    const legendaEstados = document.createElement("p");
    legendaEstados.className = "guia-legenda-estados";
    legendaEstados.innerHTML = '<span class="estado-chave estado-chave-pendente">Pendente</span> <span class="estado-chave estado-chave-entregue">Entregue</span>';
    const visiveis = todosItens.filter(item => !filtroSolicitante || (item.solicitante || "Não informado") === filtroSolicitante);
    for (const item of visiveis) {
    const linha = document.createElement("li");
    const entregue = itemEntregaConcluida(item);
    const recebido = itemRecebido(guide, item);
    linha.className = entregue ? "guia-item entregue" : "guia-item pendente";
    const cadastro = cadastroMateriaisDemo.get(item.material);
    // O catálogo por código é a fonte visual canônica; o estado pode conter nomes legados.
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
    // O fluxo começa pela seleção do material; depois o usuário confirma o
    // recebimento na mesma linha. Itens já entregues permanecem bloqueados.
    marcar.disabled = entregue || (!conferenciaFinalizada && recebido);
    marcar.title = entregue
      ? "Etapa deste material já finalizada"
      : recebido
        ? conferenciaFinalizada ? "Selecionar material para entrega ao solicitante" : "Material já conferido; assine a conferência"
        : "Selecionar material antes de confirmar o recebimento";
    marcar.setAttribute("aria-label", "Selecionar " + descricao.textContent);
    marcar.addEventListener("change", () => {
      const almoxarifado = /almoxarifado/i.test(item.solicitante || "");
      if (!conferenciaFinalizada) {
        selecionados = marcar.checked ? new Set([item.id]) : new Set();
      } else if (marcar.checked && almoxarifado) {
        selecionados = new Set([item.id]);
      } else if (marcar.checked) {
        selecionados.add(item.id);
        // Ao marcar diretamente um item pendente, fixa o contexto no
        // solicitante da linha para liberar as assinaturas sem ambiguidade.
        if (!almoxarifado && !itemEntregaConcluida(item)) filtroSolicitante = nomeSolicitanteDoItem(item);
      } else selecionados.delete(item.id);
      render();
    });
    linha.prepend(marcar);
    const estado = document.createElement("span");
    estado.className = entregue ? "estado-item entregue" : recebido ? "estado-item recebido" : "estado-item pendente";
    estado.textContent = entregue
      ? /almoxarifado/i.test(item.solicitante || "") ? "Conferido para estoque do Almoxarifado" : "Entregue ao solicitante"
      : recebido ? conferenciaFinalizada ? "Conferido · aguardando entrega ao solicitante" : "Recebido · aguardando assinatura" : "Aguardando conferência do Almoxarifado";
    linha.append(visual, descricao, estado);
    if (!conferenciaFinalizada && !recebido) {
      const confirmarItem = document.createElement("button");
      confirmarItem.type = "button";
      confirmarItem.className = "btn btn-primary btn-sm btn-confirmar-recebimento-item";
      confirmarItem.textContent = "Confirmar recebimento do Almoxarifado";
      confirmarItem.setAttribute("aria-label", `Confirmar recebimento do Almoxarifado do item ${item.material}`);
      confirmarItem.disabled = !selecionados.has(item.id);
      confirmarItem.title = confirmarItem.disabled
        ? "Selecione este material para confirmar o recebimento"
        : "Confirmar recebimento do Almoxarifado para o material selecionado";
      confirmarItem.addEventListener("click", () => confirmarRecebimentoItem(guide.id, item.id, confirmarItem));
      linha.append(confirmarItem);
    }
    if (conferenciaFinalizada && item.entregaGuia) {
      const assinaturasItem = document.createElement("div");
      assinaturasItem.className = "guia-item-assinaturas";
      assinaturasItem.setAttribute("aria-label", "Assinaturas do item entregue");
      const pessoa = item.solicitante || "Não informado";
      const almox = item.assinaturas?.almoxarife ||
        (/almoxarifado/i.test(pessoa) ? null : window.assinaturaDoAlmoxarife?.(guide, pessoa));
      const solicitante = /almoxarifado/i.test(pessoa)
        ? null
        : (item.assinaturas?.solicitante || window.assinaturaDoSolicitante?.(guide, pessoa));
      const resumoAssinaturas = document.createElement("span");
      resumoAssinaturas.textContent = [
        almox ? `Almoxarife: ${almox.nome || "não informado"} · RE ${almox.re || "não informado"}` : "Almoxarife: assinatura não localizada",
        solicitante ? `Solicitante: ${solicitante.nome || pessoa} · RE ${solicitante.re || "não informado"}` : null
      ].filter(Boolean).join(" · ");
      assinaturasItem.append(resumoAssinaturas);
      for (const [rotulo, assinatura] of [["Almoxarife", almox], ["Solicitante", solicitante]]) {
        if (assinatura && window.assinaturaTemDesenho?.(assinatura)) {
          const imagemAssinatura = document.createElement("img");
          imagemAssinatura.src = assinatura.imagem;
          imagemAssinatura.alt = `${rotulo} — assinatura do item ${item.material}`;
          assinaturasItem.append(imagemAssinatura);
        }
      }
      linha.append(assinaturasItem);
    }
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
  const back = document.createElement("button");
  back.type = "button";
  back.className = "btn btn-secondary btn-sm";
  back.textContent = "Voltar à consulta";
  back.addEventListener("click", () => {
    guideDetail.hidden = true;
    origin.focus();
    document.getElementById("tab-guias")?.scrollIntoView({ behavior: "auto", block: "start" });
    document.getElementById(vistaGuias === "entregues" ? "mostrarGuiasEntregues" : "mostrarGuiasAbertas")?.focus();
  });
  const situacao = document.createElement("p");
  const dataRecebimento = dataRecebimentoMateriais(guide);
  const todasEtapasConcluidas = todosItens.length > 0 && todosItens.every(item => itemEntregaConcluida(item));
  const aguardandoEntregaAoSolicitante = conferenciaFinalizada && todosItens.some(item =>
    !itemEntregaConcluida(item) && !/almoxarifado/i.test(item.solicitante || ""));
  situacao.textContent = !conferenciaFinalizada
    ? situacaoGuia(guide) + (dataRecebimento ? " em " + dataRecebimento : "")
    : aguardandoEntregaAoSolicitante
      ? "Conferência concluída · aguardando entregar ao solicitante"
      : todasEtapasConcluidas
        ? "Entrega e conferência concluídas"
        : "Conferência assinada e arquivada na Balança";
  const itensSelecionados = todosItens.filter(item => selecionados.has(item.id));
  // A assinatura só é liberada depois que todos os materiais da Guia foram
  // recebidos. O detalhe continua aberto para registrar cada recebimento,
  // mas não expõe botões de assinatura enquanto houver pendência.
  const todosMateriaisRecebidos = todosItens.length > 0 &&
    todosItens.every(item => itemRecebido(guide, item));
  const pessoasSelecionadas = [...new Set(itensSelecionados
    .filter(item => !/almoxarifado/i.test(item.solicitante || "") && !itemEntregaConcluida(item))
    .map(nomeSolicitanteDoItem))];
  // Um único item pendente marcado diretamente também define o contexto da
  // assinatura, mesmo quando o filtro continua em “Todos”.
  const solicitanteContexto = filtroSolicitante || (pessoasSelecionadas.length === 1 ? pessoasSelecionadas[0] : "");
  const almoxItemSelecionado = itensSelecionados.some(item => /almoxarifado/i.test(item.solicitante || "") && !itemEntregaConcluida(item));
  const guiaParaAssinatura = {
    ...guide,
    itens: itensSelecionados,
    __solicitanteAtivo: solicitanteContexto,
    __almoxItemSelecionado: almoxItemSelecionado,
    __bloquearAssinaturaSemRecebimento: !todosMateriaisRecebidos
  };
  const painelGuia = !conferenciaFinalizada || !todosMateriaisRecebidos
    ? { ...guide, __bloquearAssinaturaSemRecebimento: true }
    : itensSelecionados.length
      ? guiaParaAssinatura
      : { ...guide, __bloquearAssinaturaSemSelecao: true };
  const abasVia = document.createElement("div");
  abasVia.className = "btn-row status-tabs guia-vias-tabs";
  abasVia.setAttribute("role", "tablist");
  abasVia.setAttribute("aria-label", "Telas da Guia de entrada");
  const botaoViaBalanca = document.createElement("button");
  botaoViaBalanca.type = "button";
  botaoViaBalanca.className = "btn btn-secondary";
  botaoViaBalanca.setAttribute("role", "tab");
  botaoViaBalanca.id = "guiaViaBalancaTab";
  botaoViaBalanca.setAttribute("aria-controls", "guiaViaBalancaPanel");
  botaoViaBalanca.textContent = "Via que irá para a Balança";
  const botaoViaAlmox = document.createElement("button");
  botaoViaAlmox.type = "button";
  botaoViaAlmox.className = "btn btn-secondary";
  botaoViaAlmox.setAttribute("role", "tab");
  botaoViaAlmox.id = "guiaViaAlmoxTab";
  botaoViaAlmox.setAttribute("aria-controls", "guiaViaAlmoxPanel");
  botaoViaAlmox.textContent = "Via do Almoxarifado";
  botaoViaAlmox.hidden = !conferenciaFinalizada;
  const painelViaBalanca = document.createElement("section");
  painelViaBalanca.setAttribute("role", "tabpanel");
  painelViaBalanca.id = "guiaViaBalancaPanel";
  painelViaBalanca.setAttribute("aria-labelledby", "guiaViaBalancaTab");
  painelViaBalanca.setAttribute("aria-label", "Via que irá para a Balança");
  painelViaBalanca.className = "guia-via-painel";
  const painelViaAlmox = document.createElement("section");
  painelViaAlmox.setAttribute("role", "tabpanel");
  painelViaAlmox.id = "guiaViaAlmoxPanel";
  painelViaAlmox.setAttribute("aria-labelledby", "guiaViaAlmoxTab");
  painelViaAlmox.setAttribute("aria-label", "Via do Almoxarifado");
  painelViaAlmox.className = "guia-via-painel";
  painelViaAlmox.hidden = !conferenciaFinalizada;
  const marcarTelaAtiva = () => {
    const balancaAtiva = telaGuiaAtiva === "balanca" || !conferenciaFinalizada;
    botaoViaBalanca.setAttribute("aria-selected", String(balancaAtiva));
    botaoViaBalanca.setAttribute("aria-pressed", String(balancaAtiva));
    botaoViaAlmox.setAttribute("aria-selected", String(!balancaAtiva));
    botaoViaAlmox.setAttribute("aria-pressed", String(!balancaAtiva));
    painelViaBalanca.hidden = !balancaAtiva;
    painelViaAlmox.hidden = balancaAtiva || !conferenciaFinalizada;
  };
  botaoViaBalanca.addEventListener("click", () => { telaGuiaAtiva = "balanca"; marcarTelaAtiva(); });
  botaoViaAlmox.addEventListener("click", () => {
    if (!conferenciaFinalizada) return;
    telaGuiaAtiva = "almoxarifado";
    marcarTelaAtiva();
  });
  abasVia.append(botaoViaBalanca, botaoViaAlmox);
  const painelConferencia = !conferenciaFinalizada && vistaGuias === "abertas" ? painelAssinaturasConferencia(guide) : null;
  if (conferenciaFinalizada) {
    painelViaBalanca.append(title.cloneNode(true), summary.cloneNode(true), renderizarViaAssinadaBalanca(guide));
    const somenteAlmoxarifado = todosItens.length > 0 &&
      todosItens.every(item => /almoxarifado/i.test(item.solicitante || ""));
    if (somenteAlmoxarifado && guide.envioBalanca?.guiaAssinada) {
      // Quando Almoxarifado é o único solicitante, as duas abas exibem a mesma
      // cópia integral assinada; não pedem uma segunda assinatura separada.
      painelViaAlmox.append(title.cloneNode(true), summary.cloneNode(true),
        renderizarViaAssinadaBalanca(guide, "almoxarifado"));
    } else {
      painelViaAlmox.append(title, summary, filtro, legendaEstados, itens, situacao,
        painelAssinaturasGuia(painelGuia), painelAcompanhamentoEntregasGuia(guide));
    }
  } else {
    painelViaBalanca.append(title, summary, filtro, legendaEstados, itens, situacao,
      ...[painelConferencia].filter(Boolean));
  }
  marcarTelaAtiva();
  guideDetail.replaceChildren(back, abasVia, painelViaBalanca, painelViaAlmox);
  const pendentesSelecionados = itensSelecionados.filter(item => !itemEntregaConcluida(item));
  const selecaoJaRecebida = itensSelecionados.length > 0 && pendentesSelecionados.length === 0;
  const assinaturasGuia = assinaturasDaGuia(guide);
  const solicitantesPendentes = [...new Set(pendentesSelecionados
    .filter(item => !/almoxarifado/i.test(item.solicitante || ""))
    .map(item => item.solicitante || "Não informado"))];
  const assinaturasSolicitantesCompletas = solicitantesPendentes.every(pessoa =>
    window.assinaturaDoSolicitante
      ? window.assinaturaDoSolicitante(guide, pessoa) && /^\d{4,10}$/.test(window.assinaturaDoSolicitante(guide, pessoa).re)
      : Boolean(assinaturasGuia.solicitante && /^\d{4,10}$/.test(assinaturasGuia.solicitante.re)));
  const assinaturasAlmoxarifesCompletas = solicitantesPendentes.every(pessoa => {
    const ass = window.assinaturaDoAlmoxarife ? window.assinaturaDoAlmoxarife(guide, pessoa) : assinaturasGuia.almoxarife;
    return ass && /^\d{4,10}$/.test(ass.re);
  });
  const assinaturasCompletas = conferenciaFinalizada && pendentesSelecionados.length > 0 &&
    (!window.assinaturasPorItemCompletas || window.assinaturasPorItemCompletas(guiaParaAssinatura)) &&
    // A exigência de assinatura é calculada somente para as linhas pendentes
    // selecionadas. Em uma Guia mista, entregar apenas uma linha do
    // Almoxarifado não pode exigir a assinatura geral do solicitante de outra
    // linha; já uma linha de outro setor mantém os papéis do fluxo geral.
    assinaturasSolicitantesCompletas && assinaturasAlmoxarifesCompletas;
  const entregaEstado = document.createElement("p");
  entregaEstado.className = "guia-estado-entrega";
  entregaEstado.setAttribute("role", "status");
  const guiaConcluida = todosItens.length > 0 && todosItens.every(item => itemEntregaConcluida(item));
  entregaEstado.textContent = assinaturasCompletas
    ? `${pendentesSelecionados.length} linha(s) pronta(s) para finalizar a entrega.`
    : itensSelecionados.length === 0
      ? guiaConcluida ? "Entrega concluída." : "Selecione ao menos uma linha pendente para habilitar a entrega."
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
    const atualizada = state.guias.find(item => item.id === guide.id);
    if (atualizada) consultarOrigemGuia(atualizada);
    showAlert(resultado.erro || resultado.mensagem, resultado.erro ? "err" : "ok");
  });
  const acoesEntrega = document.createElement("div");
  acoesEntrega.className = "guia-acoes";
  if (conferenciaFinalizada) {
    entregaEstado.textContent = assinaturasCompletas
      ? `${pendentesSelecionados.length} linha(s) pronta(s) para entrega ao solicitante.`
      : itensSelecionados.length === 0
        ? guiaConcluida ? "Todas as etapas da Guia foram concluídas." : "Selecione um solicitante e seus materiais pendentes para registrar a entrega."
        : "Conclua as assinaturas digitais do Almoxarifado e do solicitante para finalizar esta entrega.";
    finalizar.textContent = "Finalizar entrega ao solicitante e registrar saída";
    acoesEntrega.append(entregaEstado, finalizar);
    painelViaAlmox.append(acoesEntrega);
  }
  if (!guide.itens && !state.movimentacoes.some((m) => m.tipo === "ENTRADA" && m.origem === guide.id)) {
    const aviso = document.createElement("p");
    aviso.textContent = "Guia de versão anterior sem entrada registrada. Para lançar o item, salve novamente a mesma NF na Balança.";
    painelViaBalanca.append(aviso);
  }
  // O recebimento é confirmado individualmente na linha de cada material.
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
    painelViaBalanca.append(fiscal);
  }
  guideDetail.hidden = false;
   if (primeiraRenderizacao) {
     guideDetail.focus({ preventScroll: true });
     guideDetail.scrollIntoView({ behavior: "auto", block: "start" });
     primeiraRenderizacao = false;
   }
  };
  window.__atualizarGuiaAberta = () => {
    const atualizada = state.guias.find(item => item.id === guide.id);
    if (!atualizada) return false;
    guide = atualizada;
    render();
    // A atualização também redesenha a lista de Guias. Como o detalhe fica
    // depois dela no documento, o navegador pode voltar para o topo e deixar
    // o botão de recebimento fora da vista. Reposicione o detalhe após cada
    // recebimento para manter a conferência da mesma Guia visível.
    guideDetail.scrollIntoView({ behavior: "auto", block: "start" });
    return true;
  };
  render();
}

async function finalizarEntregaGuia(guiaId, itemIds) {
  return alterarEstadoDemo((atual) => {
    const guia = atual.guias.find(item => item.id === guiaId);
    garantirItensDaGuia(guia);
    const itens = guia && itensDaGuia(guia).filter(item => itemIds.includes(item.id));
    if (!guia || !itens?.length) return { erro: "Selecione ao menos uma linha pendente." };
    if (!guia.envioBalanca?.guiaAssinada) return { erro: "Finalize primeiro a conferência e o envio da via assinada à Balança." };
    const pendentes = itens.filter(item => !itemEntregaConcluida(item) && !/almoxarifado/i.test(item.solicitante || ""));
    if (!pendentes.length) return { mensagem: "A entrega dessas linhas já foi registrada; nenhum movimento adicional foi lançado." };
    const guiaSelecionada = { ...guia, itens };
    const assinaturas = assinaturasDaGuia(guia);
    const pendentesNaoAlmox = pendentes.filter(item => !/almoxarifado/i.test(item.solicitante || ""));
    const pessoasPendentes = [...new Set(pendentesNaoAlmox.map(item => item.solicitante || "Não informado"))];
    const assinaturasSolicitantesOK = pessoasPendentes.every(pessoa => {
      const ass = window.assinaturaDoSolicitante ? window.assinaturaDoSolicitante(guia, pessoa) : assinaturas.solicitante;
      return ass && /^\d{4,10}$/.test(ass.re);
    });
    const assinaturasAlmoxarifesOK = pessoasPendentes.every(pessoa => {
      const ass = window.assinaturaDoAlmoxarife ? window.assinaturaDoAlmoxarife(guia, pessoa) : assinaturas.almoxarife;
      return ass && /^\d{4,10}$/.test(ass.re);
    });
    if ((window.assinaturasPorItemCompletas && !window.assinaturasPorItemCompletas(guiaSelecionada)) || !assinaturasSolicitantesOK || !assinaturasAlmoxarifesOK) {
      return { erro: "Conclua as assinaturas exigidas da Guia com RE válido." };
    }
    const dataHora = nowLabel();
    for (const item of pendentes) {
      const duplicada = atual.movimentacoes.find(mov => mov.tipo === "SAIDA" && mov.origem === guia.id && mov.itemId === item.id && mov.entregaGuia);
      if (duplicada) {
        // Saídas gravadas por versões anteriores não abatiam o saldo. Faça
        // essa correção uma única vez ao reencontrar o movimento; o marcador
        // persistido impede novo débito em recarga ou repetição.
        if (!duplicada.saldoAbatido) {
          const material = atual.materiais.find(registro => registro.codigo === duplicada.material);
          const quantidade = Number(duplicada.qtd);
          if (!material || !Number.isSafeInteger(quantidade) || quantidade < 1 || material.saldo < quantidade) {
            return { erro: `Saldo insuficiente ou movimento inválido para o material ${duplicada.material}.` };
          }
          material.saldo -= quantidade;
          duplicada.saldoAbatido = true;
        }
        item.entregaGuia = item.entregaGuia || dataHora;
        continue;
      }
      const material = atual.materiais.find(registro => registro.codigo === item.material);
      if (!material || !Number.isSafeInteger(item.qtd) || item.qtd < 1 || material.saldo < item.qtd) {
        return { erro: `Saldo insuficiente ou quantidade inválida para o material ${item.material}.` };
      }
      material.saldo -= item.qtd;
      const movimento = registrarMovimento(atual, "SAIDA", item.material, item.qtd, guia.id,
        "Finalização de entrega por linha na Guia ", dataHora);
      movimento.itemId = item.id;
      movimento.nf = guia.nf;
      movimento.entregaGuia = true;
      movimento.saldoAbatido = true;
      item.entregaGuia = dataHora;
      // Guias antigas de uma única linha não têm `itens`; nesse formato o
      // objeto normalizado é temporário, então persista o estado no próprio guia.
      if (!guia.itens) guia.entregaGuia = dataHora;
    }
    guia.entregaGuiaEm = guia.entregaGuiaEm || dataHora;
    const todosEntregues = itensDaGuia(guia).every(item => itemEntregaConcluida(item));
    guia.status = todosEntregues ? "Entregue" : "Parcial";
    atual.version = "LOCAL-1.1.78-fluxo";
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
let modoReqOrigem = "entregar";

function setRequisitionMode(mode = "cadastro") {
  if (mode === "abertas") mode = "entregar";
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
  const req = state.requisicoes.find((item) => item.id === selectedReqNumber && !item.somenteTeste);
  reqSearchResult.hidden = !req;
  reqSearchResult.replaceChildren();
  if (!req) {
    reqSearchStatus.textContent = selectedReqNumber
      ? "Requisição não encontrada."
      : "Informe o número completo da requisição.";
    return;
  }
  reqSearchStatus.textContent = "Requisição encontrada.";
  const title = document.createElement("strong");
  const normalizada = requisicaoComItens(req);
  title.textContent = req.id + " — " + (Array.isArray(req.itens) ? estadoRequisicao(normalizada) : req.status);
  const solicitante = document.createElement("p");
  solicitante.textContent = descreverSolicitanteReq(normalizada);
  const resumo = document.createElement("p");
  resumo.textContent = "Finalidade / observação: " + (normalizada.obs || "Não informada") + " · Status: " + estadoRequisicao(normalizada);
  const voltar = document.createElement("button");
  voltar.type = "button";
  voltar.className = "btn btn-secondary btn-sm";
  voltar.textContent = "Voltar";
  voltar.setAttribute("aria-label", "Voltar para a lista de requisições");
  voltar.addEventListener("click", () => {
    selectedReqNumber = "";
    document.getElementById("consultaReqNumero").value = "";
    reqSearchResult.hidden = true;
    setRequisitionMode(modoReqOrigem);
    document.getElementById("tab-requisicoes")?.scrollIntoView({ behavior: "auto", block: "start" });
    document.getElementById(modoReqOrigem === "historico" ? "modoReqHistorico" : "modoReqEntregar")?.focus();
  });
  reqSearchResult.append(voltar, title, solicitante, resumo);
  reqSearchResult.insertAdjacentHTML("beforeend", renderItensRequisicao(normalizada, false));
  const painelAssinaturas = document.createElement("section");
  painelAssinaturas.className = "painel-assinaturas";
  const tituloAssinaturas = document.createElement("h3");
  tituloAssinaturas.textContent = "Assinaturas da requisição";
  painelAssinaturas.append(tituloAssinaturas);
  const resumoAssinaturas = document.createElement("p");
  const temPreservada = (normalizada.assinaturas || []).some((item) => Number(item.revisao) !== Number(normalizada.revisao));
  resumoAssinaturas.textContent = temPreservada
    ? "Assinaturas anteriores preservadas sem exigir reassinatura. Elas permanecem vinculadas à revisão e aos itens originalmente assinados e não representam assinatura sobre os dados editados."
    : "Simulações da assinatura com caneta digital, preservadas no histórico da revisão.";
  painelAssinaturas.append(resumoAssinaturas);
  const papeis = document.createElement("div");
  papeis.className = "papeis-assinatura";
  for (const [papel, rotulo] of papeisRequisicao) {
    const registro = document.createElement("div");
    registro.className = "registro-assinatura";
    const assinatura = [...(normalizada.assinaturas || [])].reverse().find((item) => item.papel === papel);
    const cabecalho = document.createElement("strong");
    cabecalho.textContent = rotulo;
    const info = document.createElement("p");
    info.textContent = assinatura
      ? `${assinatura.operador || assinatura.nome || "Operador simulado"} · RE ${assinatura.re || "não informado"} · ${assinatura.data || "data não informada"} · Rev. ${assinatura.revisao ?? 1}`
      : "Assinatura pendente";
    registro.append(cabecalho, info);
    if (assinatura && Number(assinatura.revisao) !== Number(normalizada.revisao)) {
      const aviso = document.createElement("p");
      aviso.className = "muted";
      const itensOriginais = (assinatura.itens || []).map((item) => `${item.material} × ${item.quantidade ?? item.qtdSolicitada}`).join("; ");
      aviso.textContent = `Preservada da revisão ${assinatura.revisao ?? 1} (assinada sobre: ${itensOriginais || "—"}; não representa assinatura sobre os dados editados da revisão ${normalizada.revisao}).`;
      registro.append(aviso);
    }
    if (assinatura?.imagem && (!window.assinaturaTemDesenho || window.assinaturaTemDesenho(assinatura))) {
      const imagem = document.createElement("img");
      imagem.src = assinatura.imagem;
      imagem.alt = `Assinatura simulada de ${rotulo} na ${normalizada.id}`;
      registro.append(imagem);
    }
    papeis.append(registro);
  }
  painelAssinaturas.append(papeis);
  reqSearchResult.append(painelAssinaturas);
  const movimentos = state.movimentacoes.filter((mov) => mov.origem === normalizada.id);
  const vinculadas = document.createElement("p");
  vinculadas.textContent = "Movimentações vinculadas: " + (movimentos.map((mov) =>
    `${mov.id} · ${mov.tipo} · ${mov.material} × ${mov.qtd}`).join("; ") || "Nenhuma");
  reqSearchResult.append(vinculadas);
}

function abrirConsultaRequisicao(id, modo = "abertas") {
  modoReqOrigem = modo;
  setRequisitionMode(modo);
  document.getElementById("painelConsultaReq").hidden = false;
  document.getElementById("painelOperacoesReq").hidden = true;
  selectedReqNumber = id;
  document.getElementById("consultaReqNumero").value = id;
  renderRequisitionLookup();
  document.getElementById("resultadoConsultaReq").scrollIntoView({ behavior: "auto", block: "start" });
}
window.abrirConsultaRequisicao = abrirConsultaRequisicao;

function renderHistoricoRequisicoes() {
  const busca = document.getElementById("historicoReqBusca").value.trim().toLowerCase();
  const de = document.getElementById("historicoReqDe").value;
  const ate = document.getElementById("historicoReqAte").value;
  const encerradas = state.requisicoes.map(requisicaoComItens).filter((req) => !req.somenteTeste && !reqEmAberto(req) &&
    requisicaoCorrespondenteBusca(req) &&
    (!busca || req.id.toLowerCase().includes(busca)) &&
    dataDentroDoFiltro(req.entregas?.at(-1)?.data || req.criadoEm, de, ate));
  const lista = document.getElementById("listaHistoricoReq");
  document.getElementById("statusHistoricoReq").textContent = encerradas.length
    ? `${encerradas.length} requisição(ões) encerrada(s) encontrada(s).`
    : "Nenhuma requisição encerrada encontrada. Entregas parciais ou pendentes continuam em aberto.";
  lista.innerHTML = encerradas.map((req) => {
    const situacao = estadoRequisicao(req);
    const assinaturas = (req.assinaturas || []).map((a) => `${a.papel}: ${a.operador || "—"} · ${a.data || "—"} · revisão ${a.revisao}`).join("; ") || "Nenhuma";
    const movimentos = state.movimentacoes.filter((mov) => mov.origem === req.id).map((mov) => `${mov.id} · ${mov.tipo} · ${mov.material} × ${mov.qtd}`).join("; ") || "Nenhuma";
    return `<article class="item-card req-history-card"><div class="item-head"><div><span class="eyebrow">HISTÓRICO SALVO · </span><br><strong>${htmlText(req.id)}</strong></div><span class="pill ${situacao === "Entregue" ? "ok" : "warn"}">${htmlText(situacao)}</span></div>` +
      `<p>Data: ${htmlText(req.entregas?.at(-1)?.data || req.criadoEm)} · ${htmlText(descreverSolicitanteReq(req))}</p>` +
      `<p>Finalidade / observação: ${htmlText(req.obs || "Não informada")}</p>${renderItensRequisicao(req, false)}<p>Assinaturas: ${htmlText(assinaturas)}</p><p>Movimentações vinculadas: ${htmlText(movimentos)}</p>` +
      `<button type="button" class="btn btn-primary btn-sm" data-historico-req="${htmlText(req.id)}" aria-label="Abrir detalhes da ${htmlText(req.id)}" aria-disabled="false">Abrir detalhes</button>${renderHistoricoReq(req)}</article>`;
  }).join("") || "<p class=\"muted\">Nenhum registro para os filtros informados.</p>";
  lista.querySelectorAll("[data-historico-req]").forEach((button) => button.addEventListener("click", () => {
    abrirConsultaRequisicao(button.dataset.historicoReq, "historico");
  }));
}

document.getElementById("formHistoricoReq").addEventListener("submit", (event) => {
  event.preventDefault();
  renderHistoricoRequisicoes();
});
document.getElementById("formHistoricoReq").addEventListener("reset", () => setTimeout(renderHistoricoRequisicoes));

document.getElementById("buscaGeralReq")?.addEventListener("input", () => {
  renderRequisicoes();
  if (typeof renderHistoricoRequisicoes === "function") renderHistoricoRequisicoes();
});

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
  const { origem } = botao.dataset;
  const guide = state.guias.find((item) => item.id === origem);
  if (guide) {
    consultarOrigemGuia(guide);
    switchTab("guias");
    return;
  }
  const requisicao = state.requisicoes.find((item) => item.id === origem);
  if (!requisicao) return;
  switchTab("requisicoes");
  setRequisitionMode("entregar");
  abrirOrigemRequisicao(origem);
});

function origemMovimento(mov) {
  // Saídas da Guia também usam a Guia como origem; decidir somente pelo tipo
  // deixava `GUIA-*` sem link porque procurava esse ID nas Requisições.
  const documento = state.guias.find((item) => item.id === mov.origem) ||
    state.requisicoes.find((item) => item.id === mov.origem);
  if (!documento) return htmlText(mov.origem || "—");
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
      const validadeStatus = m.validadeIndeterminada || !m.validade ? "Indeterminada" : m.validade < hoje ? "Vencido" : m.validade <= limiteTexto ? "Vence em até 60 dias" : "Válido";
      const validadeExibicao = m.validadeIndeterminada || !m.validade ? "Indeterminada" : m.validade;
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
          <td>${htmlText(validadeExibicao)} · <span class="pill ${validadeStatus === "Válido" ? "ok" : validadeStatus === "Indeterminada" ? "muted" : "warn"}">${htmlText(validadeStatus)}</span></td>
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

const zipCrcTable = (() => { const table = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1); table[n] = c >>> 0; } return table; })();
function zipCrc32(bytes) { let crc = 0xffffffff; for (const byte of bytes) crc = zipCrcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8); return (crc ^ 0xffffffff) >>> 0; }
function zipU16(view, offset, value) { view.setUint16(offset, value, true); }
function zipU32(view, offset, value) { view.setUint32(offset, value >>> 0, true); }
function createStoredZip(entries) {
  const encoder = new TextEncoder(), local = [], central = []; let offset = 0;
  for (const entry of entries) { const name = encoder.encode(entry.name.replaceAll("\\", "/")); const data = entry.data instanceof Uint8Array ? entry.data : new Uint8Array(entry.data); const crc = zipCrc32(data); const header = new Uint8Array(30 + name.length), view = new DataView(header.buffer); zipU32(view, 0, 0x04034b50); zipU16(view, 4, 20); zipU16(view, 6, 0x800); zipU16(view, 8, 0); zipU16(view, 10, 0); zipU16(view, 12, 0); zipU32(view, 14, crc); zipU32(view, 18, data.length); zipU32(view, 22, data.length); zipU16(view, 26, name.length); zipU16(view, 28, 0); header.set(name, 30); local.push(header, data); const directory = new Uint8Array(46 + name.length), dirView = new DataView(directory.buffer); zipU32(dirView, 0, 0x02014b50); zipU16(dirView, 4, 20); zipU16(dirView, 6, 20); zipU16(dirView, 8, 0x800); zipU16(dirView, 10, 0); zipU16(dirView, 12, 0); zipU16(dirView, 14, 0); zipU32(dirView, 16, crc); zipU32(dirView, 20, data.length); zipU32(dirView, 24, data.length); zipU16(dirView, 28, name.length); zipU16(dirView, 30, 0); zipU16(dirView, 32, 0); zipU16(dirView, 34, 0); zipU16(dirView, 36, 0); zipU32(dirView, 38, 0); zipU32(dirView, 42, offset); directory.set(name, 46); central.push(directory); offset += header.length + data.length; }
  const centralSize = central.reduce((sum, part) => sum + part.length, 0), end = new Uint8Array(22), endView = new DataView(end.buffer); zipU32(endView, 0, 0x06054b50); zipU16(endView, 8, entries.length); zipU16(endView, 10, entries.length); zipU32(endView, 12, centralSize); zipU32(endView, 16, offset); zipU16(endView, 20, 0); return new Blob([...local, ...central, end], { type: "application/zip" });
}
async function exportDemoZip() { const urls = new Set(["index.html", ...[...document.scripts].map((s) => s.src), ...[...document.querySelectorAll('link[rel="stylesheet"]')].map((l) => l.href), "assets/entrada-ajinomoto.png", "assets/entrada-ajinomoto.jpg", "assets/NF-DEMO-0123.pdf"]); for (const material of (typeof catalogoGuiaDemo !== "undefined" ? catalogoGuiaDemo : [])) if (material.foto) urls.add(material.foto); const entries = [], missing = []; for (const rawUrl of urls) { const url = new URL(rawUrl, location.href); if (url.origin !== location.origin) continue; const response = await fetch(url.href); if (!response.ok) { missing.push(url.pathname); continue; } entries.push({ name: decodeURIComponent(url.pathname.replace(/^.*?\/(?:web\/)?/, "")) || "index.html", data: new Uint8Array(await response.arrayBuffer()) }); } const envelope = await buildBackupEnvelope(); entries.push({ name: "backup/estado-atual.json", data: new TextEncoder().encode(JSON.stringify(envelope, null, 2)) }); const blob = createStoredZip(entries), link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = `almoxarifado-demo-${new Date().toISOString().slice(0, 10)}.zip`; link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 30000); document.getElementById("lastBackupInfo").innerHTML = `<strong>Pasta DEMO exportada em ZIP</strong><br/>Arquivos incluídos: ${entries.length}<br/>O ZIP contém HTML, CSS, JavaScript, assets locais e backup/estado-atual.json.${missing.length ? `<br/>Não encontrado: ${htmlText(missing.join(", "))}` : ""}`; showAlert("Pasta DEMO ZIP gerada e baixada.", "ok"); }
document.getElementById("btnExportZip").addEventListener("click", async () => { try { await exportDemoZip(); } catch (error) { console.error(error); showAlert("Não foi possível montar o ZIP da DEMO. Verifique se a página foi aberta por um servidor local.", "err"); } });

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
  const inicial = criarMassaInicialCompleta();
  const resultado = await alterarEstadoDemo(() => ({ estado: inicial }));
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


// Reabre requisições com entregas para repetir o fluxo no armazenamento local da DEMO.
function resetarRequisicoesComEntregasParaRefazer(atual) {
  atual.requisicoes = (atual.requisicoes || []).map((registro) => Array.isArray(registro.itens) ? registro : requisicaoComItens(registro));
  const alvos = atual.requisicoes.filter((req) => !req.excluida && req.itens.length > 0 &&
    (req.itens.some((item) => Number(item.qtdEntregue || 0) > 0) || (req.entregas || []).length > 0));
  if (!alvos.length) return { estado: atual, quantidade: 0 };

  const ids = new Set(alvos.map((req) => req.id));
  const totais = new Map();
  for (const req of alvos) {
    for (const item of req.itens) {
      const entregue = Number(item.qtdEntregue || 0);
      const cancelada = Number(item.qtdCancelada || 0);
      if (!Number.isSafeInteger(entregue) || entregue < 0 || !Number.isSafeInteger(cancelada) || cancelada < 0) {
        return { erro: "Quantidade inválida em " + req.id + "; nenhum reset foi gravado." };
      }
      const total = totais.get(item.material) || { entregue: 0, reserva: 0 };
      total.entregue += entregue;
      total.reserva += entregue + cancelada;
      totais.set(item.material, total);
    }
  }
  const ajustes = [];
  for (const [codigo, total] of totais) {
    const material = atual.materiais.find((registro) => registro.codigo === codigo);
    const saldo = Number(material?.saldo || 0) + total.entregue;
    const reservado = Number(material?.reservado || 0) + total.reserva;
    if (!material || !Number.isSafeInteger(saldo) || !Number.isSafeInteger(reservado) || reservado > saldo) {
      return { erro: "Não foi possível restaurar saldo e reserva de " + codigo + "; nenhum reset foi gravado." };
    }
    ajustes.push({ material, saldo, reservado });
  }
  for (const req of alvos) {
    for (const item of req.itens) {
      item.qtdEntregue = 0;
      item.qtdCancelada = 0;
    }
    req.assinaturas = [];
    req.entregas = [];
    req.historico = [];
    req.reiniciarPassoApasso = true;
    req.revisao = Math.max(1, Number(req.revisao) || 1) + 1;
    req.versao = (Number(req.versao) || 0) + 1;
    req.status = "Aguardando assinaturas";
    delete req.finalizadaEm;
    delete req.assinaturasPreservadasSemNovaAprovacao;
  }
  for (const ajuste of ajustes) {
    ajuste.material.saldo = ajuste.saldo;
    ajuste.material.reservado = ajuste.reservado;
  }
  atual.movimentacoes = (atual.movimentacoes || []).filter((movimento) => !ids.has(movimento.origem));
  return { estado: atual, quantidade: alvos.length };
}

let avisoResetRequisicoes = null;
const urlResetRequisicoes = new URL(window.location.href);
if (urlResetRequisicoes.searchParams.get("resetReq") === "entregas-v2") {
  try {
    const resultado = resetarRequisicoesComEntregasParaRefazer(state);
    if (resultado.erro) throw new Error(resultado.erro);
    if (resultado.quantidade) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(resultado.estado));
      state = resultado.estado;
      avisoResetRequisicoes = resultado.quantidade + " requisição(ões) com entregas reabertas em “Pendente de entrega”. Entregas, assinaturas, histórico e movimentos foram removidos; saldo e reserva foram restaurados.";
    } else {
      avisoResetRequisicoes = "Não havia requisições com entregas para resetar nesta cópia local.";
    }
    urlResetRequisicoes.searchParams.delete("resetReq");
    window.history.replaceState(null, "", urlResetRequisicoes);
  } catch (erroReset) {
    avisoResetRequisicoes = "Não foi possível resetar as requisições: " + erroReset.message;
  }
}


function assinaturaCompletaDaEntrega(registro) {
  return Boolean(registro && /^\d{4,10}$/.test(String(registro.re || "")) &&
    (window.assinaturaTemDesenho
      ? window.assinaturaTemDesenho(registro)
      : typeof registro.imagem === "string" && registro.imagem.length > 300));
}

function guiaTemTodasAssinaturasDeEntrega(guia) {
  const itens = itensDaGuia(guia);
  if (!itens.length) return false;
  const consulta = { ...guia, itens: itens.map(item => ({ ...item })) };
  delete consulta.__solicitanteAtivo;
  const somenteAlmoxarifado = itens.every(item => /almoxarifado/i.test(item.solicitante || ""));
  const itensAlmoxarifado = itens.filter(item => /almoxarifado/i.test(item.solicitante || ""));
  const pessoas = [...new Set(itens
    .filter(item => !/almoxarifado/i.test(item.solicitante || ""))
    .map(item => item.solicitante || "Não informado"))];
  const assinaturas = window.assinaturasDaGuia ? window.assinaturasDaGuia(consulta) : (consulta.assinaturas || {});

  if (somenteAlmoxarifado) {
    for (const [indice, item] of itens.entries()) {
      const registro = (window.assinaturaCompartilhadaAlmoxarifado &&
        window.assinaturaCompartilhadaAlmoxarifado(consulta, item, indice)) ||
        item.assinaturas?.almoxarife || item.assinaturas?.almoxarifeConferencia;
      if (!assinaturaCompletaDaEntrega(registro)) return false;
    }
  } else {
    for (const item of itensAlmoxarifado) {
      const registro = item.assinaturas?.almoxarife || item.assinaturas?.almoxarifeConferencia;
      if (!assinaturaCompletaDaEntrega(registro)) return false;
    }
    for (const pessoa of pessoas) {
      const itensPessoa = itens.filter(item => (item.solicitante || "Não informado") === pessoa);
      const assinaturaSolicitante = (window.assinaturaDoSolicitante &&
        window.assinaturaDoSolicitante(consulta, pessoa)) ||
        (pessoas.length === 1 && assinaturas.solicitante) ||
        itensPessoa.map(item => item.assinaturas?.solicitante).find(Boolean);
      const assinaturaAlmoxarife = (window.assinaturaDoAlmoxarife &&
        window.assinaturaDoAlmoxarife(consulta, pessoa)) ||
        (pessoas.length === 1 && assinaturas.almoxarife) ||
        itensPessoa.map(item => item.assinaturas?.almoxarife).find(Boolean);
      if (!assinaturaCompletaDaEntrega(assinaturaSolicitante) ||
          !assinaturaCompletaDaEntrega(assinaturaAlmoxarife)) return false;
    }
  }
  return true;
}

function reabrirGuiasEntreguesSemAssinatura(atual, todasEntregues = false) {
  const alvos = (atual.guias || []).filter(guia =>
    guiaConcluida(guia) && (todasEntregues || !guiaTemTodasAssinaturasDeEntrega(guia)));
  const reabertas = [];
  const ignoradas = [];
  for (const guia of alvos) {
    const movimentos = (atual.movimentacoes || []).filter(mov =>
      mov.origem === guia.id && mov.tipo === "SAIDA" && mov.entregaGuia);
    const estornos = movimentos.filter(mov => mov.saldoAbatido);
    const erros = [];
    for (const mov of estornos) {
      const material = (atual.materiais || []).find(item => item.codigo === mov.material);
      const qtd = Number(mov.qtd);
      if (!material || !Number.isSafeInteger(qtd) || qtd < 1 ||
          !Number.isSafeInteger(Number(material.saldo) + qtd)) {
        erros.push("movimento inválido para " + (mov.material || "material desconhecido"));
      }
    }
    if (erros.length) {
      ignoradas.push(guia.id + " (" + erros.join(", ") + ")");
      continue;
    }

    const itens = itensDaGuia(guia);
    const registroAnterior = {
      data: nowLabel(),
      motivo: todasEntregues
        ? "Reabertura solicitada para deixar a aba de guias entregues vazia"
        : "Reabertura de guia entregue sem todas as assinaturas válidas",
      statusAnterior: guia.status || null,
      entregaGuiaAnterior: guia.entregaGuia || null,
      entregaGuiaEmAnterior: guia.entregaGuiaEm || null,
      itensAnteriores: itens.map(item => ({
        id: item.id,
        entregaGuia: item.entregaGuia || null,
        almoxarifadoFinalizadoEm: item.almoxarifadoFinalizadoEm || null
      })),
      movimentosEstornados: movimentos.map(mov => ({ ...mov })),
      saldosRestaurados: estornos.map(mov => ({ material: mov.material, quantidade: Number(mov.qtd) }))
    };
    guia.historicoReaberturaSemAssinatura ??= [];
    guia.historicoReaberturaSemAssinatura.push(registroAnterior);

    for (const mov of estornos) {
      const material = atual.materiais.find(item => item.codigo === mov.material);
      material.saldo = Number(material.saldo) + Number(mov.qtd);
    }
    const idsMovimentos = new Set(movimentos);
    atual.movimentacoes = (atual.movimentacoes || []).filter(mov => !idsMovimentos.has(mov));

    for (const item of guia.itens || []) {
      delete item.entregaGuia;
      delete item.almoxarifadoFinalizadoEm;
    }
    delete guia.entregaGuia;
    delete guia.entregaGuiaEm;
    guia.status = guia.envioBalanca?.guiaAssinada ? "Aguardando Entrega" : "Aguardando Chegada";
    reabertas.push(guia.id);
  }
  return { estado: atual, reabertas, ignoradas };
}

let avisoReaberturaGuiasSemAssinatura = null;
const urlReaberturaGuias = new URL(window.location.href);
const modoReaberturaGuias = urlReaberturaGuias.searchParams.get("reabrirGuias");
const abrirAbaEntreguesAposReabertura = modoReaberturaGuias === "todas-entregues-v1";
if (["sem-assinatura-v1", "todas-entregues-v1"].includes(modoReaberturaGuias)) {
  try {
    const todasEntregues = modoReaberturaGuias === "todas-entregues-v1";
    const resultado = reabrirGuiasEntreguesSemAssinatura(state, todasEntregues);
    if (resultado.reabertas.length) {
      state = resultado.estado;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      avisoReaberturaGuiasSemAssinatura =
        (todasEntregues
          ? resultado.reabertas.length + " guia(s) entregue(s) foram reabertas; a aba de entregues deve ficar vazia: "
          : resultado.reabertas.length + " guia(s) sem todas as assinaturas válidas foram reabertas: ") +
        resultado.reabertas.join(", ") +
        ". As assinaturas existentes foram preservadas; as saídas vinculadas foram estornadas e registradas no histórico da guia.";
    } else {
      avisoReaberturaGuiasSemAssinatura = todasEntregues
        ? "Nenhuma guia entregue foi encontrada; a aba de entregues já está vazia."
        : "Nenhuma guia entregue sem todas as assinaturas válidas foi encontrada.";
    }
    if (resultado.ignoradas.length) {
      avisoReaberturaGuiasSemAssinatura += " Não alterei: " + resultado.ignoradas.join("; ") + ".";
    }
  } catch (erroReaberturaGuias) {
    avisoReaberturaGuiasSemAssinatura = "Não foi possível reabrir as guias: " + erroReaberturaGuias.message;
  }
  urlReaberturaGuias.searchParams.delete("reabrirGuias");
  window.history.replaceState(null, "", urlReaberturaGuias);
}

// A Balança começa vazia: o operador abre um pedido e seleciona os itens.
novaLinhaReq();
renderAll();
const abaInicial = new URLSearchParams(window.location.search).get("aba");
if (["inicio", "balanca", "guias", "testes", "requisicoes", "movimentacoes", "inventario", "backup"].includes(abaInicial)) {
  switchTab(abaInicial);
}
if (abrirAbaEntreguesAposReabertura) {
  switchTab("guias");
  atualizarVistaGuias("entregues");
}
const modoInicialRequisicao = new URLSearchParams(window.location.search).get("reqView");
if (abaInicial === "requisicoes" && modoInicialRequisicao === "entregar") {
  setRequisitionMode("entregar");
}
if (avisoResetRequisicoes) {
  showAlert(avisoResetRequisicoes, avisoResetRequisicoes.startsWith("Não foi possível") ? "err" : "info");
}
if (avisoReaberturaGuiasSemAssinatura) {
  showAlert(avisoReaberturaGuiasSemAssinatura, avisoReaberturaGuiasSemAssinatura.startsWith("Não foi possível") ? "err" : "info");
}






