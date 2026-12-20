/* =========================================================
   PEPINO v2 — script compartilhado
   O MENU e o RODAPÉ ficam aqui: mude uma vez, muda em todas as páginas.
   ========================================================= */

// ---------- botões da barra lateral ----------
// Para adicionar uma página nova, copie uma linha e troque os dados.
// { separador: true } desenha uma linha divisória.
const MENU = [
  { nome: "Home",       link: "index.html",    imagem: "favicon.png" },
  { nome: "Jogos",      link: "jogos.html",    icone: "🎮", subir: 2.5, novoAte: "2027-01-18" }, // novoAte: mostra o selo "Novo" até esse dia (ano-mês-dia) · subir: sobe o emoji (em px), esse é desenhado mais baixo que os outros
  { nome: "Membros",    link: "membros.html",  icone: "🧑‍🤝‍🧑" },
  { nome: "Projetos",   link: "projetos.html", icone: "🛠️" },
  { nome: "RPG",        link: "rpg.html",      icone: "🎲" },
  { nome: "Lore",       link: "lore.html",     icone: "📜" },
  { nome: "Área de membros", link: "area.html", icone: "🔐", soLogado: true }, // só aparece pra quem está logado
  { nome: "Admin",      link: "admin.html",    icone: "⚙️", soAdmin: true },   // só aparece pro admin
  { separador: true },
  { nome: "Discord",    link: "https://discord.gg/Jna6Ru8eWD", imagem: "disc.png", externo: true },
];
// (use "icone" pra emoji ou "imagem" pra um arquivo da pasta images)


// ---------- TAXA DO PEPINOCRAFT V3 ----------
// Quem vai jogar e quem pagou agora é editado pelo site: Painel de Admin > PCV3.
// Essa lista aqui é só a reserva, usada enquanto o Supabase carrega (ou se ele estiver fora do ar).
const PARTICIPANTES_PCV3 = [
  { nome: "Felipe",  pagou: true },
  { nome: "Pedro",   pagou: false },
  { nome: "Daniel",  pagou: false },
  { nome: "Leo",     pagou: false },
  { nome: "Lucão",   pagou: false },
  { nome: "Luiz",    pagou: false },
  { nome: "Rodrigo", pagou: false },
  { nome: "Breno",   pagou: false },
];
// Links do instalador de mods do PCV3 (usados na página do PCV3 e na Área de membros).
const INSTALADOR_PCV3 = {
  exe: "https://github.com/pepino-dev/instalador-pcv3/releases/download/pcv3-v4/Instalador-PepinoCraft-v3.exe",
  zip: "https://github.com/pepino-dev/instalador-pcv3/releases/download/pcv3-v4/PepinoCraft-v3-Instalador.zip",
  // Mac: um arquivo só (o .zip tem o instalador dentro). Vazio = aparece "Em breve"
  mac: "https://github.com/pepino-dev/instalador-pcv3/releases/download/pcv3-v4/PepinoCraft-v3-Mac.zip",
};
const TAXA_PCV3 = {
  pagaram: PARTICIPANTES_PCV3.filter((p) => p.pagou).length,
  total: PARTICIPANTES_PCV3.length,
};
const porcentagemTaxa = () =>
  TAXA_PCV3.total ? Math.min(100, Math.round((TAXA_PCV3.pagaram / TAXA_PCV3.total) * 100)) : 0;
// status do servidor (Painel de Admin > PCV3): "auto" segue as datas; ou "online", "offline", "manutencao"
let STATUS_PCV3 = "auto";
const NOMES_STATUS_PCV3 = { online: "🟢 Servidor online", offline: "🔴 Servidor offline", manutencao: "🛠️ Em manutenção" };
// busca a taxa e o status no Supabase e avisa a página (evento "pcv3-atualizado") pra redesenhar
async function carregarPCV3() {
  try {
    const sb = await pepinoSB();
    const [p, s] = await Promise.all([
      sb.from("pcv3_participantes").select("nome, pagou").order("ordem").order("nome"),
      sb.from("config_site").select("valor").eq("chave", "status_pcv3").maybeSingle(),
    ]);
    if (!p.error && p.data) {
      PARTICIPANTES_PCV3.splice(0, PARTICIPANTES_PCV3.length, ...p.data);
      TAXA_PCV3.pagaram = PARTICIPANTES_PCV3.filter((x) => x.pagou).length;
      TAXA_PCV3.total = PARTICIPANTES_PCV3.length;
    }
    if (!s.error && s.data) STATUS_PCV3 = s.data.valor || "auto";
    document.dispatchEvent(new CustomEvent("pcv3-atualizado"));
  } catch (e) {}
}

// ---------- TEMAS DE FIM DE ANO ----------
// Automático, todo ano:
//   1º/dez até 6/jan  -> tema de Natal (neve, luzes, gorros, música)
//   1º/jan até 6/jan  -> + tema de Ano Novo (texto "Feliz Ano Novo" e fogos junto com a neve)
// Pra todo mundo o tema é sempre automático pela data.
// Só um ADMIN logado (fekkho) vê os botões de teste e pode forçar um tema (só no navegador dele).
const LOGO_PADRAO = "images/favicon.png";
const LOGO_NATAL = "images/logo-natal.png";
function temaForcado() {
  if (!ehAdmin()) return "auto";
  try { return localStorage.getItem("pepino-tema") || "auto"; } catch (e) { return "auto"; }
}
function temaPelaData(d = new Date()) {
  const mes = d.getMonth() + 1, dia = d.getDate();
  if (mes === 12) return "natal";
  if (mes === 1 && dia <= 6) return "anonovo";
  return "nenhum";
}
// "natal", "anonovo" (Natal + Ano Novo juntos) ou "nenhum"
function temaAtual() {
  const f = temaForcado();
  return f === "auto" ? temaPelaData() : f;
}
function temaNatal() { return temaAtual() === "natal" || temaAtual() === "anonovo"; }
function temaAnoNovo() { return temaAtual() === "anonovo"; }
function logoAtual() { return temaNatal() ? LOGO_NATAL : LOGO_PADRAO; }
// troca todas as logos marcadas com data-logo (e o ícone da aba)
function aplicarLogos() {
  document.querySelectorAll("img[data-logo]").forEach((img) => (img.src = logoAtual()));
  const icone = document.querySelector('link[rel="icon"]');
  if (icone) icone.href = logoAtual();
}
// varal de luzes pendurado no topo da página (três fios caídos, como na referência)
function montarVaral() {
  const varal = document.createElement("div");
  varal.className = "varal";
  varal.setAttribute("aria-hidden", "true");
  document.body.append(varal);
  const CORES = ["#e5232b", "#f7a42c", "#1fc6cf", "#a6d93a", "#8a45c2"];
  function desenhar() {
    const W = varal.clientWidth || innerWidth;
    const celular = W < 600;
    // os fios ficam numa faixa baixa no topo (o conteúdo desce um pouco pra não ficar em cima deles)
    // altura do desenho: tem que caber a lâmpada mais baixa + o brilho dela (senão fica cortada)
    const H = celular ? 100 : 130;
    // cada fio: início, ponto de controle (quanto "cai") e fim
    const fios = celular
      ? [[0, 4, W * 0.5, 70, W, 20], [0, 26, W * 0.55, 60, W, 2]]
      : [[0, 2, W * 0.5, 96, W, 30], [0, 52, W * 0.55, 66, W, 4], [0, 16, W * 0.4, 120, W, 52]];
    const espaco = celular ? 46 : 64;
    let svg = "", lamps = "", i = 0;
    for (const [x0, y0, cx, cy, x1, y1] of fios) {
      svg += `<path class="fio" d="M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}"/>`;
      // comprimento aproximado pra espalhar as lâmpadas
      const n = Math.max(4, Math.floor(Math.hypot(x1 - x0, y1 - y0) * 1.1 / espaco));
      for (let k = 1; k < n; k++) {
        const t = k / n;
        const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1;
        const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1;
        const giro = (k % 2 ? -1 : 1) * (10 + (k * 7) % 14); // lâmpadas meio tortas, como penduradas
        // cores em sequência ao longo do fio; cada COR acende na sua vez (--i = número da cor)
        const c = (i * 2 + k) % CORES.length;
        const cor = CORES[c];
        lamps += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${giro})">
          <ellipse class="brilho" style="--i:${c}" cx="0" cy="17" rx="13" ry="15" fill="${cor}" filter="url(#borrar)"/>
          <rect class="bocal" x="-3.5" y="0" width="7" height="7" rx="1"/>
          <path class="lampada" style="--i:${c}" d="M0 6C-7 9-8 20-3 26C-1 28 1 28 3 26C8 20 7 9 0 6Z" fill="${cor}"/>
        </g>`;
        i++;
      }
    }
    varal.style.setProperty("--passo", "0.6s");
    varal.style.setProperty("--ciclo", (CORES.length * 0.6).toFixed(1) + "s");
    varal.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="height:${H}px">
      <defs><filter id="borrar" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="5"/></filter></defs>
      ${svg}${lamps}</svg>`;
  }
  desenhar();
  let espera;
  addEventListener("resize", () => { clearTimeout(espera); espera = setTimeout(desenhar, 200); });
}

// (o antigo painel de Debug virou a página admin.html, com a aba de Temas dentro dela)

// ---------- QUEM ESTÁ ONLINE AGORA ----------
// Cada membro logado com o site aberto aparece como "online" (Realtime Presence do Supabase).
// window.pepinoOnline = Set com os @ de quem está online; o evento "online-mudou" avisa quando muda.
window.pepinoOnline = new Set();
let _canalOnline = null, _ligandoOnline = false;
async function ligarOnline() {
  if (_ligandoOnline) return;
  _ligandoOnline = true;
  try {
    const sb = await pepinoSB();
    const { data } = await sb.auth.getSession();
    const eu = data.session ? usuarioLogado() : null;
    _canalOnline = sb.channel("pepino-online", { config: { presence: { key: eu || "visitante-" + Math.random().toString(36).slice(2) } } });
    _canalOnline
      .on("presence", { event: "sync" }, () => {
        window.pepinoOnline = new Set(Object.keys(_canalOnline.presenceState()).filter((k) => !k.startsWith("visitante-")));
        document.dispatchEvent(new CustomEvent("online-mudou"));
      })
      .subscribe(async (status) => { if (status === "SUBSCRIBED" && eu) await _canalOnline.track({ desde: new Date().toISOString() }); });
  } catch (e) {}
}

// ---------- Login com Discord (Supabase) ----------
// Quem é ativo, ocioso ou ex-membro fica na tabela "membros" do Supabase
// (Supabase > Table Editor > membros). Pra mudar alguém de situação, edite lá.
//   ativo  -> entra e acessa a Área de membros
//   ocioso -> entra (edita o próprio perfil), mas não acessa a Área de membros
//   ex     -> não consegue entrar
const SUPABASE_URL = "https://bqyttasksnvdwaksnwci.supabase.co";
const SUPABASE_CHAVE = "sb_publishable_msj8-DKMYMZxR0K781Jh-A_PWuecUtL"; // chave pública, pode ficar no site
const SUPABASE_JS = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/dist/umd/supabase.min.js";
// link da Pré-Alpha do Vanae (jogo) — só aparece pra membros ativos e ociosos logados
const LINK_VANAE = "https://fekkho.github.io/Vanae/";
// quem é administrador (vê o painel de Debug)
const ADMINS = ["fekkho"];

// carrega o Supabase só quando alguma página precisa
let _pepinoSB = null;
function pepinoSB() {
  if (!_pepinoSB) {
    _pepinoSB = new Promise((ok, falha) => {
      const criar = () => ok(window.supabase.createClient(SUPABASE_URL, SUPABASE_CHAVE));
      if (window.supabase && window.supabase.createClient) return criar();
      const s = document.createElement("script");
      s.src = SUPABASE_JS;
      s.onload = criar;
      s.onerror = () => { _pepinoSB = null; falha(new Error("Não consegui conectar ao Supabase.")); };
      document.head.append(s);
    });
  }
  return _pepinoSB;
}

// quem está logado fica lembrado no navegador (conferido com o Supabase a cada visita)
function lerLocal(chave) { try { return localStorage.getItem(chave); } catch (e) { return null; } }
function usuarioLogado() { return lerLocal("pepino-membro"); }
function situacaoLogado() { return lerLocal("pepino-situacao"); }
function papelLogado() { return lerLocal("pepino-papel"); }
function membroAtivo() { return !!usuarioLogado() && situacaoLogado() === "ativo"; }
function ehAdmin() { return membroAtivo() && ADMINS.includes(usuarioLogado()); }
// nome e foto padrão de cada membro (a foto muda se a pessoa trocar no perfil)
const MEMBROS_SITE = {
  fekkho: ["Felipe", "felipe.webp"], httpspedru: ["Pedro", "pedro.webp"], brenex5212: ["Breno", "breno.webp"],
  leothenard: ["Leo", "oleel.png"], luizz1603: ["Luiz", "luul.png"], lucasbcc: ["Lucas", "lulas.png"],
  furmelancholy: ["Mary", "mary.webp"], seupaidecalcinha6026: ["Daniel", "daad.png"], rodrekee: ["Rodrigo", "rodrigo.webp"],
  ouhkaes: ["Lucão", "lucao.webp"], gabigrc: ["Gabi", "gabi.webp"], gisicolin: ["Giovanni", "giovanni.webp"], furyed_: ["Maria", "maria.webp"],
};
function nomeLogado() {
  const u = usuarioLogado();
  return lerLocal("pepino-nome") || (MEMBROS_SITE[u] ? MEMBROS_SITE[u][0] : u || "");
}
function fotoLogado() {
  const u = usuarioLogado();
  return lerLocal("pepino-foto") || (MEMBROS_SITE[u] ? "images/" + MEMBROS_SITE[u][1] : "images/favicon.png");
}
// troca a foto do botão do topo (quando a pessoa muda a foto no perfil)
function mostrarFotoLogado(url) {
  try { if (url) localStorage.setItem("pepino-foto", url); else localStorage.removeItem("pepino-foto"); } catch (e) {}
  document.querySelectorAll("[data-foto-logado]").forEach((img) => (img.src = fotoLogado()));
}
// busca a foto que a pessoa escolheu no perfil
async function atualizarFotoLogado(sb) {
  const u = usuarioLogado();
  if (!u) return;
  const { data } = await sb.from("perfis").select("foto_url").eq("usuario", u).maybeSingle();
  const url = data && /^https:\/\//.test(data.foto_url || "") ? data.foto_url : null;
  if (url !== lerLocal("pepino-foto")) mostrarFotoLogado(url);
}
function guardarLogin(info) {
  try {
    localStorage.setItem("pepino-membro", info.usuario);
    localStorage.setItem("pepino-situacao", info.situacao);
    localStorage.setItem("pepino-papel", info.papel || "membro");
    if (info.nome) localStorage.setItem("pepino-nome", info.nome);
  } catch (e) {}
}
function limparLogin() {
  try { ["pepino-membro", "pepino-situacao", "pepino-papel", "pepino-nome", "pepino-foto"].forEach((c) => localStorage.removeItem(c)); } catch (e) {}
}
async function sairDoSite() {
  try { const sb = await pepinoSB(); await sb.auth.signOut(); } catch (e) {}
  limparLogin();
}
// se o navegador acha que está logado mas a sessão do Discord acabou, desloga
async function conferirSessao() {
  if (!usuarioLogado() || /area\.html$/.test(location.pathname)) return;
  try {
    const sb = await pepinoSB();
    const { data } = await sb.auth.getSession();
    if (!data.session) { limparLogin(); location.reload(); return; }
    atualizarFotoLogado(sb);
    ligarOnline();
  } catch (e) {}
}

// ---------- monta a barra de cima e a barra lateral ----------
function montarNav() {
  // <body data-menu="rpg.html"> faz uma página "filha" acender o botão da página mãe
  const paginaAtual = document.body.dataset.menu || location.pathname.split("/").pop() || "index.html";
  const itens = MENU.filter((i) => (!i.soLogado || usuarioLogado()) && (!i.soAdmin || ehAdmin())).map((i) =>
    i.separador
      ? "<hr>"
      : `<a href="${i.link}" title="${i.nome}"${i.link === paginaAtual ? ' class="atual" aria-current="page"' : ""}${i.externo ? ' target="_blank" rel="noopener"' : ""}>
           <span class="ico">${i.imagem ? (i.imagem === "favicon.png" ? `<img src="${logoAtual()}" data-logo alt="">` : `<img src="images/${i.imagem}" alt="">`) : i.subir ? `<span style="translate: 0 -${i.subir}px">${i.icone}</span>` : i.icone}</span><span class="rot">${i.nome}</span>${i.novoAte && new Date() <= new Date(i.novoAte + "T23:59:59") ? '<span class="selo-novo">Novo</span>' : ""}
         </a>`
  ).join("");

  const nav = document.createElement("header");
  nav.className = "nav";
  nav.innerHTML = `
    <button class="botao-lateral" type="button" aria-label="Abrir ou recolher o menu">☰</button>
    <a class="nav-marca" href="index.html">
      <img src="${logoAtual()}" data-logo alt=""><span>PEPINO</span>
    </a>
    <a class="botao botao-area${paginaAtual === "area.html" ? " atual" : ""}${usuarioLogado() ? " logado" : ""}" href="area.html">
      ${usuarioLogado()
        ? `<img class="foto-nav" data-foto-logado src="${fotoLogado()}" alt="" onerror="this.onerror=null;this.src='images/favicon.png'"><span class="txt">${nomeLogado().replace(/[&<>"]/g, "")}</span>`
        : `<span class="ico">🔒</span><span class="txt">Login</span>`}
    </a>`;
  const lateral = document.createElement("nav");
  lateral.className = "lateral";
  lateral.innerHTML = itens;
  const fundo = document.createElement("div");
  fundo.className = "lateral-fundo";
  document.body.prepend(nav, lateral, fundo);
  document.body.classList.add("com-lateral");

  // ☰ no computador: recolhe/expande (e lembra a escolha). No celular: abre por cima.
  const celular = window.matchMedia("(max-width: 900px)");
  let mini = false;
  try { mini = localStorage.getItem("lateral-mini") === "1"; } catch (e) {}
  const aplicar = () => {
    document.body.classList.toggle("lateral-mini", mini && !celular.matches);
    if (!celular.matches) document.body.classList.remove("lateral-aberta");
  };
  aplicar();
  celular.addEventListener("change", aplicar);
  // outras páginas podem pedir pra barra começar recolhida (sem mudar a preferência salva)
  window.recolherLateral = () => {
    mini = true;
    document.body.style.transition = "none"; // recolhe na hora, sem animação de entrada
    aplicar();
    requestAnimationFrame(() => (document.body.style.transition = ""));
  };

  nav.querySelector(".botao-lateral").addEventListener("click", () => {
    if (celular.matches) {
      document.body.classList.toggle("lateral-aberta");
    } else {
      mini = !mini;
      try { localStorage.setItem("lateral-mini", mini ? "1" : "0"); } catch (e) {}
      aplicar();
    }
  });
  fundo.addEventListener("click", () => document.body.classList.remove("lateral-aberta"));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.body.classList.remove("lateral-aberta"); });
}

// ---------- monta o rodapé ----------
function montarRodape() {
  const rodape = document.createElement("footer");
  rodape.className = "rodape";
  rodape.innerHTML = `<p>Site Oficial do Pepino - by <a href="membros.html#felipe">@fekkho</a></p>`;
  document.body.append(rodape);
}

// ---------- fundo de partículas roxas que reagem ao mouse ----------
function montarFundo() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.createElement("canvas");
  canvas.id = "fundo";
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  const mouse = { x: -9999, y: -9999 };
  let pontos = [];

  // Otimizações (pra não pesar a placa de vídeo):
  // - desenha 30 vezes por segundo (antes era a cada quadro do monitor, até 144x)
  // - desenha em resolução normal da tela (as bolinhas são pequenas, não faz diferença)
  // - para de desenhar quando a aba não está visível
  const FPS = 30;
  const INTERVALO = 1000 / FPS;
  const VEL = 60 / FPS; // compensa a velocidade pra parecer igual a antes
  const ALCANCE = 120, ALCANCE2 = ALCANCE * ALCANCE;

  // ===== modo neve (tema de Natal) =====
  const NEVE = document.body.classList.contains("natal");
  const CAMADAS = [0.4, 0.65, 0.95]; // flocos de trás (fracos) até os da frente (fortes)
  let flocos = [];
  let nevascaAte = 0;
  const novoFloco = (noTopo) => {
    const c = Math.floor(Math.random() * 3);
    return {
      x: Math.random() * innerWidth,
      y: noTopo ? -10 : Math.random() * innerHeight,
      r: (c + 1) * 0.8 + Math.random() * 1.2,
      vy: (0.35 + c * 0.3 + Math.random() * 0.3) * VEL,
      fase: Math.random() * Math.PI * 2,
      c,
    };
  };
  // ===== fogos de artifício (tema de Ano Novo) =====
  const ANONOVO = document.body.classList.contains("anonovo");
  const CORES_FOGOS = ["#ff4d4d", "#ffd54a", "#8dff6a", "#2bd9ff", "#c77dff", "#ff7ad9"];
  let foguetes = [], faiscas = [], clarões = [], proximoFoguete = 0;
  const sorteia = (lista) => lista[Math.floor(Math.random() * lista.length)];
  const TIPOS = ["esfera", "esfera", "anel", "salgueiro", "duas-cores", "palmeira"];

  function lancar() {
    foguetes.push({
      x: innerWidth * (0.12 + Math.random() * 0.76), y: innerHeight + 5,
      vx: (Math.random() - 0.5) * 1.2, vy: -(11 + Math.random() * 4),
      alvo: innerHeight * (0.12 + Math.random() * 0.33),
      cor: sorteia(CORES_FOGOS), rastro: [],
    });
  }

  function explodir(f) {
    const tipo = sorteia(TIPOS);
    const cor2 = sorteia(CORES_FOGOS.filter((c) => c !== f.cor));
    const n = tipo === "anel" ? 70 : 110 + Math.floor(Math.random() * 50);
    const forca = 7 + Math.random() * 3.5; // tamanho da explosão
    for (let k = 0; k < n; k++) {
      const ang = Math.random() * Math.PI * 2;
      let vel;
      if (tipo === "anel") vel = forca;                                   // círculo perfeito
      else if (tipo === "palmeira") vel = forca * (0.5 + Math.random() * 0.7) * (k % 8 === 0 ? 1.4 : 0.6);
      else vel = forca * Math.cbrt(Math.random());                        // esfera cheia
      const salgueiro = tipo === "salgueiro";
      faiscas.push({
        x: f.x, y: f.y, px: f.x, py: f.y,
        vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel,
        vida: 1,
        queda: salgueiro ? 0.0055 : 0.01 + Math.random() * 0.006,   // salgueiro dura mais
        peso: salgueiro ? 0.09 : 0.05,                               // e cai mais (efeito de chorão)
        cor: salgueiro ? "#ffd54a" : tipo === "duas-cores" && k % 2 ? cor2 : f.cor,
        brilha: Math.random() < 0.35,                                // algumas cintilam no fim
      });
    }
    clarões.push({ x: f.x, y: f.y, cor: f.cor, vida: 1 });
  }

  function desenharFogos(t) {
    if (t > proximoFoguete) {
      lancar();
      if (Math.random() < 0.35) lancar();           // às vezes sobem dois juntos
      proximoFoguete = t + 700 + Math.random() * 1300;
    }
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";

    // clarão no céu na hora da explosão
    for (let i = clarões.length - 1; i >= 0; i--) {
      const c = clarões[i];
      const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, 220);
      g.addColorStop(0, c.cor); g.addColorStop(1, "transparent");
      ctx.globalAlpha = c.vida * 0.4; ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(c.x, c.y, 220, 0, Math.PI * 2); ctx.fill();
      c.vida -= 0.15;
      if (c.vida <= 0) clarões.splice(i, 1);
    }

    // foguetes subindo, com rastro
    for (let i = foguetes.length - 1; i >= 0; i--) {
      const f = foguetes[i];
      f.rastro.push([f.x, f.y]);
      if (f.rastro.length > 7) f.rastro.shift();
      f.x += f.vx; f.y += f.vy; f.vy += 0.16;
      ctx.strokeStyle = f.cor; ctx.lineWidth = 2.5;
      for (let k = 1; k < f.rastro.length; k++) {
        ctx.globalAlpha = k / f.rastro.length * 0.8;
        ctx.beginPath(); ctx.moveTo(...f.rastro[k - 1]); ctx.lineTo(...f.rastro[k]); ctx.stroke();
      }
      ctx.globalAlpha = 1; ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(f.x, f.y, 2.2, 0, Math.PI * 2); ctx.fill();
      if (f.y <= f.alvo || f.vy > -2) { explodir(f); foguetes.splice(i, 1); }
    }

    // faíscas: cada uma desenha um risquinho de onde estava até onde está (fica com cara de rastro)
    for (let i = faiscas.length - 1; i >= 0; i--) {
      const p = faiscas[i];
      p.px = p.x; p.py = p.y;
      p.x += p.vx; p.y += p.vy;
      p.vx *= 0.96; p.vy = p.vy * 0.96 + p.peso;
      p.vida -= p.queda;
      if (p.vida <= 0) { faiscas.splice(i, 1); continue; }
      let a = p.vida;
      if (p.brilha && p.vida < 0.45) a *= Math.random() < 0.5 ? 1 : 0.15; // cintila
      ctx.globalAlpha = a;
      ctx.strokeStyle = p.cor;
      ctx.lineWidth = 3 * Math.max(0.4, p.vida);
      ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }

  function desenharNeve(t) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (ANONOVO) desenharFogos(t);
    // easter egg: nevasca. "forca" sobe e desce suave (0 a 1) pra o vento não começar/parar do nada
    const resta = nevascaAte - Date.now();
    const forte = resta > 0;
    const forca = forte ? Math.min(1, resta / 1500, (DURACAO_NEVASCA - resta) / 800) : 0;
    const vento = forca * (5 + 3 * Math.sin(t / 350)) * VEL; // rajadas
    // na nevasca entram muitos flocos extras (também pela esquerda, de onde vem o vento)
    if (forte && flocos.length < 700) {
      for (let k = 0; k < 16; k++) {
        const f = novoFloco(true);
        if (Math.random() < 0.4) { f.x = -10; f.y = Math.random() * innerHeight; }
        flocos.push(f);
      }
    }
    ctx.fillStyle = "#fff";
    for (let c = 0; c < 3; c++) {
      ctx.globalAlpha = CAMADAS[c];
      ctx.beginPath();
      for (const f of flocos) {
        if (f.c !== c) continue;
        f.y += f.vy * (1 + forca * 2.2);
        f.x += Math.sin(t / 1200 + f.fase) * 0.35 * VEL + vento * (0.6 + f.c * 0.3);
        // o mouse empurra os flocos pro lado
        const dx = f.x - mouse.x, dy = f.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 6400) f.x += (dx > 0 ? 1 : -1) * 1.2 * VEL;
        if (f.x > innerWidth + 10) f.x = -10;
        if (f.x < -10) f.x = innerWidth + 10;
        ctx.moveTo(f.x + f.r, f.y);
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // flocos que encostaram no montinho do chão viram neve acumulada e voltam pro topo
    // (os flocos de trás passam direto, pra dar profundidade; os extras da nevasca somem)
    const base = qtdFlocos();
    for (let i = flocos.length - 1; i >= 0; i--) {
      const f = flocos[i];
      const col = Math.max(0, Math.min(chao.length - 1, Math.round(f.x / COL)));
      const noChao = f.c > 0 && f.y >= innerHeight - chao[col];
      if (noChao || f.y > innerHeight + 10) {
        if (noChao) acumular(f.x, f.r);
        if (!forte && flocos.length > base) flocos.splice(i, 1);
        else flocos[i] = novoFloco(true);
      }
    }
    desenharChao();
  }
  const qtdFlocos = () => Math.min(140, Math.floor((innerWidth * innerHeight) / 9000));

  // ===== neve acumulando no fim da tela =====
  // "chao" guarda a altura do montinho de neve a cada 6px; cresce quando um floco cai nele.
  const COL = 6, MAX_CHAO = 46;
  let chao = [];
  const iniciarChao = () => {
    chao = Array.from({ length: Math.ceil(innerWidth / COL) + 2 }, (_, i) => 4 + Math.sin(i / 7) * 2);
  };
  function acumular(x, r) {
    const i = Math.round(x / COL);
    for (let k = -3; k <= 3; k++) {
      const j = i + k;
      if (j < 0 || j >= chao.length) continue;
      const add = r * 0.9 * (1 - Math.abs(k) / 4);
      chao[j] = Math.min(MAX_CHAO + Math.sin(j / 5) * 4, chao[j] + add);
    }
  }
  function desenharChao() {
    const h = innerHeight;
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = "#f4f0ff";
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h - chao[0]);
    for (let i = 1; i < chao.length - 1; i++) {
      const x = i * COL, xm = x + COL / 2;
      ctx.quadraticCurveTo(x, h - chao[i], xm, h - (chao[i] + chao[i + 1]) / 2);
    }
    ctx.lineTo(innerWidth, h);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  const DURACAO_NEVASCA = 7000;
  window.nevasca = () => {
    nevascaAte = Date.now() + DURACAO_NEVASCA;
    // avisa a página (a Home mostra o cardzinho do Natal enquanto a nevasca dura)
    document.dispatchEvent(new CustomEvent("nevasca", { detail: { duracao: DURACAO_NEVASCA } }));
  };

  function redimensionar() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    if (NEVE) { flocos = Array.from({ length: qtdFlocos() }, () => novoFloco(false)); iniciarChao(); return; }
    const qtd = Math.min(80, Math.floor((innerWidth * innerHeight) / 16000));
    pontos = Array.from({ length: qtd }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      vx: (Math.random() - 0.5) * 0.4 * VEL,
      vy: (Math.random() - 0.5) * 0.4 * VEL,
      r: Math.random() * 1.6 + 0.6,
    }));
  }

  function desenhar() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // bolinhas (todas num desenho só)
    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(199,125,255,0.85)";
    ctx.beginPath();
    for (const p of pontos) {
      // o mouse empurra as partículas
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < ALCANCE2) { const d = Math.sqrt(d2) || 1; p.x += (dx / d) * 1.5 * VEL; p.y += (dy / d) * 1.5 * VEL; }
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > innerWidth) p.vx *= -1;
      if (p.y < 0 || p.y > innerHeight) p.vy *= -1;
      ctx.moveTo(p.x + p.r, p.y);
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    }
    ctx.fill();
    // linhas entre partículas próximas
    ctx.strokeStyle = "rgb(160,32,240)";
    ctx.lineWidth = 1;
    for (let i = 0; i < pontos.length; i++) {
      const a = pontos[i];
      for (let j = i + 1; j < pontos.length; j++) {
        const b = pontos[j];
        const dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < ALCANCE2) {
          ctx.globalAlpha = 0.35 * (1 - Math.sqrt(d2) / ALCANCE);
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  let ultimo = 0, rodando = false;
  function loop(t) {
    if (!rodando) return;
    requestAnimationFrame(loop);
    if (t - ultimo < INTERVALO) return;
    ultimo = t;
    NEVE ? desenharNeve(t) : desenhar();
  }
  function iniciar() { if (!rodando) { rodando = true; requestAnimationFrame(loop); } }
  function parar() { rodando = false; }
  document.addEventListener("visibilitychange", () => (document.hidden ? parar() : iniciar()));

  const quadro = () => (NEVE ? desenharNeve(performance.now()) : desenhar());
  addEventListener("resize", () => { redimensionar(); quadro(); });
  addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
  redimensionar();
  quadro();
  if (!document.hidden) iniciar();
}

// ---------- cards inclinam em 3D seguindo o mouse (todo o site) ----------
// Vale pra .item, .proj e .evento. Só em computador (no celular não tem "passar o mouse").
function ativarInclinacao() {
  if (!window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
  const SELETOR = ".item, .proj, .evento, .efeito";
  let atual = null;
  const soltar = () => {
    if (atual) { atual.style.setProperty("--rx", "0deg"); atual.style.setProperty("--ry", "0deg"); atual = null; }
  };
  document.addEventListener("pointermove", (e) => {
    const card = e.target instanceof Element ? e.target.closest(SELETOR) : null;
    if (card !== atual) soltar();
    if (!card || card.classList.contains("aberto")) return; // card de membro aberto não inclina
    atual = card;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    card.style.setProperty("--ry", (x * 8).toFixed(2) + "deg");
    card.style.setProperty("--rx", (-y * 8).toFixed(2) + "deg");
  }, { passive: true });
  document.addEventListener("pointerleave", soltar);
}

// ---------- elementos aparecem suavemente ao rolar ----------
function animarEntrada() {
  const els = document.querySelectorAll(".cartao, .item, .titulo");
  if (!("IntersectionObserver" in window)) return;
  const obs = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visivel"); obs.unobserve(e.target); } });
  }, { threshold: 0.1 });
  els.forEach((el) => { el.classList.add("aparecer"); obs.observe(el); });
}

// liga o tema da época (tem que vir antes de montar a barra e o fundo)
if (temaNatal()) document.body.classList.add("natal");
if (temaAnoNovo()) document.body.classList.add("anonovo");

montarNav();
montarRodape();
montarFundo();
animarEntrada();
ativarInclinacao();
aplicarLogos();
if (temaNatal()) montarVaral();
conferirSessao();
