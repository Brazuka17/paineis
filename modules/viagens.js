/* Módulo Radar de Viagens & Milhas — lê "Planejamento de Viagem", "Base Histórica de Passagens" e a aba "Viagens" do Painel Financeiro. */
(function () {
  // "11.900 Pontos Azul + R$ 98,44" -> 11900 ; número puro -> ele mesmo
  const ptsDe = v => { if (typeof v === "number") return v; if (/^\d{1,3}(\.\d{3})+$/.test(String(v || "").trim())) return +String(v).replace(/\./g, ""); const m = String(v || "").match(/([\d.]+)\s*(pontos|pts|milhas)/i); return m ? +m[1].replace(/\./g, "") : null; };
  // Milhas em texto: "8.000" é oito mil (P.num leria 8)
  const milh = v => typeof v === "string" && /^\d{1,3}(\.\d{3})+$/.test(v.trim()) ? +v.replace(/\./g, "") : P.num(v);
  // Taxa em "57.300 Pontos Azul + R$ 295,32"
  const taxaDe = v => { const m = String(v || "").match(/\+\s*R\$\s*([\d.]+,\d{2})/); return m ? P.num(m[1]) : null; };
  const S = PAINEIS_CONFIG.sheets;
  const q = t => "'" + String(t).replace(/'/g, "''") + "'";

  const dth = v => { if (typeof v === "number") { const d = P.date(v); return d ? new Date(Math.round(+d / 60000) * 60000) : null; } const d = P.date(v), m = String(v || "").match(/\s(\d{1,2}):(\d{2})/); return d && m ? new Date(d.getFullYear(), d.getMonth(), d.getDate(), +m[1], +m[2]) : d; };
  const semFalha = p => p.catch(e => { if (e instanceof P.AuthError || e.status === 429) throw e; return []; });
  // Várias abas em um pedido só (o Google limita 60 por minuto); se faltar alguma, lê uma a uma
  const juntas = (id, rs) => P.batchGet(id, rs).catch(e => { if (e instanceof P.AuthError || e.status === 429) throw e; return e.status === 400 ? Promise.all(rs.map(r => semFalha(P.batchGet(id, [r])).then(v => v[0] || []))) : []; });

  function parseTitle(t) {
    const m = String(t).match(/^(.*?)[\s_]*_?\s*(\d{1,2})\/(\d{4})\s*$/);
    if (!m) return null;
    return { title: t, nome: m[1].replace(/[_\s]+$/, "").trim(), m: +m[2] - 1, y: +m[3] };
  }

  // Compras por cartão e mês, dos últimos 13 meses (sem tarifas): guarda só o total, não cada compra
  function somaFaturas(ls) {
    const g = {}; ls.forEach(r => { const m = P.month(r[0]), v = P.num(r[7]); if (!m || v === null || !r[2] || /tarifa/i.test(r[8] || "")) return; const k = r[2] + "§" + (m.y * 12 + m.m); g[k] = (g[k] || 0) + v; });
    const n = new Date().getFullYear() * 12 + new Date().getMonth(); return Object.entries(g).map(([k, v]) => { const [c, m] = k.split("§"); return [c, +m, +v.toFixed(2)]; }).filter(x => x[1] > n - 13);
  }

  async function load() {
    const now = new Date(), nowKey = now.getFullYear() * 12 + now.getMonth();
    let abas;
    // Quem não tem acesso às planilhas principais usa a planilha própria
    try { abas = await P.sheetTitles(S.planejamento); } catch (e) { if (S.familia && (e.status === 403 || e.status === 404)) return loadFamilia(nowKey); throw e; }
    const titles = abas.map(parseTitle).filter(Boolean);
    const up = titles.filter(t => t.y * 12 + t.m >= nowKey).sort((a, b) => (a.y * 12 + a.m) - (b.y * 12 + b.m));
    const [tripVals, pass, fin, ext, fx, fat] = await Promise.all([
      up.length ? P.batchGet(S.planejamento, up.map(t => q(t.title) + "!A1:H80")) : Promise.resolve([]),
      P.batchGet(S.passagens, ["Alertas_Saindo_SP!A1:R5000", "Promos_Pontos!A1:K3000", "Parametros_CPM_e_Compras!A1:G40", "Saldos_Pontos!A1:P200", "Hist_Saldos!A1:E5000", "Clubes!A1:M40", "Bonus_Tempo_Clube!A1:H500"]),
      // Direto do Planejamento; se falhar, a aba importada do Painel (pode estar atrasada); sem nenhuma, o resto do app continua
      P.tripRows(abas).then(v => v ? [v, true] : P.batchGet(S.financeiro, ["Viagens!A1:F3000"]).catch(e => { if (e instanceof P.AuthError || e.status === 429) throw e; return null; })),
      // Abas novas (v38) e dólar do Radar de Mercado: se faltarem, o resto do app continua
      juntas(S.passagens, ["Agenda_Viagens!A1:M300", "Cartoes_Beneficiarios!A1:I100", "Beneficios_Aeroporto!A1:L300", "Beneficios_Usados!A1:M500", "Anuidades_Clubes!A1:K200", "Dicas_Milhas!A1:H300", "Regras_Cartoes!A1:L60", "Economia_Viagens!A1:L500", "QR_Reservas!A1:H200", "Moedas!A1:F60", "Formas_Pagamento!A1:L60"]),
      semFalha(P.batchGet(S.mercado, ["Hist_GF!A3:B3000"])),
      semFalha(P.batchGet(S.financeiro, ["'Lançamentos Cartões'!A2:I15000"]).then(([ls]) => somaFaturas(ls)))
    ]);
    return { up, tripVals, alertas: pass[0], promos: pass[1], cpm: pass[2], saldos: pass[3] || [], histSaldos: pass[4] || [], clubes: pass[5] || [], bonusTempo: pass[6] || [], viagens: fin ? fin[0] || [] : null, viagDireto: !!(fin && fin[1]), agenda: ext[0] || [], cartoes: ext[1] || [], benef: ext[2] || [], usados: ext[3] || [], anuid: ext[4] || [], fx: fx[0] || [], dicas: ext[5] || [], regras: ext[6] || [], econ: ext[7] || [], qrs: ext[8] || [], moedas: ext[9] || [], formas: ext[10] || [], fat, pastCount: titles.length - up.length };
  }

  // Planilha própria: agenda em comum e dados de mercado chegam por fórmula; as viagens só da pessoa ficam nela
  async function loadFamilia(nowKey) {
    const N = ["Agenda_Comum!A1:M300", "Agenda_Minhas!A1:M300", "Custos_Minhas!A1:I400", "Alertas!A1:R5000", "Promos!A1:K3000", "Milheiro!A1:B40", "Beneficios!A1:L300", "Cartoes!A1:G100", "Dolar!A1:B3000"], [R, moe] = await Promise.all([P.batchGet(S.familia, N), semFalha(P.batchGet(S.familia, ["Moedas!A1:F60"]))]), falhas = [];
    // Fórmula com erro vira aviso na tela, nunca lista vazia sem explicação
    const [comum, minhas, custos, alertas, promos, cpm, benef, cartoes, fx] = R.map((v, i) => { if (/^#|^Loading|^Carregando/i.test(String((v[0] || [])[0] || "")) || (!v.length && i !== 1 && i !== 2)) { falhas.push(N[i].split("!")[0]); return []; } return v; });
    const agenda = [["h"], ...comum.slice(1), ...minhas.slice(1)].filter(r => r[0]), cs = custos.slice(1).filter(r => r[0]);
    const ts = [...new Set(agenda.slice(1).concat(cs).map(r => String(r[0]).trim()))].map(parseTitle).filter(Boolean), up = ts.filter(t => t.y * 12 + t.m >= nowKey).sort((a, b) => (a.y * 12 + a.m) - (b.y * 12 + b.m));
    const tripVals = up.map(t => [[], [], ["Pessoas", "Gasto_Detalhe"], ...cs.filter(r => String(r[0]).trim() === t.title).map(r => r.slice(1))]);
    const viagens = [["h"], ...cs.map(r => [parseTitle(String(r[0]).trim()), r]).filter(x => x[0]).map(([t, r]) => [t.nome, t.y, t.m + 1, r[2], r[4], "Outros"])];
    return { perfil: "familia", falhas, up, tripVals, alertas, promos, cpm, saldos: [], histSaldos: [], clubes: [], bonusTempo: [], viagens, viagDireto: true, agenda, cartoes, benef, usados: [], anuid: [], fx: fx.slice(1), dicas: [], regras: [], econ: [], qrs: [], moedas: moe[0] || [], fat: [], pastCount: ts.length - up.length };
  }

  function model(raw) {
    const trips = raw.up.map((t, i) => {
      const v = raw.tripVals[i] || [];
      const hi = v.findIndex(r => String(r[1] || "").toLowerCase().includes("gasto"));
      const items = (hi >= 0 ? v.slice(hi + 1) : []).filter(r => r[1] || P.num(r[3])).map(r => ({
        quem: r[0], item: r[1], emp: r[2], valor: P.num(r[3]), ptxt: String(r[4] || ""), pts: ptsDe(r[4]), status: r[5] || "", obs: r[6] || "", din: P.num(r[7]),
        receber: /receber/i.test(String(r[4] || "") + String(r[5] || "") + String(r[1] || "")) ? P.num((String(r[4] || "").match(/R\$\s*([\d.]+,\d{2})/) || [])[1]) : null
      }));
      const total = P.num((v[0] || [])[3]) ?? items.reduce((s, x) => s + (x.valor || 0), 0);
      return { ...t, items, total, pts: items.reduce((s, x) => s + (x.receber ? 0 : (x.pts || 0)), 0), din: items.reduce((s, x) => s + (x.din || 0), 0) };
    });
    const alertas = raw.alertas.slice(1).filter(r => r[4]).map(r => ({
      d: P.date(r[1]), fonte: r[2], orig: r[3], dest: r[4], prog: r[5], cab: r[6], milhas: milh(r[7]), cpm: P.num(r[8]), taxas: P.num(r[9]),
      custo: P.num(r[10]), pag: P.num(r[11]), econ: P.num(r[12]), desc: r[13], rec: String(r[14] || ""), det: r[15], link: r[16], per: r[17]
    })).sort((a, b) => (b.d || 0) - (a.d || 0));
    const promos = raw.promos.slice(1).filter(r => r[3]).map(r => ({ d: P.date(r[1]), fonte: r[2], prog: r[3], tipo: r[4], oferta: r[5], val: r[6], cpm: r[7], rec: String(r[8] || ""), det: r[9], link: r[10] }))
      .sort((a, b) => (b.d || 0) - (a.d || 0));
    const cpm = raw.cpm.slice(1).filter(r => r[0]).map(r => ({ prog: r[0], base: P.num(r[1]), hist: r[2], cartoes: r[5] }));
    const nowK = new Date().getFullYear() * 12 + new Date().getMonth();
    // Só viagens de meses já encerrados: as do mês atual em diante ficam em "Próximas viagens"
    const feitas = (raw.viagens || []).slice(1).filter(r => r[0] && P.num(r[1]) && P.num(r[2])).map(r => ({ viagem: r[0], ano: P.num(r[1]), mes: P.num(r[2]), det: r[3] || "", valor: P.num(r[4]) || 0, tipo: r[5] || "Outros" })).filter(v => v.ano * 12 + v.mes - 1 < nowK);
    const saldos = (raw.saldos || []).slice(1).filter(r => r[0]).map(r => {
      const saldo = P.num(r[2]), cpmv = P.num(r[5]);
      return { prog: r[0], tit: r[1] || "", saldo, venc: P.date(r[3]), aVencer: P.num(r[4]), cpm: cpmv,
        valor: saldo !== null && cpmv !== null ? saldo / 1000 * cpmv : null, atual: P.date(r[7]), fonte: r[8] || "", obs: r[9] || "",
        merc: P.num(r[10]), valorMerc: saldo !== null && P.num(r[10]) !== null ? saldo / 1000 * P.num(r[10]) : null, fonteMerc: r[12] || "", comoMeu: r[13] || "", dMeu: P.date(r[14]), dMerc: P.date(r[15]) };
    });
    const histSaldos = (raw.histSaldos || []).slice(1).filter(r => r[0]).map(r => ({ d: P.date(r[0]), prog: r[1], tit: r[2], saldo: P.num(r[3]) })).filter(h => h.d && h.saldo !== null);
    const clubes = (raw.clubes || []).slice(1).filter(r => r[0] && r[1]).map(r => ({ tit: r[0], prog: r[1], clube: r[2] || "", mod: r[3] || "", ini: P.date(r[4]), desde: P.date(r[5]), renov: r[6] || "", renovD: (() => { const d0 = P.date(r[6]); if (d0) return d0; const b = P.date(r[5]) || P.date(r[4]); if (!b) return null; const h = new Date(new Date().toDateString()); let d = new Date(h.getFullYear(), b.getMonth(), b.getDate()); if (d < h) d = new Date(h.getFullYear() + 1, b.getMonth(), b.getDate()); return d; })(), meses: P.num(r[7]), bonus: r[8] || "", prox: P.date(r[9]), proxTxt: r[9] || "", sit: r[10] || "", fonte: r[11] || "", obs: r[12] || "" }));
    const bonusTempo = (raw.bonusTempo || []).slice(1).filter(r => r[0] && r[1]).map(r => ({ ano: +r[0], tit: r[1], d: P.date(r[2]), op: r[3] || "", base: P.num(r[4]), pct: r[5] || "", bonus: P.num(r[6]) || 0, fonte: r[7] || "" }));
    const T = x => String(x ?? "").trim(), corpo = x => (x || []).slice(1).filter(r => r[0]);
    const agenda = corpo(raw.agenda).map(r => ({ tk: norm(r[0]), tipo: T(r[1]).toLowerCase().replace(/^(passeio|parque|ticket|tour|ingresso)s?$/, "ingresso"), res: T(r[2]), quem: T(r[3]), sent: T(r[4]).toLowerCase(), de: T(r[5]), para: T(r[6]), voo: T(r[7]), op: T(r[8]), ini: dth(r[9]), fim: dth(r[10]), obs: T(r[12]) }));
    const qrs = corpo(raw.qrs).map(r => ({ tk: norm(r[0]), tipo: T(r[1]), res: T(r[2]), quem: T(r[3]), sent: T(r[4]).toLowerCase(), img: "data:image/png;base64," + T(r[5]), fonte: T(r[6]), quando: T(r[7]) }));
    const cartoes = corpo(raw.cartoes).map(r => ({ cartao: T(r[0]), prog: T(r[2]), pessoa: T(r[3]), papel: T(r[4]), sit: T(r[5]), regra: T(r[6]) }));
    const benef = corpo(raw.benef).map(r => ({ aps: T(r[0]).split(/[,;\s]+/), progs: T(r[1]).split(/\s*;\s*/), tipo: T(r[2]), nome: T(r[3]), onde: T(r[4]), quando: T(r[5]).toLowerCase(), hora: T(r[6]), regra: T(r[7]), link: T(r[8]), fonte: T(r[9]), data: P.date(r[10]), sit: T(r[11]) }));
    const usados = corpo(raw.usados).map(r => ({ d: P.date(r[0]), viagem: T(r[1]), ap: T(r[2]), sent: T(r[3]), ben: T(r[4]), quem: T(r[5]), cartao: T(r[6]), tipo: /d[óo]lar/i.test(T(r[7])) ? "dólar" : "conta", conta: P.num(r[8]), usd: P.num(r[9]), cambio: P.num(r[10]), econ: P.num(r[11]) }));
    const anuid = corpo(raw.anuid).map(r => ({ ano: P.num(r[0]), nome: T(r[1]), tipo: T(r[2]), tit: T(r[3]), custo: P.num(r[4]), sit: T(r[5]), obs: T(r[6]), conf: P.num(r[7]), est: P.num(r[8]), regra: T(r[9]), quando: typeof r[10] === "number" ? P.dmy(P.date(r[10])) : P.date(r[10]) ? P.dmy(P.date(r[10])) : T(r[10]) }));
    const regras = corpo(raw.regras).map(r => ({ tipo: T(r[0]), cartao: T(r[1]), fatura: T(r[2]), prog: T(r[3]), nac: P.num(r[4]), intl: P.num(r[5]), meta: T(r[6]), alvo: P.num(r[7]), n: P.num(r[8]), sit: T(r[9]), fonte: T(r[10]) }));
    const fat = (raw.fat || []).map(x => ({ c: String(x[0]), k: x[1], v: x[2] }));
    // Preços de comparação: casa por viagem, ano, item e ordem (2ª "Hospedagem" da mesma viagem = 2)
    const econ = new Map(corpo(raw.econ).filter(r => P.num(r[1])).map(r => [[norm(r[0]), P.num(r[1]), norm(r[3]), P.num(r[4]) || 1].join("|"), { menor: P.num(r[5]), sMenor: T(r[6]), mesmo: P.num(r[7]), sMesmo: T(r[8]), fonte: T(r[9]), como: T(r[10]), quando: P.date(r[11]) ? P.dmy(P.date(r[11])) : "" }])), vez = {};
    feitas.forEach(v => { const k = [norm(v.viagem), v.ano, norm(v.det)].join("|"); vez[k] = (vez[k] || 0) + 1; v.e = econ.get(k + "|" + vez[k]) || null; });
    const fx = (raw.fx || []).map(r => ({ d: P.date(r[0]), v: P.num(r[1]) })).filter(x => x.d && x.v).map(x => ({ ...x, d: dia0(x.d) })).sort((a, b) => a.d - b.d);
    const dicas = corpo(raw.dicas).map(r => ({ tipo: T(r[0]), prog: T(r[1]), txt: T(r[2]), lim: P.num(r[3]), merc: P.num(r[4]), dia: typeof r[5] === "number" ? dma(P.date(r[5])) : T(r[5]), pag: T(r[6]), obs: T(r[7]) }));
    // Aba "Moedas": r = reais por 1, u = quanto R$ 1 compra, em = pedaços do nome da viagem (* = todas)
    const moedas = (raw.moedas || []).slice(1).map(r => ({ nome: T(r[0]), cod: T(r[1]), r: P.num(r[2]), u: P.num(r[3]), em: T(r[4]).split(",").map(norm).filter(Boolean), todas: T(r[4]).trim() === "*" })).filter(m => /^[A-Z]{3}$/.test(m.cod) && m.r > 0);
    const formas = corpo(raw.formas).map(r => ({ nome: T(r[0]), ic: T(r[1]) || "💳", grupo: T(r[2]), moeda: T(r[3]), sp: P.num(r[4]) || 0, iof: P.num(r[5]) || 0, extra: P.num(r[6]) || 0, cartao: T(r[7]), pede: /^sim/i.test(T(r[8])), sit: T(r[9]), fonte: T(r[10]), em: typeof r[11] === "number" ? P.dmy(P.date(r[11])) : T(r[11]) }));
    return { formas, moedas, dicas, trips, alertas, promos, cpm, feitas, saldos, histSaldos, clubes, bonusTempo, agenda, cartoes, benef, usados, anuid, fx, regras, fat, qrs };
  }

  const recPill = r => {
    const u = r.toUpperCase();
    const cls = u.includes("EMITIR") || u.includes("COMPRAR") ? "good" : u.includes("PAGANTE") || u.includes("NÃO") ? "bad" : "warn";
    return `<span class="pill ${cls}">${P.esc(r || "—")}</span>`;
  };
  const link = (u, t = "abrir") => P.safeUrl(u) ? `<a href="${P.esc(P.safeUrl(u))}" target="_blank" rel="noopener">${t}</a>` : "";
  // Ícones genéricos (não são logos das marcas): avião para companhias, estrela para programas de pontos
  const ICO = {
    cama: '<path d="M3 6v13M3 16h18v3M21 16v-3a3 3 0 0 0-3-3h-7v6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7" cy="12" r="2" fill="currentColor"/>',
    carro: '<path d="M5 11l1.6-4.4A2 2 0 0 1 8.5 5.3h7a2 2 0 0 1 1.9 1.3L19 11a2 2 0 0 1 2 2v5h-3v-2H6v2H3v-5a2 2 0 0 1 2-2zm2.3 0h9.4l-1.2-3.5h-7zM7 14.8a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4zm10 0a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4z" fill="currentColor" fill-rule="evenodd"/>',
    ticket: '<path d="M3 7h18v3.5a1.5 1.5 0 0 0 0 3V17H3v-3.5a1.5 1.5 0 0 0 0-3zM14 7v10" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    aviao: '<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" fill="currentColor"/>',
    estrela: '<path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z" fill="currentColor"/>',
    globo: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" fill="none" stroke="currentColor" stroke-width="1.6"/>',
    mala: '<rect x="4" y="7" width="16" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M4 12h16" fill="none" stroke="currentColor" stroke-width="2"/>',
    cracha: '<rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="11" r="2.2" fill="currentColor"/><path d="M5.5 16.5c.6-1.8 2-2.7 3.5-2.7s2.9.9 3.5 2.7M14 10h4M14 13h4" stroke="currentColor" stroke-width="1.6" fill="none"/>'
  };
  const FAMCOR = { "Esfera": ["estrela", "#e5484d"], "Livelo": ["estrela", "#d6409f"], "Azul Fidelidade": ["aviao", "#3e63dd"], "LATAM Pass": ["aviao", "#8e4ec6"], "Avios": ["globo", "#c2410c"] };
  const badge = (nome, size = 34) => { const [ic, cor] = FAMCOR[nome] || (/azul|latam|gol|smiles|avios|iberia|qatar|finnair|british/i.test(nome) ? ["aviao", "#0d74ce"] : ["estrela", "#6e56cf"]);
    return `<span aria-hidden="true" style="display:inline-flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:50%;background:color-mix(in srgb, ${cor} 18%, transparent);color:${cor};flex:none"><svg viewBox="0 0 24 24" width="${Math.round(size * .55)}" height="${Math.round(size * .55)}">${ICO[ic]}</svg></span>`; };
  const icone = (k, cor = "var(--accent)", size = 30) => `<span aria-hidden="true" style="display:inline-flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:50%;background:color-mix(in srgb, ${cor} 16%, transparent);color:${cor};flex:none"><svg viewBox="0 0 24 24" width="${Math.round(size * .55)}" height="${Math.round(size * .55)}">${ICO[k]}</svg></span>`;
  // Botão "Atualizar": abre um chat novo do Claude com o pedido pronto (o app só lê a planilha; quem varre Drive/Gmail é o Claude)
  const PLAN = "1XQGmNMrm0NPdVwfaPTR5IAHDFw4dKZsGm_zEZ9pBD0U";
  const atualizar = escopo => { const q = `Atualize agora o app Viagens & Milhas: ${escopo}. Dispare agora a tarefa agendada "Pontos e milhas – varredura semanal de saldos e validades" (trig_019bkNaziiaVaWws4hU7Ug7J) com fire_trigger. Se não der, faça você mesmo a mesma varredura só para esse escopo: vasculhe as pastas do Google Drive e o Gmail desde a última atualização, recalcule (saldos, validades, milheiro ponderado, bônus por tempo de clube) e grave na planilha ${PLAN} seguindo as regras de cada aba. No fim, me diga o que mudou (antes → depois) e o que ficou pendente.${P.pedidoExtra()}`;
    return `<a class="btn small" href="https://claude.ai/new?q=${encodeURIComponent(q)}" target="_blank" rel="noopener noreferrer" style="margin-left:auto;text-decoration:none;font-size:12px;font-weight:500;white-space:nowrap">↻ Atualizar</a>`; };
  // Renovação do clube: alerta com 3, 2 e 1 mês de antecedência para decidir antes da renovação automática
  const renovPill = c => { const n = days(c.renovD), dt = P.dmy(c.renovD);
    if (n < 0) return `<span class="pill">renovou em ${dt}</span>`;
    if (n <= 30) return `<span class="pill bad">⚠ renova em ${n} dias (${dt}): decidir agora se renova ou cancela</span>`;
    if (n <= 60) return `<span class="pill warn">renova em ${n} dias (${dt}): faltam 2 meses para decidir</span>`;
    if (n <= 90) return `<span class="pill warn">renova em ${n} dias (${dt}): faltam 3 meses para decidir</span>`;
    return `<span class="pill good">completa 1 ano / renova em ${dt} (${n} dias)</span>`; };
  const tempo = m => { const a = Math.floor(m / 12), r = m % 12; return [a ? a + (a > 1 ? " anos" : " ano") : "", r ? r + (r > 1 ? " meses" : " mês") : ""].filter(Boolean).join(" e ") || "menos de 1 mês"; };
  // Texto longo vira "Saiba mais"; avisos importantes ficam sempre visíveis
  const IMPORTANTE = /aten[çc][ãa]o|confirmar|conferir|pendente|venc|cancel|prazo|urgente|⚠/i;
  const saiba = (txt, cls = "m") => { const s = String(txt || "").trim(); if (!s) return "";
    if (IMPORTANTE.test(s.replace(/n[ãa]o vence[m]?/gi, ""))) return `<div class="${cls} aviso">${P.esc(s)}</div>`;
    return s.length <= 70 ? `<div class="${cls}">${P.esc(s)}</div>` : `<details class="mais"><summary>Saiba mais</summary><div class="${cls}">${P.esc(s)}</div></details>`; };
  const days = d => d ? Math.round((d - new Date(new Date().toDateString())) / 86400000) : null;

  // "Mar/2027 a Jun/2027" -> {ini, fim}
  const MM = { jan: 0, fev: 1, feb: 1, mar: 2, abr: 3, apr: 3, mai: 4, may: 4, jun: 5, jul: 6, ago: 7, aug: 7, set: 8, sep: 8, out: 9, oct: 9, nov: 10, dez: 11, dec: 11 };
  function janela(per) {
    const ms = [...String(per || "").toLowerCase().replace(/março/g, "mar").matchAll(/\b(jan(?:eiro)?|fev(?:ereiro)?|feb|mar|abr(?:il)?|apr|mai(?:o)?|may|jun(?:ho)?|jul(?:ho)?|ago(?:sto)?|aug|set(?:embro)?|sep|out(?:ubro)?|oct|nov(?:embro)?|dez(?:embro)?|dec)\b\.?\s*(?:\/?\s*(\d{4}))?/g)].map(m => ({ m: MM[m[1].slice(0, 3)], y: m[2] ? +m[2] : null }));
    while (ms.length && !ms[ms.length - 1].y) ms.pop();
    if (!ms.length) return null;
    for (let i = ms.length - 2; i >= 0; i--) if (!ms[i].y) ms[i].y = ms[i + 1].y - (ms[i].m > ms[i + 1].m ? 1 : 0);
    const a = ms[0], b = ms.reduce((x, y) => y.y * 12 + y.m > x.y * 12 + x.m ? y : x);
    return { ini: new Date(a.y, a.m, 1), fim: new Date(b.y, b.m + 1, 0) };
  }
  const iata = t => (String(t || "").match(/\b([A-Z]{3})\b/) || [])[1] || String(t || "").replace(/\s*\(.*\)/, "");
  const ymd = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  // Dias de ida e de volta escritos no alerta ("ida 06, 09 ou 10/03, volta 18/03/27"). Não inventa dia: sem dia escrito, devolve vazio
  function diasDoTrecho(seg, base) {
    const out = [], marca = (d, m, y) => { let a = y ? (y < 100 ? 2000 + y : y) : base.getFullYear(), x = new Date(a, m - 1, d); if (!y && x < base) x = new Date(a + 1, m - 1, d); if (m >= 1 && m <= 12 && x.getMonth() === m - 1) out.push(+x); return x; };
    const lista = (txt, m, y) => { let ult = null; txt.replace(/(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?/g, (_, a, b) => { for (let d = +a; d <= +(b || a) && d <= 31; d++) ult = marca(d, m, y); return ""; }); return ult; };
    const s = seg.replace(/\b(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-zç]*\.?(?:\/(\d{2,4}))?\s*\(([\d,\s\-–oue]+)\)/gi, (_, m, y, l) => { lista(l, MM[m.toLowerCase()] + 1, y ? +y : 0); return " "; });
    // Mês citado sem dia ("jun e jul/27"): o alerta tem mais dias do que os pintados
    if (/\b(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-zç]*\b/i.test(s)) out.parte = true;
    const re = /((?:\d{1,2}(?:\s*[-–]\s*\d{1,2})?(?:\s*,\s*|\s+ou\s+|\s+e\s+))*\d{1,2}(?:\s*[-–]\s*\d{1,2})?)\/(\d{1,2})(?!\d)(?:\/(\d{4}|\d{2})(?!\d))?/g;
    let m, ant = null, fimAnt = 0;
    while ((m = re.exec(s))) {
      const ini = out.length, ult = lista(m[1], +m[2], m[3] ? +m[3] : 0);
      // "16/03 a 12/04" ou "20/02-04/03": faixa corrida
      if (ant && out.length > ini && /^\s*(?:a|at[ée]|[-–])\s*$/.test(s.slice(fimAnt, m.index))) for (let d = mais(ant, 1); +d < out[ini]; d = mais(d, 1)) out.push(+d);
      ant = ult; fimAnt = re.lastIndex;
    }
    return out;
  }
  function diasAlerta(a) {
    const base = dia0(a.d || new Date()), le = txt => {
      const t = String(txt || "").split(/\bpagante\b|seats\.aero|alternativa/i)[0], r = { ida: [], volta: [] }; r.ex = /\bex\.:|muitas datas/i.test(t);
      const re = /\b(ida e volta|idas?|voltas?)\b\s*:?\s*/gi, ps = [...t.matchAll(re)];
      ps.forEach((p, i) => { const K = /^ida e/i.test(p[1]) ? "" : /^ida/i.test(p[1]) ? "ida" : "volta"; if (!K || r[K].length) return; let seg = t.slice(p.index + p[0].length, ps[i + 1] ? ps[i + 1].index : undefined).split(/\.\s|;/)[0]; if (!/^(\d{1,2}\b(?![.\d]*\d{3})|jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)/i.test(seg)) return;
        // corta no parêntese que fecha sem ter aberto
        let n = 0; for (let k = 0; k < seg.length; k++) { if (seg[k] === "(") n++; else if (seg[k] === ")" && --n < 0) { seg = seg.slice(0, k); break; } }
        const xs = diasDoTrecho(seg, base); r[K].push(...xs); if (xs.parte) r.parte = true; });
      return r; };
    const d = le(a.det), p = le(a.per), hoje = +dia0(new Date()), S = xs => new Set(xs.filter(x => x >= hoje)), E = d.ida.length ? d.ida : p.ida, V = d.volta.length ? d.volta : p.volta;
    return { ida: S(E), volta: S(V), mais: !!d.parte || (d.ida.length || d.volta.length ? d.ex : p.ex), faixa: (!d.ida.length && E.length > 1) || (!d.volta.length && V.length > 1) };
  }
  function janelaCal(a) {
    const j = janela(a.per), d = diasAlerta(a), xs = [...d.ida, ...d.volta]; if (!xs.length) return j;
    const i = new Date(Math.min(...xs)), f = new Date(Math.max(...xs)), ini = new Date(i.getFullYear(), i.getMonth(), 1), fim = new Date(f.getFullYear(), f.getMonth() + 1, 0);
    return j ? { ini: ini < j.ini ? ini : j.ini, fim: fim > j.fim ? fim : j.fim } : { ini, fim };
  }
  // Ícone e cores de cada destino (vale a primeira linha que combinar)
  const CENA = [[/orlando|disney|universal/i, "🎢", "#8e4ec6", "#0d74ce"], [/foz|igua[çc]u|catarata/i, "💦", "#0d9488", "#0d74ce"], [/noronha|praia|ilh[ée]us|recife|porto seguro|cura[çc]ao/i, "🏝️", "#0891b2", "#12a594"], [/bento|vinho|serra/i, "🍇", "#7c3aed", "#9d174d"], [/formatura/i, "🎓", "#1d4ed8", "#334155"], [/atibaia|tau[áa]|resort/i, "🏊", "#0891b2", "#15803d"],
    [/jo[ãa]o pessoa|natal|fortaleza|macei[óo]|salvador|aracaju|s[ãa]o lu[íi]s|jericoacoara/i, "🌅", "#ea580c", "#db2777"], [/floripa|florian[óo]polis|garopaba|ubatuba/i, "🏄", "#0284c7", "#0d9488"], [/balne[áa]rio|cambori[úu]|beto carrero|penha/i, "🎡", "#db2777", "#7c3aed"], [/itanha[ée]m|peru[íi]be|santos|guaruj[áa]|litoral|b[úu]zios/i, "⛱️", "#f59e0b", "#0891b2"], [/bonito|pantanal/i, "🐠", "#0369a1", "#0d9488"],
    [/bras[íi]lia/i, "🏛️", "#1d4ed8", "#0f766e"], [/curitiba/i, "🌲", "#15803d", "#334155"], [/gramado|canela|campos do jord[ãa]o/i, "🏔️", "#475569", "#1d4ed8"], [/porto alegre|\bpoa\b/i, "🧉", "#15803d", "#b45309"], [/westphalen|chapec[óo]|passo fundo|erechim|santa maria/i, "🏡", "#b45309", "#15803d"], [/prudente|ribeir[ãa]o|bauru|londrina|maring[áa]|goi[âa]nia/i, "🌾", "#ca8a04", "#4d7c0f"], [/lagoa|caldas|termas/i, "🏞️", "#0f766e", "#1d4ed8"], [/petrolina|juazeiro/i, "🌵", "#b45309", "#ca8a04"],
    [/rio de janeiro/i, "⛰️", "#0369a1", "#15803d"], [/s[ãa]o paulo|chicago|nova york|new york/i, "🏙️", "#334155", "#0d74ce"], [/miami/i, "🌴", "#0d9488", "#db2777"], [/chile|santiago|bariloche/i, "🎿", "#0369a1", "#475569"], [/paris|fran[çc]a/i, "🗼", "#1d4ed8", "#be123c"], [/lisboa|portugal|porto\b/i, "🚋", "#ca8a04", "#b91c1c"]];
  const cena = t => CENA.find(c => c[0].test(t.nome)) || [0, "🧳", "#475569", "#0f766e"];
  // Mesma capa da aba Viagens: foto do aparelho ou ícone do destino
  const capaV = t => { const c = cena(t), f = localStorage.getItem("paineis_via_foto_" + t.title); return `<span class="capa" style="background:linear-gradient(135deg,${c[2]},${c[3]})">${f && /^data:image\//.test(f) ? `<img src="${P.esc(f)}" alt="">` : `<span aria-hidden="true">${c[1]}</span>`}</span>`; };
/* ---------- v61: cartão recolhido, padrão das telas ---------- */
const lcT = (em, tit, sub, vr) => `<span class="em" aria-hidden="true">${em}</span><span class="tx"><b>${tit}</b>${sub ? `<small>${sub}</small>` : ""}</span>${vr ? `<span class="vr">${vr}</span>` : ""}`;
const lc = (em, cor, tit, sub, corpo, at = "", vr = "") => `<details class="card recolhe lc" style="--c1:${cor}" ${at}><summary>${lcT(em, tit, sub, vr)}</summary><div class="lcx">${corpo}</div></details>`;
const corF = f => (FAMCOR[f] || [0, "#6e56cf"])[1];
/* ---------- v61: documentos, só neste aparelho e cifrados com a senha da pessoa (PBKDF2 + AES-GCM) ---------- */
const DOCG = [["pass", "🛂", "Passaporte e identidade", "RG, CNH, passaporte e certidão"], ["visto", "🗽", "Vistos e autorizações", "Visto, autorização de menor"], ["saude", "🏥", "Seguro e saúde", "Apólice, vacinas e receitas"], ["outro", "🧾", "Comprovantes e outros", "Reservas, vouchers e QR codes"]];
const docB = (modo, f) => new Promise((ok, no) => { const o = indexedDB.open("paineis_docs", 1); o.onupgradeneeded = () => { o.result.createObjectStore("cfg", { keyPath: "id" }); o.result.createObjectStore("docs", { keyPath: "id" }); }; o.onerror = () => no(o.error); o.onsuccess = () => { const b = o.result; b.onversionchange = () => b.close(); let r; const t = b.transaction(["cfg", "docs"], modo); try { r = f(t); } catch (e) { b.close(); return no(e); } t.oncomplete = () => { b.close(); ok(r && r.result); }; t.onabort = t.onerror = () => { b.close(); no(t.error); }; }; });
const docK = { k: null, em: 0 }, docSolto = () => docK.k && Date.now() - docK.em < 3e5 ? (docK.em = Date.now(), docK.k) : (docK.k = null);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") docK.em = Math.min(docK.em, Date.now() - 18e4); else if (docK.k && Date.now() - docK.em >= 3e5) docK.k = null; });
const docDeriva = async (senha, sal) => crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: sal, iterations: 600000 }, await crypto.subtle.importKey("raw", new TextEncoder().encode(senha), "PBKDF2", false, ["deriveKey"]), { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
const docCif = async (k, dado) => { const iv = crypto.getRandomValues(new Uint8Array(12)); return { iv, d: await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, dado) }; }, docDec = (k, x) => crypto.subtle.decrypt({ name: "AES-GCM", iv: x.iv }, k, x.d);
const docTodos = () => docB("readonly", t => t.objectStore("docs").getAll()), docUrl = (b, m) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(new Blob([b], { type: m })); });
// Foto grande vira JPEG de até 2.200 px; PDF entra como está
const docArq = f => new Promise((ok, no) => { if (f.type === "application/pdf") return f.size > 10485760 ? no(new Error("O PDF passa de 10 MB.")) : f.arrayBuffer().then(b => ok({ b, m: f.type }), no); if (!/^image\//.test(f.type)) return no(new Error("Use uma foto, um print ou um PDF.")); const u = new FileReader(); u.onerror = () => no(new Error("Não consegui abrir o arquivo.")); u.onload = () => { const im = new Image(); im.onerror = () => no(new Error("Não consegui abrir essa imagem.")); im.onload = () => { const e = Math.min(1, 2200 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * e); c.height = Math.round(im.height * e); const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); c.toBlob(b => b ? b.arrayBuffer().then(x => ok({ b: x, m: "image/jpeg" })) : no(new Error("Não consegui guardar essa imagem.")), "image/jpeg", 0.88); }; im.src = u.result; }; u.readAsDataURL(f); });
  // Fundo translúcido da viagem: desenho próprio do tipo de destino ou, se houver, a foto guardada no aparelho
  const DES = {"quedas":"<circle opacity=\".10\" cx=\"322\" cy=\"62\" r=\"39\"/><circle opacity=\".16\" cx=\"322\" cy=\"62\" r=\"26\"/><g fill=\"none\" stroke-width=\"7\" opacity=\".3\"><path stroke=\"#f87171\" d=\"M60 352a150 150 0 0 1 300 0\"/><path stroke=\"#fde047\" d=\"M67 352a143 143 0 0 1 286 0\"/><path stroke=\"#4ade80\" d=\"M74 352a136 136 0 0 1 272 0\"/><path stroke=\"#60a5fa\" d=\"M81 352a129 129 0 0 1 258 0\"/></g><path fill=\"#000\" opacity=\".2\" d=\"M0 176q10-8 20 -3q10-15 20 2q10-9 20 3q10-16 20 -2q10-10 20 -3q10-17 20 2q10-11 20 3q10-18 20 -2q10-12 20 -3q10-19 20 2q10-13 20 3q10-20 20 -2q10-14 20 -3q10-8 20 2q10-15 20 3q10-9 20 -2q10-16 20 -3q10-10 20 2q10-17 20 3q10-11 20 -2V400H0z\"/><path fill=\"#000\" opacity=\".13\" d=\"M0 268q50-14 110-2t130-6 160 8v132H0z\"/><g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" style=\"filter:blur(1.6px)\"><path d=\"M8 187v69\" stroke-width=\"10\" opacity=\"0.19\"/><path d=\"M21 185v78\" stroke-width=\"9\" opacity=\"0.23\"/><path d=\"M32 186v76\" stroke-width=\"3\" opacity=\"0.23\"/><path d=\"M35 183v83\" stroke-width=\"4\" opacity=\"0.15\"/><path d=\"M40 188v71\" stroke-width=\"8\" opacity=\"0.23\"/><path d=\"M49 186v83\" stroke-width=\"4\" opacity=\"0.15\"/><path d=\"M54 187v84\" stroke-width=\"3\" opacity=\"0.15\"/><path d=\"M57 185v84\" stroke-width=\"3\" opacity=\"0.12\"/><path d=\"M60 184v77\" stroke-width=\"10\" opacity=\"0.23\"/><path d=\"M102 183v165\" stroke-width=\"6\" opacity=\"0.23\"/><path d=\"M111 182v158\" stroke-width=\"5\" opacity=\"0.23\"/><path d=\"M118 185v167\" stroke-width=\"4\" opacity=\"0.23\"/><path d=\"M123 185v158\" stroke-width=\"5\" opacity=\"0.15\"/><path d=\"M130 186v164\" stroke-width=\"7\" opacity=\"0.12\"/><path d=\"M166 184v161\" stroke-width=\"6\" opacity=\"0.19\"/><path d=\"M175 180v159\" stroke-width=\"8\" opacity=\"0.23\"/><path d=\"M184 178v157\" stroke-width=\"10\" opacity=\"0.23\"/><path d=\"M197 182v157\" stroke-width=\"10\" opacity=\"0.12\"/><path d=\"M210 178v165\" stroke-width=\"10\" opacity=\"0.19\"/><path d=\"M223 183v157\" stroke-width=\"10\" opacity=\"0.19\"/><path d=\"M236 181v166\" stroke-width=\"9\" opacity=\"0.23\"/><path d=\"M247 182v164\" stroke-width=\"3\" opacity=\"0.23\"/><path d=\"M250 179v171\" stroke-width=\"4\" opacity=\"0.15\"/><path d=\"M255 184v159\" stroke-width=\"8\" opacity=\"0.23\"/><path d=\"M292 181v76\" stroke-width=\"3\" opacity=\"0.23\"/><path d=\"M295 185v81\" stroke-width=\"6\" opacity=\"0.26\"/><path d=\"M304 180v70\" stroke-width=\"9\" opacity=\"0.26\"/><path d=\"M315 184v79\" stroke-width=\"8\" opacity=\"0.23\"/><path d=\"M324 182v76\" stroke-width=\"3\" opacity=\"0.19\"/><path d=\"M327 183v71\" stroke-width=\"8\" opacity=\"0.12\"/><path d=\"M336 183v70\" stroke-width=\"9\" opacity=\"0.26\"/><path d=\"M347 180v81\" stroke-width=\"6\" opacity=\"0.12\"/><path d=\"M356 181v77\" stroke-width=\"10\" opacity=\"0.15\"/><path d=\"M369 183v75\" stroke-width=\"4\" opacity=\"0.23\"/><path d=\"M374 183v83\" stroke-width=\"4\" opacity=\"0.19\"/><path d=\"M379 180v78\" stroke-width=\"9\" opacity=\"0.12\"/><path d=\"M0 277v73\" stroke-width=\"4\" opacity=\"0.15\"/><path d=\"M5 282v61\" stroke-width=\"8\" opacity=\"0.23\"/><path d=\"M14 280v73\" stroke-width=\"4\" opacity=\"0.15\"/><path d=\"M19 281v74\" stroke-width=\"3\" opacity=\"0.15\"/><path d=\"M22 279v74\" stroke-width=\"3\" opacity=\"0.12\"/><path d=\"M25 278v67\" stroke-width=\"10\" opacity=\"0.23\"/><path d=\"M38 279v71\" stroke-width=\"6\" opacity=\"0.23\"/><path d=\"M47 278v64\" stroke-width=\"5\" opacity=\"0.23\"/><path d=\"M54 281v73\" stroke-width=\"4\" opacity=\"0.23\"/><path d=\"M59 281v64\" stroke-width=\"5\" opacity=\"0.15\"/><path d=\"M312 277v67\" stroke-width=\"10\" opacity=\"0.15\"/><path d=\"M325 279v65\" stroke-width=\"4\" opacity=\"0.23\"/><path d=\"M330 279v73\" stroke-width=\"4\" opacity=\"0.19\"/><path d=\"M335 276v68\" stroke-width=\"9\" opacity=\"0.12\"/><path d=\"M346 276v74\" stroke-width=\"3\" opacity=\"0.12\"/><path d=\"M349 282v65\" stroke-width=\"4\" opacity=\"0.15\"/><path d=\"M354 280v70\" stroke-width=\"7\" opacity=\"0.26\"/><path d=\"M361 278v60\" stroke-width=\"9\" opacity=\"0.12\"/></g><g opacity=\".3\" style=\"filter:blur(13px)\"><ellipse cx=\"60\" cy=\"350\" rx=\"90\" ry=\"22\"/><ellipse cx=\"210\" cy=\"346\" rx=\"110\" ry=\"30\"/><ellipse cx=\"350\" cy=\"352\" rx=\"90\" ry=\"22\"/><ellipse cx=\"60\" cy=\"264\" rx=\"60\" ry=\"8\"/><ellipse cx=\"330\" cy=\"266\" rx=\"70\" ry=\"8\"/></g><path opacity=\".12\" d=\"M-60 368q25-14 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0V400H-60z\"/>","parque":"<g opacity=\".2\"><circle cx=\"292\" cy=\"232\" r=\"74\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"5\"/><path d=\"M292 232L366 232\" stroke=\"currentColor\" stroke-width=\"3\"/><circle cx=\"366\" cy=\"232\" r=\"9\"/><path d=\"M292 232L344 284\" stroke=\"currentColor\" stroke-width=\"3\"/><circle cx=\"344\" cy=\"284\" r=\"9\"/><path d=\"M292 232L292 306\" stroke=\"currentColor\" stroke-width=\"3\"/><circle cx=\"292\" cy=\"306\" r=\"9\"/><path d=\"M292 232L240 284\" stroke=\"currentColor\" stroke-width=\"3\"/><circle cx=\"240\" cy=\"284\" r=\"9\"/><path d=\"M292 232L218 232\" stroke=\"currentColor\" stroke-width=\"3\"/><circle cx=\"218\" cy=\"232\" r=\"9\"/><path d=\"M292 232L240 180\" stroke=\"currentColor\" stroke-width=\"3\"/><circle cx=\"240\" cy=\"180\" r=\"9\"/><path d=\"M292 232L292 158\" stroke=\"currentColor\" stroke-width=\"3\"/><circle cx=\"292\" cy=\"158\" r=\"9\"/><path d=\"M292 232L344 180\" stroke=\"currentColor\" stroke-width=\"3\"/><circle cx=\"344\" cy=\"180\" r=\"9\"/><path d=\"M288 232l-40 140h12l34-118 34 118h12l-42-140z\"/></g><path opacity=\".2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"7\" d=\"M-10 330C40 330 50 190 96 190s44 150 92 150 40-70 80-70 60 80 150 80\"/><path opacity=\".12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" d=\"M30 296v104M62 226v174M96 190v210M130 236v164M160 316v84\"/><path opacity=\".1\" d=\"M0 372q200-24 400 0v28H0z\"/><circle opacity=\".10\" cx=\"80\" cy=\"70\" r=\"33\"/><circle opacity=\".16\" cx=\"80\" cy=\"70\" r=\"22\"/>","praia":"<circle opacity=\".10\" cx=\"290\" cy=\"210\" r=\"72\"/><circle opacity=\".16\" cx=\"290\" cy=\"210\" r=\"48\"/><path opacity=\".10\" d=\"M-60 262q25-14 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0V400H-60z\"/><path opacity=\".13\" d=\"M-80 296q25-14 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0V400H-80z\"/><path opacity=\".16\" d=\"M-68 330q25-14 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0V400H-68z\"/><path opacity=\".14\" d=\"M0 400v-52q90-26 190 52z\"/><g opacity=\".24\" transform=\"translate(58 372) scale(1.35)\"><path d=\"M-5 0Q-2-80 22-150l9 3Q10-78 10 0z\"/><path d=\"M26-150q-40-34-84 4 46-12 84-4zM26-150q-22-46-70-42 44 10 70 42zM26-150q10-48 58-46-38 10-58 46zM26-150q44-30 82 8-42-14-82-8zM26-150q34 4 48 52-18-34-48-52zM26-150q-36 4-52 48 22-32 52-48z\"/></g><g opacity=\".16\" transform=\"translate(16 380) scale(0.95)\"><path d=\"M-5 0Q-2-80 22-150l9 3Q10-78 10 0z\"/><path d=\"M26-150q-40-34-84 4 46-12 84-4zM26-150q-22-46-70-42 44 10 70 42zM26-150q10-48 58-46-38 10-58 46zM26-150q44-30 82 8-42-14-82-8zM26-150q34 4 48 52-18-34-48-52zM26-150q-36 4-52 48 22-32 52-48z\"/></g>","vinhas":"<circle opacity=\".10\" cx=\"300\" cy=\"96\" r=\"51\"/><circle opacity=\".16\" cx=\"300\" cy=\"96\" r=\"34\"/><path opacity=\".10\" d=\"M0 232q90-64 190-18t210-30v216H0z\"/><path opacity=\".12\" d=\"M0 286q130-56 240-14t160-10v138H0z\"/><g opacity=\".18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"9\" stroke-dasharray=\"15 6\" stroke-linecap=\"round\"><path d=\"M-10 312q150-38 420-12M-10 340q160-34 420-10M-10 370q170-28 420-8M-10 396q180-20 420-6\"/></g><path opacity=\".2\" d=\"M52 201l14 23.799999999999997h-6.3l11.899999999999999 22.4h-16.099999999999998v9.799999999999999h-7v-9.799999999999999h-16.099999999999998l11.899999999999999 -22.4h-6.3z\"/><path opacity=\".16\" d=\"M82 205.5l11 18.700000000000003h-4.95l9.350000000000001 17.6h-12.65v7.700000000000001h-5.5v-7.700000000000001h-12.65l9.350000000000001 -17.6h-4.95z\"/>","serra":"<circle opacity=\".10\" cx=\"96\" cy=\"84\" r=\"42\"/><circle opacity=\".16\" cx=\"96\" cy=\"84\" r=\"28\"/><path opacity=\".11\" d=\"M0 280l82-110 56 66 88-130 92 128 34-42 48 60v148H0z\"/><path opacity=\".2\" d=\"M226 106l30 42-16-6-12 14-14-14-14 8zM82 170l20 23-12-3-9 8-10-9-8 3z\"/><path opacity=\".12\" d=\"M0 320q110-46 210-12t190-16v108H0z\"/><path opacity=\".2\" d=\"M40 277.5l19 32.3h-8.549999999999999l16.15 30.4h-21.849999999999998v13.299999999999999h-9.5v-13.299999999999999h-21.849999999999998l16.15 -30.4h-8.549999999999999z\"/><path opacity=\".16\" d=\"M88 299.5l15 25.5h-6.75l12.75 24h-17.25v10.5h-7.5v-10.5h-17.25l12.75 -24h-6.75z\"/><path opacity=\".2\" d=\"M318 270.5l21 35.7h-9.450000000000001l17.85 33.6h-24.150000000000002v14.700000000000001h-10.5v-14.700000000000001h-24.150000000000002l17.85 -33.6h-9.450000000000001z\"/><path opacity=\".16\" d=\"M364 294l16 27.200000000000003h-7.2l13.600000000000001 25.6h-18.400000000000002v11.200000000000001h-8v-11.200000000000001h-18.400000000000002l13.600000000000001 -25.6h-7.2z\"/><path opacity=\".12\" d=\"M-60 364q25-14 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0V400H-60z\"/>","cidade":"<circle opacity=\".10\" cx=\"312\" cy=\"84\" r=\"45\"/><circle opacity=\".16\" cx=\"312\" cy=\"84\" r=\"30\"/><path opacity=\".11\" d=\"M0 400V226h44v-30h40v54h34v-96h40v60h44v-92h10v-30h6v30h18v124h38v-66h46v84h34v-48h46v184z\"/><path opacity=\".14\" d=\"M0 400v-98h56v-34h44v62h52v-82h48v60h40v-34h56v70h44v-44h60v100z\"/><g opacity=\".24\"><path d=\"M68 284h8v10h-8zM84 284h8v10h-8zM164 264h8v10h-8zM180 264h8v10h-8zM164 286h8v10h-8zM254 290h8v10h-8zM272 290h8v10h-8zM358 316h8v10h-8zM376 316h8v10h-8z\"/></g>","campo":"<circle opacity=\".10\" cx=\"300\" cy=\"110\" r=\"54\"/><circle opacity=\".16\" cx=\"300\" cy=\"110\" r=\"36\"/><path opacity=\".11\" d=\"M0 264q110-60 210-16t190-22v174H0z\"/><path opacity=\".13\" d=\"M0 324q140-54 250-16t150-12v104H0z\"/><path opacity=\".22\" d=\"M60 296l38-32 38 32v44H60z\"/><path opacity=\".18\" d=\"M172 275l18 30.6h-8.1l15.3 28.8h-20.7v12.6h-9v-12.6h-20.7l15.3 -28.8h-8.1z\"/><path opacity=\".18\" d=\"M336 250l20 34h-9l17 32h-23v14h-10v-14h-23l17 -32h-9z\"/><path opacity=\".14\" d=\"M366 273.5l15 25.5h-6.75l12.75 24h-17.25v10.5h-7.5v-10.5h-17.25l12.75 -24h-6.75z\"/>"};
  const TIPO = {"🎢":"parque","🎡":"parque","💦":"quedas","🏝️":"praia","🌅":"praia","🏄":"praia","⛱️":"praia","🌴":"praia","🏊":"praia","🐠":"quedas","🍇":"vinhas","🏔️":"serra","⛰️":"serra","🎿":"serra","🏞️":"serra","🌲":"serra","🏛️":"cidade","🏙️":"cidade","🗼":"cidade","🚋":"cidade","🧉":"cidade","🎓":"cidade"};
/* ---------- v60: previsão do tempo (Open-Meteo). Só a posição do aeroporto ou da cidade vai na consulta ---------- */
let tick = null;
setInterval(() => tick && tick(), 30000); document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && tick) tick(); });
const KCL = "paineis_via_clima", clLe = () => { try { return JSON.parse(localStorage.getItem(KCL) || "null") || {}; } catch (e) { return {}; } };
const clYmd = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"), clDm = d => String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0");
const clFalta = s => Math.round((new Date(s + "T12:00") - new Date(clYmd(new Date()) + "T12:00")) / 864e5);
const clCat = c => c === null || c === undefined ? null : c <= 1 ? "sol" : c === 2 ? "parc" : c === 3 ? "nub" : c <= 48 ? "nev" : c >= 95 ? "trov" : (c >= 71 && c <= 77) || c === 85 || c === 86 ? "neve" : "chuva";
const clH = (c, dia) => { const k = clCat(c); return k === "sol" ? [dia ? "☀️" : "🌙", dia ? "sol" : "céu limpo"] : ({ parc: [dia ? "⛅" : "☁️", "algumas nuvens"], nub: ["☁️", "nublado"], nev: ["🌫️", "neblina"], chuva: ["🌧️", "chuva"], neve: ["❄️", "neve"], trov: ["⛈️", "trovoada"] })[k] || ["", ""]; };
// Resumo do dia: o que predomina das 6h às 21h. O código diário da fonte é só o pior momento do dia
const clDia = r => { const cs = r.c.slice(6, 22).map(clCat).filter(Boolean), n = k => cs.filter(x => x === k).length, ch = n("chuva") + n("trov"), b = [["sol", "☀️", "Ensolarado"], ["parc", "⛅", "Sol entre nuvens"], ["nub", "☁️", "Nublado"], ["nev", "🌫️", "Neblina"]].sort((x, y) => n(y[0]) - n(x[0]))[0];
  return n("neve") ? ["❄️", "Neve"] : n("trov") && (r.p === null || r.p >= 20) ? ["⛈️", r.p === null || r.p >= 50 ? "Chuva com trovoadas" : "Chance de trovoada"] : ch >= 4 && (r.p === null || r.p >= 50) ? ["🌧️", "Chuvoso"] : (ch && (r.p === null || r.p >= 20)) || r.p >= 50 ? ["🌦️", b[2] + ", com chance de chuva"] : [b[1], b[2]]; };
// Cada ponto: k = código, n = nome, m = momento, s = dia, h = hora (locais), la e lo
const clTxt = ps => { const G = clLe(), um = p => { const r = ((G[p.k] || {}).d || {})[p.s], f = clFalta(p.s), cab = `<span><b>${P.esc(p.n)}</b></span><span>${p.m} ${p.s.slice(8)}/${p.s.slice(5, 7)}${p.h === null ? "" : " às " + p.hm}</span>`;
    if (p.la === undefined) return { h: cab + "<span>Sem previsão para este aeroporto.</span>" };
    if (!r) return { h: cab + (f > 15 ? "" : `<span>${G.erro || f < 0 ? "Sem previsão agora." : "Buscando a previsão…"}</span>`), longe: f > 15 };
    const [ic, tx] = clDia(r), md = Math.round(r.t.reduce((a, b) => a + b, 0) / r.t.length), t = p.h === null ? null : r.t[p.h], o = t === null || t === undefined ? null : clH(r.c[p.h], r.l[p.h]); if (o && r.p !== null && r.p < 50 && /chuva|trovoada/.test(o[1])) o[1] = "pode ter " + o[1];
    return { t: o ? t : md, em: G[p.k].em, f, h: cab + `<span class="cg"><i aria-hidden="true">${ic}</i><span>${md}°C<small>média do dia</small></span></span><span>${tx}</span><span>De ${Math.round(Math.min(...r.t))}° a ${Math.round(Math.max(...r.t))}°</span>${o ? `<span>Às ${p.h}h: <b>${Math.round(t)}°C</b>, ${o[1]}</span>` : ""}${r.p === null ? "" : `<span>☔ Chuva: ${r.p}%</span>`}` }; };
  const xs = ps.map(um), a = xs[0], z = xs[xs.length - 1], em = xs.map(x => x.em).filter(Boolean).sort()[0];
  if (xs.every(x => x.longe)) { const d = new Date(ps[0].s + "T12:00"); d.setDate(d.getDate() - 15); return `<b>🌤️ Clima</b><p>A previsão do dia ${ps[0].s.slice(8)}/${ps[0].s.slice(5, 7)} aparece aqui a partir de ${clDm(d)}.</p>`; }
  const dif = x => a.t === undefined || x.t === undefined ? 0 : Math.round(x.t) - Math.round(a.t), mx = xs.reduce((m, x) => Math.abs(dif(x)) > Math.abs(dif(m)) ? x : m, z), df = dif(mx);
  return `<div class="cls">${xs.map((x, i) => `<div>${x.h}${x.longe ? "<span>Previsão ainda não disponível.</span>" : ""}</div>`).join("")}</div>${Math.abs(df) >= 6 ? `<p>${df > 0 ? "👕" : "🧥"} <b>${Math.abs(df)}° mais ${df > 0 ? "quente" : "frio"} em ${P.esc(ps[xs.indexOf(mx)].n)}.</b> ${df > 0 ? "Vá com roupa fácil de tirar." : "Leve um agasalho na mão."}</p>` : ""}${em ? `<p class="cf">${Math.max(...xs.map(x => x.f || 0)) > 6 ? "Data distante: a previsão ainda pode mudar bastante. " : ""}Previsão lida ${clYmd(new Date(em)) === clYmd(new Date()) ? "hoje" : "em " + clDm(new Date(em))} às ${new Date(em).toTimeString().slice(0, 5)}${G.erro ? " (não deu para atualizar agora)" : ""}. Fonte: <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo.com</a></p>` : ""}`; };
const clBox = ps => ps.length ? `<div class="clima" aria-label="Clima" data-cl="${P.esc(JSON.stringify(ps))}">${clTxt(ps)}</div>` : "";
let clIndo = false;
async function clBusca(el) {
  const bx = [...el.querySelectorAll("[data-cl]")], G = clLe(), falta = new Map(); if (!bx.length || clIndo) return;
  bx.flatMap(b => JSON.parse(b.dataset.cl)).forEach(p => { const f = clFalta(p.s), g = G[p.k]; if (p.la !== undefined && f >= 0 && f <= 15 && !(g && Date.now() - g.em < 36e5 && g.d[p.s])) falta.set(p.k, p); });
  if (!falta.size || (G.erro && Date.now() - G.erro < 12e4)) return; clIndo = true; const ps = [...falta.values()];
  try { const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + ps.map(p => p.la) + "&longitude=" + ps.map(p => p.lo) + "&hourly=temperature_2m,weather_code,is_day&daily=precipitation_probability_max&timezone=auto&forecast_days=16", { credentials: "omit", referrerPolicy: "no-referrer" }); if (!r.ok) throw new Error("HTTP " + r.status);
    const j = [].concat(await r.json()), N = {}; Object.keys(G).forEach(k => { if (G[k] && G[k].em && Date.now() - G[k].em < 2 * 864e5) N[k] = G[k]; });
    ps.forEach((p, i) => { const h = j[i].hourly, dd = j[i].daily, d = {}; dd.time.forEach((s, n) => { const t = h.temperature_2m.slice(n * 24, n * 24 + 24); if (t.length === 24 && t.every(x => typeof x === "number")) d[s] = { t, c: h.weather_code.slice(n * 24, n * 24 + 24), l: h.is_day.slice(n * 24, n * 24 + 24), p: dd.precipitation_probability_max[n] ?? null }; }); N[p.k] = { em: Date.now(), d }; });
    localStorage.setItem(KCL, JSON.stringify(N));
  } catch (e) { try { localStorage.setItem(KCL, JSON.stringify({ ...G, erro: Date.now() })); } catch (x) {} }
  clIndo = false; bx.filter(b => b.isConnected).forEach(b => { b.innerHTML = clTxt(JSON.parse(b.dataset.cl)); });
}
  const fundoV = t => { const c = cena(t), f = localStorage.getItem("paineis_via_foto_" + t.title); return `<span class="fundo" aria-hidden="true" style="--c1:${c[2]};--c2:${c[3]}">${f && /^data:image\//.test(f) ? `<img src="${P.esc(f)}" alt="">` : `<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMax slice" fill="currentColor">${DES[TIPO[c[1]] || "campo"]}</svg>`}</span>`; };
  const COR_IDA = "#1f8a43", COR_VOLTA = "#1f6fd6";
  function calendario(box, a) {
    const j = janelaCal(a), hoje = dia0(new Date()), D = diasAlerta(a), tem = D.ida.size || D.volta.size, so = soIda(a);
    let ida = null, volta = null;
    const meses = []; for (let d = new Date(Math.max(+j.ini, +new Date(hoje.getFullYear(), hoje.getMonth(), 1))); d <= j.fim && meses.length < 8; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) meses.push(new Date(d));
    const chip = (cor, txt) => `<span class="lin"><i aria-hidden="true" style="width:18px;height:18px;border-radius:5px;flex:none;background:${cor}"></i><span>${txt}</span></span>`, meio = `linear-gradient(135deg, ${COR_IDA} 50%, ${COR_VOLTA} 50%)`;
    const ambos = [...D.ida].some(x => D.volta.has(x));
    const faltam = [!D.ida.size && "ida", !so && !D.volta.size && "volta"].filter(Boolean);
    const aviso = !tem ? `<p class="aviso" style="margin:8px 0">Este alerta só informou o período (${P.esc(a.per || "")}), sem os dias. Nenhum dia está pintado porque não dá para saber quais têm vaga: confira no site da companhia.</p>`
      : `<p class="small muted" style="margin:8px 0">Dias informados no alerta de ${P.dm(a.d)}. A vaga pode ter acabado: confira no site antes de transferir pontos.${D.faixa ? " Parte dos dias veio como faixa resumida, e algum dia no meio pode não ter vaga." : ""}${D.mais ? " O alerta cita mais datas além das pintadas: veja o texto em \"Saiba mais\"." : ""}</p>${faltam.length ? `<p class="aviso" style="margin:8px 0">O alerta não informou os dias de ${faltam.join(" nem de ")}.</p>` : ""}${/n[ãa]o confirmou|n[ãa]o validado/i.test(a.det || "") ? '<p class="aviso" style="margin:8px 0">Na checagem feita no Seats.aero, esta oferta não foi confirmada.</p>' : ""}`;
    const draw = () => {
      const gf = ida ? "https://www.google.com/travel/flights?hl=pt-BR&q=" + encodeURIComponent(`Voos de ${iata(a.orig)} para ${iata(a.dest)} em ${ymd(ida)}${volta ? " voltando em " + ymd(volta) : " só ida"}`) : "";
      box.innerHTML = `<div class="legcal">${chip(COR_IDA, "<b>Verde = ida</b>")}${so ? "" : chip(COR_VOLTA, "<b>Azul = volta</b>")}${ambos ? chip(meio, "Metade a metade = serve para ida ou volta") : ""}${tem ? chip("var(--surface-2);border:1px solid var(--border)", "Sem cor = dia não informado no alerta") : ""}</div>${aviso}
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px">${meses.map(m => {
          const first = m.getDay(), n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
          let cells = ""; for (let i = 0; i < first; i++) cells += "<span></span>";
          for (let d = 1; d <= n; d++) {
            const dt = new Date(m.getFullYear(), m.getMonth(), d), k = +dt, ok = dt >= j.ini && dt <= j.fim && dt >= hoje, eI = D.ida.has(k), eV = D.volta.has(k), sI = ida && k === +ida, sV = volta && k === +volta, mid = ida && volta && dt > ida && dt < volta;
            const bg = sI && sV ? meio : sI ? COR_IDA : sV ? COR_VOLTA : eI && eV ? meio : eI ? COR_IDA : eV ? COR_VOLTA : mid ? "color-mix(in srgb, var(--text-secondary) 30%, transparent)" : ok ? "var(--surface-2)" : "transparent", cor = sI || sV || eI || eV;
            const diz = [(eI || sI) && "ida", (eV || sV) && "volta"].filter(Boolean).join(" ou ");
            cells += `<button ${ok ? `data-d="${ymd(dt)}"` : "disabled"} aria-label="${d} de ${P.MES[m.getMonth()]}${eI || eV ? ", disponível para " + diz : ""}${sI || sV ? ", escolhido" : ""}" style="min-height:34px;padding:0;border-radius:8px;border:0;background:${bg};color:${cor ? "#fff" : "inherit"};opacity:${!ok ? .35 : tem && !cor && !mid ? .7 : 1};font-size:13px;font-weight:${cor ? 700 : 400};${sI || sV ? "outline:3px solid var(--text-primary);outline-offset:-1px;" : ""}">${d}</button>`;
          }
          return `<div><div class="small" style="font-weight:600;margin-bottom:4px">${P.MES[m.getMonth()]}/${m.getFullYear()}</div>
            <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px;text-align:center" class="small muted">${["D", "S", "T", "Q", "Q", "S", "S"].map(x => `<span>${x}</span>`).join("")}</div>
            <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px">${cells}</div></div>`;
        }).join("")}</div>
        <div style="margin-top:10px" class="small">${ida ? `Ida <b>${P.dmy(ida)}</b>${volta ? ` · volta <b>${P.dmy(volta)}</b> (${Math.round((volta - ida) / 86400000)} noites)` : so ? "" : " · toque no dia da volta"}` : `Toque no dia da ida${so ? "" : " e depois no da volta"} para ver o preço.`}
          ${ida ? ` · <a href="${gf}" target="_blank" rel="noopener">preços no Google Voos</a>` : ""}${P.safeUrl(a.link) ? ` · <a href="${P.esc(P.safeUrl(a.link))}" target="_blank" rel="noopener">oferta original</a>` : ""}${ida ? ` · <a href="#" data-limpa>limpar</a>` : ""}</div>`;
      box.querySelectorAll("[data-d]").forEach(b => b.onclick = () => {
        const d = P.date(b.dataset.d);
        if (so || !ida || volta || d < ida) { ida = d; volta = null; } else volta = d;
        draw();
      });
      const l = box.querySelector("[data-limpa]"); if (l) l.onclick = e => { e.preventDefault(); ida = volta = null; draw(); };
    };
    draw();
  }

  /* ---------- Apoios da v38 ---------- */
  const DIA = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
  const p2 = n => String(n).padStart(2, "0"), hm = d => p2(d.getHours()) + ":" + p2(d.getMinutes()), dma = d => p2(d.getDate()) + "/" + p2(d.getMonth() + 1);
  const dia0 = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()), mais = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const mediana = xs => { const s = xs.filter(x => x !== null && isFinite(x)).sort((a, b) => a - b), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };
  const media = xs => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
  const curto = v => v === null ? "" : Math.abs(v) >= 1e6 ? (v / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " mi" : Math.abs(v) >= 1e4 ? Math.round(v / 1e3) + " mil" : P.fmt(v);
  const lerLS = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") || d; } catch (e) { return d; } };
  const lerSS = (k, d) => { try { return { ...d, ...JSON.parse(sessionStorage.getItem(k) || "{}") }; } catch (e) { return d; } };
  const gravaLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  // Programa citado primeiro no texto
  const FAMS = [["Azul Fidelidade", /azul/i], ["LATAM Pass", /latam/i], ["Livelo", /livelo/i], ["Esfera", /esfera/i], ["Smiles", /smiles|\bgol\b/i], ["Avios", /avios|privilege club|iberia|british|qatar|finnair/i], ["TAP Miles&Go", /\btap\b/i], ["ALL Accor", /accor/i], ["AAdvantage", /aadvantage|american/i]];
  const famDe = t => { let m = null; FAMS.forEach(([f, re]) => { const i = String(t || "").search(re); if (i >= 0 && (!m || i < m.i)) m = { f, i }; }); return m ? m.f : "Outros"; };
  // Destinos: código do aeroporto -> região
  const REG = {
    "América do Norte": "MCO MIA FLL TPA ATL JFK EWR NYC LAX LAS SFO DFW ORD CHI BOS WAS IAD HNL YYZ YUL MEX CUN",
    "América Central e Caribe": "CUR MBJ PUJ AUA SXM BGI SJO ADZ PTY HAV",
    "América do Sul": "BOG CTG LIM CUZ SCL PMC PUQ CJC IPC AEP EZE BUE BRC MDZ USH MVD PDP ASU",
    "Europa": "LIS OPO MAD BCN IBZ BRU FRA BER MUC CDG ORY PAR FCO ROM MXP MIL VCE NAP ZRH GVA LHR LON EDI DUB AMS VIE KEF HEL ARN CPH PRG LUX ATH SPU",
    "África": "CMN RAK JNB CPT LOS CAI",
    "Ásia e Oriente Médio": "DOH DXB PEK NRT TYO ICN DEL MLE IST",
    "Oceania": "SYD AKL",
    "Brasil": "REC CNF CWB SDU FLN VIX GIG RIO FOR POA SSA MCZ UDI BSB NAT CXJ NVT BPS AJU JPA IGU CGR GYN RAO JJD PFB CLV CMG JDO XAP MGF JOI CAC FEN PNZ BYO CGB PPB SJP JDF IOS SLZ CFB BHZ MAO PVH PMW LDB IZA GRU CGH VCP SAO BEL THE IMP CPV VDC BVB MCP RBR STM MAB TBT MOC UBA IPN BAU URG PET BGX"
  };
  const REGBR = {
    "Sudeste": "GRU CGH VCP SAO GIG SDU RIO CFB CNF BHZ UDI IZA JDF VIX RAO SJP PPB MOC UBA IPN BAU",
    "Sul": "LDB CWB FLN POA NVT CXJ IGU PFB XAP MGF JOI CAC URG PET BGX",
    "Nordeste": "REC SSA FOR MCZ NAT BPS AJU JPA JJD FEN PNZ IOS SLZ JDO THE IMP CPV VDC",
    "Centro-Oeste": "BSB CGR GYN CLV CMG BYO CGB",
    "Norte": "MAO PVH PMW BEL BVB MCP RBR STM MAB TBT"
  }, regioesBR = t => { const c = codigos(t), r = Object.keys(REGBR).filter(k => c.some(x => REGBR[k].split(" ").includes(x))); return r.length ? r : ["Outros"]; };
  const REGDE = {}; Object.entries(REG).forEach(([r, s]) => s.split(" ").forEach(c => REGDE[c] = r));
  const codigos = t => [...new Set((String(t || "").replace(/\bLON\b(?=.*(Interior|Londrina))/i, "LDB").match(/\b[A-Z]{3}\b/g) || []).filter(c => REGDE[c]))];
  /* Moedas por lugar. Linha: nome | moedas prováveis | aeroportos | nomes (sem acento). Fronteiras somam a moeda do vizinho */
  const linhasL = s => s.trim().split("\n").map(l => { const [n, m, a, p] = l.trim().split("|"); return { n, m: m.split(" "), a: (a || "").split(" ").filter(Boolean), p: (p || "").split(",").filter(Boolean) }; });
  const FRONT = linhasL(`
    Foz do Iguaçu e vizinhos|BRL PYG ARS USD|IGU IGR AGT|foz,iguacu,puerto iguazu,ciudad del este
    Corumbá e Bolívia|BRL BOB|CMG|corumba
    Ponta Porã e Paraguai|BRL PYG USD||ponta pora,pedro juan caballero
    Guaíra e Paraguai|BRL PYG USD||guaira,salto del guaira
    Fronteira com o Uruguai|BRL UYU USD||chui,livramento,santana do livramento,rivera,jaguarao,quarai
    Fronteira do RS com a Argentina|BRL ARS|URG|uruguaiana,sao borja,dionisio cerqueira
    Tabatinga, Colômbia e Peru|BRL COP PEN|TBT|tabatinga
    Acre e Rondônia com a Bolívia|BRL BOB||guajara mirim,brasileia,epitaciolandia
    Oiapoque e Guiana Francesa|BRL EUR||oiapoque
    Patagônia (Argentina e Chile)|ARS CLP USD|USH FTE PUQ PNT|ushuaia,calafate,punta arenas,torres del paine,puerto natales,patagonia
    Bariloche e lagos chilenos|ARS CLP USD|BRC PMC|bariloche,puerto varas,puerto montt
    Atacama e Uyuni|CLP BOB USD|CJC|atacama,uyuni
    Titicaca (Peru e Bolívia)|PEN BOB USD||puno,titicaca
    Buenos Aires e Colônia|ARS UYU USD|EZE AEP BUE|buenos aires,colonia do sacramento
    Niágara|CAD USD|BUF|niagara
    San Diego e Tijuana|USD MXN|TIJ|san diego,tijuana
    Copenhague e Malmö|DKK SEK|CPH|copenhague,malmo
    Hong Kong e China|HKD CNY|HKG|hong kong,macau
    Singapura e Malásia|SGD MYR|SIN|singapura`);
  const LUGS = linhasL(`
    Estados Unidos|USD|MCO MIA FLL TPA ATL JFK EWR LGA NYC LAX LAS SFO DFW IAH ORD CHI BOS WAS IAD DCA HNL SEA DEN PHL MSY CLT DTW MSP SLC PHX AUS BNA RSW SJU|eua,estados unidos,orlando,disney,miami,nova york,new york,las vegas,los angeles,chicago,boston,washington,havai,california,florida,texas,san francisco,porto rico
    Canadá|CAD|YYZ YUL YVR YOW YYC YQB YHZ|canada,toronto,montreal,vancouver,quebec,banff
    México|MXN USD|MEX CUN SJD GDL TQO PVR CZM MTY|mexico,cancun,playa del carmen,tulum,los cabos,cozumel
    Costa Rica|CRC USD|SJO LIR|costa rica
    Panamá|USD|PTY|panama
    Guatemala|GTQ USD|GUA|guatemala
    República Dominicana|DOP USD|PUJ SDQ|punta cana,republica dominicana,santo domingo
    Jamaica|JMD USD|MBJ KIN|jamaica,montego bay
    Bahamas|BSD USD|NAS|bahamas,nassau
    Barbados|BBD USD|BGI|barbados
    Aruba|AWG USD|AUA|aruba
    Curaçao|XCG USD|CUR|curacao
    Saint Martin|XCG EUR USD|SXM|saint martin,st martin,sint maarten,st maarten
    Cuba|EUR USD|HAV VRA|cuba,havana,varadero
    Argentina|ARS USD|EZE AEP BUE BRC MDZ USH FTE COR SLA IGR ROS NQN|argentina,buenos aires,bariloche,mendoza,ushuaia,calafate
    Bolívia|BOB USD|LPB VVI CBB SRE|bolivia,uyuni,santa cruz de la sierra
    Chile|CLP USD|SCL CJC PMC PUQ IPC PNT|chile,santiago,atacama,valparaiso,vina del mar,ilha de pascoa,torres del paine
    Colômbia|COP USD|BOG CTG MDE ADZ CLO SMR|colombia,bogota,cartagena,medellin,san andres
    Equador|USD|UIO GYE GPS|equador,quito,guayaquil,galapagos
    Paraguai|PYG USD BRL|ASU AGT|paraguai,assuncao,ciudad del este
    Peru|PEN USD|LIM CUZ AQP|peru,lima,cusco,machu picchu
    Uruguai|UYU USD BRL|MVD PDP|uruguai,montevideu,punta del este,colonia do sacramento
    Portugal|EUR|LIS OPO FNC PDL FAO|portugal,lisboa,algarve,ilha da madeira,acores
    Espanha|EUR|MAD BCN IBZ AGP SVQ PMI VLC TFS TFN LPA BIO SCQ|espanha,madri,barcelona,ibiza,sevilha,malaga,maiorca,santiago de compostela
    França|EUR|CDG ORY PAR NCE LYS MRS TLS BOD|franca,paris,nice,marselha
    Itália|EUR|FCO ROM MXP LIN MIL VCE NAP FLR BLQ PSA CTA PMO TRN|italia,roma,milao,florenca,napoles,sicilia,toscana
    Alemanha|EUR|FRA BER MUC HAM DUS CGN STR|alemanha,frankfurt,berlim,munique
    Países Baixos|EUR|AMS|holanda,paises baixos,amsterda
    Bélgica|EUR|BRU|belgica,bruxelas,bruges
    Áustria|EUR|VIE SZG INN|austria,viena,salzburgo
    Irlanda|EUR|DUB|irlanda,dublin
    Grécia|EUR|ATH JTR JMK HER|grecia,atenas,santorini,mykonos
    Finlândia|EUR|HEL RVN|finlandia,helsinque,laponia
    Luxemburgo|EUR|LUX|luxemburgo
    Croácia|EUR|SPU ZAG DBV|croacia,dubrovnik,zagreb
    Malta|EUR|MLA|ilha de malta
    Eslovênia|EUR|LJU|eslovenia,liubliana
    Eslováquia|EUR|BTS|eslovaquia,bratislava
    Bálticos|EUR|TLL RIX VNO|estonia,letonia,lituania
    Chipre|EUR|LCA PFO|chipre
    Bulgária|EUR|SOF|bulgaria,sofia
    Reino Unido|GBP|LHR LGW STN LTN LON EDI MAN GLA|inglaterra,londres,escocia,edimburgo,reino unido,manchester
    Suíça|CHF EUR|ZRH GVA BSL|suica,zurique,genebra
    Dinamarca|DKK|CPH|dinamarca,copenhague
    Suécia|SEK|ARN GOT|suecia,estocolmo
    Noruega|NOK|OSL BGO TOS|noruega,oslo,tromso,bergen
    Islândia|ISK|KEF|islandia,reykjavik
    República Tcheca|CZK EUR|PRG|tcheca,tchequia,praga
    Polônia|PLN|WAW KRK|polonia,varsovia,cracovia
    Hungria|HUF EUR|BUD|hungria,budapeste
    Romênia|RON|OTP|romenia,bucareste
    Turquia|TRY EUR|IST SAW AYT ASR|turquia,istambul,capadocia,antalya
    Marrocos|MAD EUR|CMN RAK FEZ TNG|marrocos,casablanca,marrakech
    Egito|EGP USD|CAI HRG SSH|egito,cairo
    África do Sul|ZAR|JNB CPT|africa do sul,joanesburgo,cidade do cabo
    Nigéria|NGN|LOS ABV|nigeria
    Quênia|KES USD|NBO|quenia,nairobi
    Tanzânia|TZS USD|DAR ZNZ JRO|tanzania,zanzibar,serengeti
    Ilhas Maurício|MUR|MRU|mauricio ilhas,ilhas mauricio
    Emirados Árabes|AED|DXB AUH DWC|emirados,dubai,abu dhabi
    Catar|QAR|DOH|catar,qatar,doha
    Arábia Saudita|SAR|RUH JED|arabia saudita,riade
    Jordânia|JOD|AMM|jordania,petra jordania
    Israel|ILS|TLV|israel,jerusalem,tel aviv
    Índia|INR|DEL BOM|india,nova delhi,mumbai
    China|CNY|PEK PKX PVG CAN|china,pequim,xangai
    Hong Kong|HKD|HKG|hong kong
    Taiwan|TWD|TPE|taiwan,taipei
    Coreia do Sul|KRW|ICN GMP|coreia,seul
    Japão|JPY|NRT HND TYO KIX|japao,toquio,osaka,kyoto
    Tailândia|THB|BKK HKT CNX|tailandia,bangkok,phuket
    Singapura|SGD|SIN|singapura
    Indonésia|IDR|DPS CGK|indonesia,bali
    Malásia|MYR|KUL|malasia,kuala lumpur
    Vietnã|VND|SGN HAN DAD|vietna,hanoi
    Filipinas|PHP|MNL CEB|filipinas,manila
    Maldivas|MVR USD|MLE|maldivas
    Sri Lanka|LKR USD|CMB|sri lanka
    Austrália|AUD|SYD MEL BNE PER|australia,sydney,melbourne
    Nova Zelândia|NZD|AKL ZQN CHC|nova zelandia,auckland,queenstown
    Polinésia Francesa|XPF EUR|PPT|polinesia,bora bora,taiti`);
  const APS_L = new Set(FRONT.concat(LUGS).flatMap(x => x.a)), codsDe = xs => [...new Set(xs.flatMap(x => x.m))];
  const lugares = (txt, aps) => { const n = " " + norm(txt) + " ", ok = x => x.a.some(c => aps.includes(c)) || x.p.some(p => n.includes(" " + p + " ")), f = FRONT.filter(ok), p = LUGS.filter(ok); return { f, p, cods: codsDe(f.concat(p)) }; };
  // Texto do alerta: vale o código do aeroporto; sem código, vale o nome
  const lugarA = s => { const t = String(s || "").replace(/\bLON\b(?=.*(Interior|Londrina))/i, ""), todos = t.match(/\b[A-Z]{3}\b/g) || [], aps = todos.filter(c => APS_L.has(c)); return aps.length || todos.some(c => REGDE[c] === "Brasil") ? lugares("", aps) : lugares(t, []); };
  const destK = t => codigos(t).sort().join("/") || String(t || "").trim();
  const regiao = t => { const rs = [...new Set(codigos(t).map(c => REGDE[c]))]; return !rs.length ? "Outros" : rs.length === 1 ? rs[0] : rs.find(r => r !== "Brasil"); };
  const exec = a => /executiva|primeira/i.test(a.cab || "");
  const soIda = a => /(somente|s[óo]|apenas) ida(?! e volta)/i.test([a.cab, a.per].join(" ")) || /SOMENTE IDA/.test(a.det || "");
  const agrupa = (xs, f) => { const g = {}; xs.forEach(x => { const k = f(x); (g[k] = g[k] || []).push(x); }); return g; };
  // Barras agrupadas com o valor em cima; rola para o lado se não couber
  function barrasG(el, grupos, series, o = {}) {
    const ns = series.length, slot0 = ns * 38 + 8, ex = o.meses ? 16 : 0, H = 230 + ex, T = 26, B = 34 + ex, vals = grupos.flatMap(g => g.vals).filter(v => v !== null && isFinite(v));
    if (!vals.length) { el.innerHTML = '<p class="empty">Sem dados para mostrar.</p>'; return; }
    const W = Math.max(Math.floor(el.clientWidth || 320), grupos.length * slot0 + 8), slot = (W - 8) / grupos.length, bw = Math.min(38, (slot - 8) / ns - 3), gw = ns * (bw + 4) - 4;
    const top = Math.max(...vals, o.ref || 0) * 1.05 || 1, sy = v => T + (1 - v / top) * (H - T - B);
    let s = `<line class="gridline" x1="4" x2="${W - 4}" y1="${H - B}" y2="${H - B}"/>`;
    grupos.forEach((g, i) => { const x0 = 4 + i * slot + (slot - gw) / 2;
      if (o.meses) o.meses.forEach((m, j) => s += `<text class="axis" x="${x0 + j * (bw + 4) + bw / 2}" y="${H - B + 14}" text-anchor="middle">${P.esc(m)}</text>`);
      g.vals.forEach((v, j) => { if (v === null || !isFinite(v)) { s += `<text class="axis" x="${x0 + j * (bw + 4) + bw / 2}" y="${H - B - 5}" text-anchor="middle">s/d</text>`; return; }
        const x = x0 + j * (bw + 4), y = sy(Math.max(0, v)), h = H - B - y, r = Math.min(4, h), cor = g.color || series[j].color;
        s += `<path d="M${x} ${y + h} V${y + r} Q${x} ${y} ${x + r} ${y} H${x + bw - r} Q${x + bw} ${y} ${x + bw} ${y + r} V${y + h} Z" fill="${cor}" fill-opacity="${series[j].alpha || 1}"><title>${P.esc(g.label + " · " + series[j].name + ": " + P.fmt(v))}</title></path>
          <text class="axis" x="${x + bw / 2}" y="${y - 5}" text-anchor="middle" style="fill:var(--text-primary);font-weight:600">${P.esc(curto(v))}${g.marca && g.marca[j] ? "*" : ""}</text>`; });
      s += `<text class="axis" x="${4 + i * slot + slot / 2}" y="${H - 18}" text-anchor="middle" ${o.meses ? 'style="fill:var(--text-primary);font-weight:600"' : ""}>${P.esc(g.label)}</text>${g.sub ? `<text class="axis" x="${4 + i * slot + slot / 2}" y="${H - 5}" text-anchor="middle">${P.esc(g.sub)}</text>` : ""}`; });
    if (o.ref) s += `<line x1="4" x2="${W - 4}" y1="${sy(o.ref)}" y2="${sy(o.ref)}" stroke="var(--warning)" stroke-width="1.5" stroke-dasharray="5 4"/>`;
    el.classList.add("chart");
    el.innerHTML = `<div class="scroll"><svg viewBox="0 0 ${W} ${H}" style="width:${W}px;height:${H}px" role="img" aria-label="${P.esc(o.label || "Gráfico de barras")}">${s}</svg></div>
      <div class="legend">${series.map(x => `<span><i style="height:10px;background:${x.legenda || x.color};opacity:${x.alpha || 1}"></i>${P.esc(x.name)}</span>`).join("")}${o.ref ? `<span><i style="height:0;border-top:2px dashed var(--warning)"></i>${P.esc(o.refNome || "Mediana")}: ${P.brl(o.ref)}</span>` : ""}</div>`;
    const sc = el.querySelector(".scroll"); if (!o.inicio) sc.scrollLeft = sc.scrollWidth;
  }
  // Próxima cobrança e mensalidade de um clube, a partir do texto da aba Clubes
  function cobranca(c) {
    const t = c.mod, v = re => { const m = t.match(re); return m ? P.num(m[1]) : null; }, anual = /[àa] vista/i.test(t);
    const valor = v(/12x\s*R\$\s*([\d.,]*\d)/i) ?? v(/R\$\s*([\d.,]*\d)/i), m = (t.match(/todo dia (\d{1,2})/i) || t.match(/dia (\d{1,2})/i) || [])[1];
    if (valor === null) return null;
    if (anual) return { valor, anual, d: c.renovD, est: false };
    const base = c.desde || c.ini, dia = m ? +m : base ? base.getDate() : null; if (!dia) return { valor, d: null };
    const h = dia0(new Date()), em = k => { const u = new Date(h.getFullYear(), h.getMonth() + k + 1, 0).getDate(); return new Date(h.getFullYear(), h.getMonth() + k, Math.min(dia, u)); };
    return { valor, d: em(0) >= h ? em(0) : em(1), est: !/todo dia/i.test(t) };
  }
  // Promoções: prazo, se acabou e o que dá para levar à calculadora
  const fimPromo = p => P.date(p.val) || P.date((String(p.val || "").match(/\d{1,2}\/\d{1,2}\/\d{4}/) || [])[0]);
  const acabou = p => /expirad|encerrad/i.test(p.rec) || (fimPromo(p) && days(fimPromo(p)) < 0);
  const daSimular = p => /compra de (pontos|milhas)|transfer[êe]ncia/i.test(p.tipo) || /pontos \+ dinheiro/i.test(p.oferta + " " + p.prog);
  function simDaPromo(p) {
    const tx = String(p.prog || ""), [o, d] = tx.split("→").map(s => s.trim()), tudo = tx + " " + p.oferta, av = [];
    const limpa = s => { const f = famDe(s); return f !== "Outros" ? f : String(s || "").replace(/\s*\(.*\)/, "").trim(); };
    const DEST = { "Azul Fidelidade": "Azul Fidelidade", "LATAM Pass": "LATAM Pass", "Avios": "Iberia (Avios)", "Smiles": "Smiles" };
    const compra = /compra de/i.test(p.tipo), pd = /pontos \+ dinheiro/i.test(tudo);
    const r = { e: pd ? "pd" : compra ? "compra" : "saldo", o: limpa(o), d: "", bonus: null, preco: null, av };
    const alvo = d ? limpa(d.split("/")[0]) : DEST[limpa(o)] ? limpa(o) : "";
    r.d = DEST[alvo] || alvo;
    if (compra && !d && DEST[alvo]) { r.o = "Compra direta"; r.bonus = 0; av.push("Compra direta no programa: o preço informado já é o milheiro final, então o bônus fica em 0%."); }
    if (!r.d) av.push("A promoção não diz o destino da transferência: escolha na calculadora.");
    if (d && d.includes("/")) av.push("A promoção cita mais de um destino (" + d + "): confira o escolhido.");
    if (r.bonus === null && !/hipot[ée]tic/i.test(p.oferta)) { const m = p.oferta.match(/(\d{1,3})%\s*(?:de\s+)?(?:b[ôo]nus|milhas extras|pontos extras)/i); if (m) { r.bonus = +m[1]; if (/at[ée]\s+$/i.test(p.oferta.slice(0, m.index))) av.push("O bônus é de ATÉ " + m[1] + "%: confira o seu."); } }
    if (r.bonus === null) av.push("O % de bônus não está na promoção: preencha na calculadora.");
    if (compra) { const m = p.oferta.match(/milheiro\s+(?:a partir de|a|sai a)\s*R\$\s*([\d.,]*\d)/i); r.preco = m ? P.num(m[1]) : P.num(p.cpm); }
    if (r.e !== "saldo" && r.preco === null) av.push("O preço do milheiro no checkout não está na promoção" + (P.num(p.cpm) ? " (o milheiro final anunciado é " + P.brl(P.num(p.cpm), 2) + ")" : "") + ": preencha na calculadora.");
    return r;
  }

  function render(raw, root) {
    const M = model(raw);
    const KI = "paineis_via_ingr", ingrV = o => { const [y, m, d] = o.data.split("-").map(Number), [h, n] = (o.hora || "0:0").split(":").map(Number); return { tk: o.tk, tipo: "ingresso", res: o.cod || "", quem: o.quem || "", sent: "", de: "", para: o.id, voo: "", op: o.nome, ini: new Date(y, m - 1, d, h, n), fim: null, obs: "", loc: o.id }; };
    { const xs = lerLS(KI, []), ok = xs.filter(o => ingrV(o).ini > Date.now() - 60 * 864e5); if (ok.length !== xs.length) gravaLS(KI, ok); ok.forEach(o => M.agenda.push(ingrV(o))); }
    // Fim de verdade: sem hora marcada, vale o dia inteiro; ingresso vale até o fim do dia
    const fimR = v => { const d = v.fim || v.ini; return v.tipo === "ingresso" || !d.getHours() ? +new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) : +d; };
    /* ---------- v41: apoios, tela Hoje, cartões, lista, documentos, divisão, retrospectiva e mapa ---------- */
    const ehBR = a => REGDE[a] === "Brasil";
    // Voos por grupo de pessoas e sentido, em ordem, com as conexões
    const trajetos = t => { const V = M.agenda.filter(v => v.tk === norm(t.title) && v.tipo === "voo" && v.ini).sort((a, b) => a.ini - b.ini);
      return Object.entries(agrupa(V, v => v.quem + "§" + v.sent)).map(([k, vs]) => { const [quem, sent] = k.split("§"); return { quem, sent, vs, intl: vs.some(v => !ehBR(v.de) || !ehBR(v.para)) }; }); };
    const chegarAp = (tr, v) => new Date(v.ini - (tr.intl ? 4 : 2) * 3600000), embarque = (tr, v) => new Date(v.ini - (tr.intl ? 60 : 40) * 60000);
    const cambio = d => M.fx.filter(x => x.d <= d && d - x.d <= 7 * 86400000).pop() || null;
    const viagemN = t => t.title.replace(/\s*_\s*(?=\d)/, " "), nomesV = M.trips.map(t => ({ n: viagemN(t), aba: t.title })).concat(M.feitas.slice().sort((a, b) => b.ano * 12 + b.mes - a.ano * 12 - a.mes).map(v => ({ n: v.viagem }))).filter((v, i, a) => a.findIndex(x => x.n === v.n) === i);
    const PESS = [...new Set(M.cartoes.map(c => c.pessoa).concat("Rafa", "Tati", "Davi", "Vini"))].filter(Boolean), quemVai = t => { const s = M.agenda.filter(v => v.tk === norm(t.title)).map(v => v.quem).join(" "); return /fam[íi]lia/i.test(s) && !/rafa|tati|vini/i.test(s) ? ["Rafa", "Tati", "Davi"] : PESS.filter(p => new RegExp("(^|[^\\p{L}])" + p + "($|[^\\p{L}])", "u").test(s)); };
    const apsDe = t => [...new Set(trajetos(t).filter(x => !/volta/i.test(x.sent)).flatMap(x => x.vs.filter((v, i) => !x.vs[i + 1] || x.vs[i + 1].ini - (v.fim || v.ini) > 864e5).map(v => v.para)))], lugT = new Map();
    const lugar = t => { if (t.lug) return t.lug; if (!lugT.has(t)) lugT.set(t, lugares(t.nome, apsDe(t))); return lugT.get(t); };
    const ehIntl = t => trajetos(t).some(x => x.intl) || lugar(t).p.length > 0 || /europa|internac|exterior/i.test(t.nome);
    const inicioV = t => { const xs = M.agenda.filter(v => v.tk === norm(t.title) && v.ini).map(v => +v.ini); return xs.length ? new Date(Math.min(...xs)) : null; }, fimV = t => { const xs = M.agenda.filter(v => v.tk === norm(t.title) && (v.fim || v.ini)).map(v => +(v.fim || v.ini)); return xs.length ? new Date(Math.max(...xs)) : null; };
    const CX = P.caixa, pendV = (tipo, t) => CX.espera(tipo).filter(o => o.extra.aba === t.title || norm(o.viagem) === norm(viagemN(t)));
    gravaLS("paineis_opts", { viagens: nomesV, pess: PESS, carts: [...new Set(M.anuid.map(a => a.nome).concat(M.cartoes.map(c => c.cartao)))], aps: [...new Set(M.benef.flatMap(b => b.aps).concat(M.agenda.flatMap(v => [v.de, v.para])))].filter(a => /^[A-Z]{3}$/.test(a)).sort(), bens: [...new Set(M.benef.map(b => b.nome))], progs: [...new Set(M.saldos.map(s => famDe(s.prog)).filter(f => f !== "Outros"))].map(n => ({ n, cpm: cpmFam(n) })), fx: M.fx.slice(-200).map(x => [ymd(x.d), x.v]),
      benef: M.benef.map(b => ({ aps: b.aps, progs: b.progs, tipo: b.tipo, nome: b.nome, quando: b.quando, regra: b.regra })), cartoes: M.cartoes.map(c => ({ c: c.cartao, g: c.prog, p: c.pessoa })),
      passagens: M.trips.flatMap(t => { const ps = new Map(), n = viagemN(t), vao = quemVai(t); trajetos(t).forEach(tr => { const q = PESS.filter(p => new RegExp("(^|[^\\p{L}])" + p + "($|[^\\p{L}])", "u").test(tr.quem)), add = (ap, mom, d) => { const k = ap + tr.sent + mom, x = ps.get(k) || { n, ap, sent: tr.sent, mom, d: +d, quem: [] }; x.quem = [...new Set(x.quem.concat(q.length ? q : vao))]; ps.set(k, x); }; tr.vs.forEach((v, i) => { add(v.de, "embarque", v.ini); if (i === tr.vs.length - 1 && v.fim) add(v.para, "desembarque", v.fim); }); }); return [...ps.values()]; }) });
    // Registros antigos, que ficavam só neste aparelho, passam para a caixa de entrada (uma vez)
    { const velhos = lerLS("via_usados", []); if (velhos.length && velhos.every(u => CX.add("beneficio", { data: u.dt, viagem: u.viagem, quem: u.quem, cartao: u.cartao, desc: u.ben, valor: u.conta, usd: u.usd, cambio: u.cambio, extra: { ap: u.ap, sent: u.sent, modo: u.tipo } }))) localStorage.removeItem("via_usados"); }
    // Noites entre a chegada da ida e a saída da volta sem hospedagem na agenda
    const noitesSem = t => { const H = M.agenda.filter(v => v.tk === norm(t.title) && v.tipo === "hospedagem" && v.ini && v.fim), out = {}, cob = d => H.some(h => dia0(h.ini) <= d && d < dia0(h.fim));
      Object.entries(agrupa(trajetos(t), x => x.quem)).forEach(([q, xs]) => { const is = xs.filter(x => /ida/i.test(x.sent)), vs = xs.filter(x => /volta/i.test(x.sent)); if (!is.length || !vs.length) return; const u = is[0].vs[is[0].vs.length - 1], s = vs[0].vs[0]; if (!u.fim) return;
        for (let d = dia0(u.fim); d < dia0(s.ini); d = mais(d, 1)) if (!cob(d)) { const k = ymd(d), m = +mais(d, 1) === +dia0(s.ini) && s.ini.getHours() < 8; (out[k] = out[k] || { d, q: [], voo: null }).q.push(q); if (m) out[k].voo = s.ini; } });
      return Object.values(out).sort((a, b) => a.d - b.d); };
    const noiteTxt = n => `noite de ${dma(n.d)} para ${dma(mais(n.d, 1))}${n.voo ? `, com voo às ${hm(n.voo)} na manhã seguinte` : ""} (${n.q.join("; ")})`;
    // Validade de passaporte e visto: só a data, nunca o número
    const DOCS = ["Passaporte", "Visto dos EUA", "Outro documento"], valids = () => CX.estado("validade").map(o => ({ ...o, doc: o.extra.doc, d: P.date(o.data) })).filter(o => o.d).sort((a, b) => a.d - b.d);
    /* Documentos: escolhe o tipo, destrava com a senha e vê ou adiciona */
    const docRows = () => `<div class="lss" data-docs>${DOCG.map(g => `<button type="button" class="ls" data-doc="${g[0]}"><span aria-hidden="true">${g[1]}</span><span><b>${g[2]}</b><small>${g[3]}</small></span><span data-n="${g[0]}"></span></button>`).join("")}${fam ? "" : '<button type="button" class="ls" data-doc="val"><span aria-hidden="true">📅</span><span><b>Datas de validade</b><small>O app avisa antes de vencer</small></span></button>'}</div><p class="small muted">Os arquivos ficam só neste aparelho, protegidos pela senha que você criar. Não vão para a planilha nem para a internet.</p>`;
    const ligaDocs = el => { const bx = el.querySelector("[data-docs]"); if (!bx) return; bx.onclick = e => { const b = e.target.closest("[data-doc]"); if (b) b.dataset.doc === "val" ? abreDocs() : abreCat(b.dataset.doc); }; docTodos().then(xs => DOCG.forEach(g => { const n = xs.filter(x => x.cat === g[0]).length, s = bx.querySelector(`[data-n="${g[0]}"]`); if (s && n) s.innerHTML = `<span class="pill">${n}</span>`; })).catch(() => {}); };
    const abreDocsM = () => ligaDocs(P.janela("🛂 Documentos da viagem", docRows()));
    const abreCat = async cat => { const g = DOCG.find(x => x[0] === cat), d = P.janela(g[1] + " " + g[2], '<p class="empty">Abrindo…</p>'), bx = d.querySelector(".corpo"), volta = '<button type="button" data-vd style="margin:4px 0 10px">‹ Documentos</button>', diz = s => { const m = bx.querySelector("[data-av]"); if (m) m.innerHTML = s ? `<div class="aviso small">${P.esc(s)}</div>` : ""; };
      bx.addEventListener("click", e => { if (e.target.closest("[data-vd]")) abreDocsM(); });
      const senha = cfg => { bx.innerHTML = `${volta}<p>${cfg ? "Digite a senha dos documentos." : "Crie uma senha só para os documentos. Ela é pedida de novo depois de 5 minutos sem uso."}</p><form class="formb"><label class="tudo">Senha${cfg ? "" : " (6 caracteres ou mais)"}<input type="password" name="s" required minlength="6" autocomplete="off"></label>${cfg ? "" : '<label class="tudo">Repita a senha<input type="password" name="r" required minlength="6" autocomplete="off"></label>'}<button class="primary tudo">${cfg ? "Abrir" : "Criar senha"}</button></form><div data-av role="status"></div>${cfg ? '<button type="button" class="small" data-esq style="margin-top:12px">Esqueci a senha</button>' : '<p class="small muted">Não use a senha do banco nem a do celular. Ninguém consegue recuperar esta senha: se esquecer, será preciso apagar tudo e adicionar de novo. Guarde sempre os originais.</p>'}`;
        const q = bx.querySelector("[data-esq]"); if (q) q.onclick = async () => { if (!confirm("Sem a senha, os documentos guardados não abrem. Apagar todos deste aparelho e começar de novo?")) return; await docB("readwrite", t => { t.objectStore("docs").clear(); t.objectStore("cfg").clear(); }); docK.k = null; abreCat(cat); };
        bx.querySelector("form").onsubmit = async e => { e.preventDefault(); const f = e.target, s = f.elements.s.value, b = f.querySelector("button"); if (!cfg && s !== f.elements.r.value) return diz("As duas senhas estão diferentes."); b.disabled = true; b.textContent = "Um instante…";
          try { if (cfg) { const k = await docDeriva(s, cfg.sal); await docDec(k, cfg.t); docK.k = k; } else { const sal = crypto.getRandomValues(new Uint8Array(16)), k = await docDeriva(s, sal), t = await docCif(k, new TextEncoder().encode("ok")); await docB("readwrite", x => { x.objectStore("cfg").add({ id: "c", sal, t }); }); docK.k = k; try { navigator.storage.persist(); } catch (x) {} } docK.em = Date.now(); lista(); }
          catch (x) { b.disabled = false; b.textContent = cfg ? "Abrir" : "Criar senha"; diz(cfg ? "Senha incorreta." : "Não deu para criar a senha neste aparelho."); } }; };
      const lista = async av => { const k = docSolto(); if (!k) return abreCat(cat); const xs = []; for (const x of (await docTodos()).filter(x => x.cat === cat).sort((a, b) => b.em - a.em)) try { xs.push({ ...x, i: JSON.parse(new TextDecoder().decode(await docDec(k, x.m))) }); } catch (e) {}
        bx.innerHTML = `${volta}${xs.map((x, i) => `<div class="itv lin" style="justify-content:space-between"><span style="flex:1;min-width:0;overflow-wrap:anywhere"><b>${P.esc(x.i.nome)}</b><span class="small muted" style="display:block">${P.esc([x.i.quem, x.i.mime === "application/pdf" ? "PDF" : "Imagem", "guardado em " + P.dmy(new Date(x.em))].filter(Boolean).join(" · "))}</span></span><button type="button" class="small primary" data-ver="${i}">Abrir</button><button type="button" class="small" data-x="${i}" aria-label="Apagar ${P.esc(x.i.nome)}">✕</button></div>`).join("") || '<p class="empty">Nada guardado aqui ainda.</p>'}<div data-av role="status"></div><h3 class="catv">Adicionar</h3><form class="formb"><label>Nome<input name="nome" maxlength="60" autocomplete="off" placeholder="${P.esc(g[2])}"></label><label>De quem<input name="quem" maxlength="60" autocomplete="off"></label></form><div class="filters"><label class="qrb" style="flex:1">📷 Foto ou print<input type="file" accept="image/*" data-f hidden></label><label class="qrb" style="flex:1">📄 PDF<input type="file" accept="application/pdf" data-f hidden></label></div><p class="small muted">Cópia para consulta: no embarque vale o original. Prefira foto ou print, que abre dentro do app. "Sair" no menu e limpar os dados do navegador apagam tudo daqui.</p>`; if (av) diz(av);
        bx.querySelector("form").onsubmit = e => e.preventDefault();
        bx.querySelectorAll("[data-f]").forEach(i => i.onchange = async () => { const f = i.files[0], F = bx.querySelector("form").elements, nome = F.nome.value.trim() || g[2], quem = F.quem.value.trim(); if (!f) return; const c = docSolto(); if (!c) return abreCat(cat); diz("Guardando…"); try { const a = await docArq(f), m = await docCif(c, new TextEncoder().encode(JSON.stringify({ nome, quem, mime: a.m }))), b = await docCif(c, a.b); await docB("readwrite", t => { t.objectStore("docs").add({ id: crypto.randomUUID(), cat, em: Date.now(), m, b }); }); lista("Guardado. Abra para conferir se dá para ler."); } catch (e) { diz(/quota/i.test(e && e.name) ? "Não coube na memória do aparelho." : (e && e.message) || "Não deu para guardar."); } });
        bx.querySelectorAll("[data-x]").forEach(b => b.onclick = async () => { const x = xs[+b.dataset.x]; if (!confirm("Apagar " + x.i.nome + " deste aparelho?")) return; await docB("readwrite", t => { t.objectStore("docs").delete(x.id); }); lista(); });
        bx.querySelectorAll("[data-ver]").forEach(b => b.onclick = async () => { const x = xs[+b.dataset.ver], c = docSolto(); if (!c) return abreCat(cat); const a = await docDec(c, x.b);
          if (x.i.mime === "application/pdf") { if (!confirm("O PDF abre fora do app, e o celular pode deixar uma cópia em Downloads. Abrir?")) return; const u = URL.createObjectURL(new Blob([a], { type: x.i.mime })); const l = document.createElement("a"); l.href = u; l.target = "_blank"; l.rel = "noopener"; l.click(); setTimeout(() => URL.revokeObjectURL(u), 6e4); return; }
          bx.innerHTML = `<button type="button" data-vl style="margin:4px 0 10px">‹ Voltar</button><p><b>${P.esc(x.i.nome)}</b>${x.i.quem ? " · " + P.esc(x.i.quem) : ""}</p><div class="docv"><img alt="${P.esc(x.i.nome)}" src="${await docUrl(a, "image/jpeg")}"></div><p class="small muted">Toque na imagem para ampliar.</p>`; bx.querySelector("[data-vl]").onclick = () => lista(); bx.querySelector(".docv").onclick = e => e.currentTarget.classList.toggle("z"); }); };
      if (docSolto()) return lista(); try { senha(await docB("readonly", t => t.objectStore("cfg").get("c"))); } catch (e) { bx.innerHTML = volta + '<div class="aviso">Este navegador não deixa guardar arquivos. Fora da navegação anônima costuma funcionar.</div>'; } };
    const docsV = t => { if (!ehIntl(t)) return []; const f = fimV(t) || new Date(t.y, t.m + 1, 0), v = valids(), eua = /orlando|eua|miami|disney|nova york|chicago/i.test(t.nome), out = [], lim = new Date(f.getFullYear(), f.getMonth() + 6, f.getDate());
      quemVai(t).forEach(p => ["Passaporte", ...(eua ? ["Visto dos EUA"] : [])].forEach(doc => { const x = v.find(o => o.quem === p && o.doc === doc); if (!x) out.push({ n: "warn", s: `${p}: validade do ${doc.toLowerCase()} não cadastrada` }); else if (x.d < f) out.push({ n: "bad", s: `${p}: ${doc.toLowerCase()} vence em ${P.dmy(x.d)}, antes do fim da viagem` }); else if (doc === "Passaporte" && x.d < lim) out.push({ n: "warn", s: `${p}: passaporte vence em ${P.dmy(x.d)}, menos de 6 meses depois da volta. Confira a regra do destino` }); }));
      return out; };
    const TIT = new RegExp("\\d[\\d .\\-]{5,}\\d"), temNumero = s => TIT.test(s);
    const abreDocs = () => { const go = () => { const xs = valids(), d = P.janela("📅 Validade dos documentos", `<p class="sub">Guarde só a data de validade. Nunca o número do documento.</p>${xs.map((x, i) => `<div class="itv lin" style="justify-content:space-between"><span><b>${P.esc(x.quem)}</b> · ${P.esc(x.doc)}<span class="small muted" style="display:block">vale até ${P.dmy(x.d)}</span></span><span class="pill ${days(x.d) < 0 ? "bad" : days(x.d) < 365 ? "warn" : "good"}">${days(x.d) < 0 ? "vencido" : days(x.d) + " dias"}</span><button class="small" data-x="${i}">Apagar</button></div>`).join("") || '<p class="empty">Nenhuma validade cadastrada.</p>'}
      <form class="formb" style="margin-top:12px"><label>Quem<select name="quem" required>${PESS.map(p => `<option>${P.esc(p)}</option>`).join("")}</select></label><label>Documento<select name="doc">${DOCS.map(p => `<option>${p}</option>`).join("")}</select></label><label>Válido até<input type="date" name="data" required></label><button class="primary">Salvar</button></form><p class="small muted">Muitos países pedem passaporte válido por 6 meses depois da viagem. Confira a regra do destino.</p>`);
      d.querySelector("form").onsubmit = e => { e.preventDefault(); const o = Object.fromEntries(new FormData(e.target)); CX.add("validade", { quem: o.quem, data: o.data, desc: o.doc, extra: { k: o.quem + "|" + o.doc, doc: o.doc } }); P.redesenha(); go(); };
      d.querySelectorAll("[data-x]").forEach(b => b.onclick = () => { const x = xs[+b.dataset.x]; CX.add("validade", { quem: x.quem, data: x.data, desc: x.desc, extra: { ...x.extra, apagado: true } }); P.redesenha(); go(); }); }; go(); };

    /* Lista de bagagem e tarefas */
    const PRONTA = { Tarefas: ["Fazer check-in", "Baixar o cartão de embarque", "Conferir peso e tamanho da mala", "Avisar o banco, se usar cartão no exterior", "Combinar quem cuida da casa"], Bagagem: ["Documentos", "Carregadores e adaptador de tomada", "Remédios e receitas", "Roupas por dia de viagem", "Itens do Davi", "Nécessaire", "Fone e garrafa de água"] };
    const tarefas = t => CX.estado("tarefa").filter(o => o.extra.aba === t.title);
    const abreLista = t => { const go = () => { const xs = tarefas(t), d = P.janela("🧳 Lista · " + t.nome, `<p style="margin:8px 0">Para não esquecer nada: o que fazer antes de viajar (Tarefas) e o que levar na mala (Bagagem).</p><details class="mais" ${xs.length ? "" : "open"}><summary>Como usar</summary><div class="m">1. Toque em "Começar com uma lista pronta" ou escreva um item e toque em Adicionar.</div><div class="m">2. Marque o quadrado quando estiver pronto. O ✕ apaga o item.</div><div class="m">3. ${fam ? "A lista fica neste aparelho." : "Faltando até 30 dias para a viagem, a tela Hoje do modo Completo lembra o que falta. A lista fica neste aparelho e só aparece nos outros depois de enviada ao Google."}</div></details>${xs.length ? `<p class="sub">${xs.filter(x => x.extra.ok).length} de ${xs.length} prontos</p>` : '<p class="empty">Lista vazia.</p>'}${["Tarefas", "Bagagem"].map(g => { const gs = xs.filter(x => x.extra.g === g); return gs.length ? `<h3 class="catv">${g}</h3>${gs.map(x => `<div class="lin itv" style="padding:4px 0"><label class="ck" style="flex:1;padding:4px 0"><input type="checkbox" data-k="${P.esc(x.extra.k)}" ${x.extra.ok ? "checked" : ""}> <span ${x.extra.ok ? 'style="text-decoration:line-through;opacity:.7"' : ""}>${P.esc(x.desc)}</span></label><button class="small" data-x="${P.esc(x.extra.k)}" aria-label="Apagar ${P.esc(x.desc)}">✕</button></div>`).join("")}` : ""; }).join("")}
      <form class="formb" style="margin-top:12px"><label>Novo item<input name="desc" required maxlength="80" placeholder="Ex.: protetor solar"></label><label>Grupo<select name="g"><option>Tarefas</option><option>Bagagem</option></select></label><button class="primary tudo">Adicionar</button></form>${xs.length ? "" : `<button data-pr style="margin-top:10px">Começar com uma lista pronta</button>`}`);
      const grava = (o, x) => CX.add("tarefa", { viagem: viagemN(t), desc: o.desc, extra: { ...o.extra, ...x } }), ac = k => xs.find(x => x.extra.k === k);
      d.querySelectorAll("[data-k]").forEach(c => c.onchange = () => { const y = d.scrollTop; grava(ac(c.dataset.k), { ok: c.checked }); go(); document.getElementById("jan").scrollTop = y; });
      d.querySelectorAll("[data-x]").forEach(b => b.onclick = () => { grava(ac(b.dataset.x), { apagado: true }); go(); });
      d.querySelector("form").onsubmit = e => { e.preventDefault(); const o = Object.fromEntries(new FormData(e.target)); if (temNumero(o.desc)) { alert("Não guarde números de documentos ou cartões na lista."); return; } grava({ desc: o.desc.trim(), extra: {} }, { k: CX.novoId(), aba: t.title, g: o.g, ok: false }); go(); };
      const pr = d.querySelector("[data-pr]"); if (pr) pr.onclick = () => { Object.entries(PRONTA).forEach(([g, ys]) => ys.concat(g === "Bagagem" && ehIntl(t) ? ["Passaportes e seguro viagem"] : []).forEach(y => grava({ desc: y, extra: {} }, { k: CX.novoId(), aba: t.title, g, ok: false }))); go(); }; }; go(); };

    /* Reservas e documentos: só o link do Drive, nunca o arquivo */
    const links = t => CX.estado("link").filter(o => o.extra.aba === t.title && P.safeUrl(o.extra.url));
    const abreLinks = t => { const go = () => { const xs = links(t), rs = [...new Map(M.agenda.filter(v => v.tk === norm(t.title) && v.res).map(v => [v.tipo + v.res, v])).values()], d = P.janela("📎 Reservas · " + t.nome, `<h3 class="catv">Da agenda da viagem</h3>${rs.map(v => `<div class="itv lin small" style="justify-content:space-between"><span><b>${P.esc(v.tipo)}</b> ${P.esc([v.op, v.res].filter(Boolean).join(" · "))}</span><span class="muted">${P.esc(v.quem)}</span></div>`).join("") || '<p class="empty">Nenhuma reserva na agenda.</p>'}
      <h3 class="catv">Links do Drive</h3>${xs.map(x => `<div class="itv lin" style="justify-content:space-between"><a href="${P.esc(P.safeUrl(x.extra.url))}" target="_blank" rel="noopener noreferrer">${P.esc(x.desc)}</a><button class="small" data-x="${P.esc(x.extra.k)}">Apagar</button></div>`).join("") || '<p class="empty">Nenhum link guardado.</p>'}
      <form class="formb" style="margin-top:12px"><label class="tudo">Nome<input name="desc" required maxlength="80" placeholder="Ex.: voucher do hotel"></label><label class="tudo">Link<input name="url" required type="url" placeholder="https://drive.google.com/…"></label><button class="primary tudo">Salvar link</button></form><p class="small muted">Confira no Drive se o arquivo não está aberto para "qualquer pessoa com o link".</p>`);
      const grava = (o, x) => CX.add("link", { viagem: viagemN(t), desc: o.desc, extra: { ...o.extra, ...x } });
      d.querySelector("form").onsubmit = e => { e.preventDefault(); const o = Object.fromEntries(new FormData(e.target)); if (!/^https:\/\/(drive|docs)\.google\.com\//i.test(o.url)) { alert("Use um link do Google Drive ou Docs."); return; } grava({ desc: o.desc.trim(), extra: {} }, { k: CX.novoId(), aba: t.title, url: o.url.trim() }); go(); };
      d.querySelectorAll("[data-x]").forEach(b => b.onclick = () => { grava(xs.find(x => x.extra.k === b.dataset.x), { apagado: true }); go(); }); }; go(); };

    /* ---------- QR codes e cartões de embarque ----------
       Os da planilha (estacionamento etc.) vêm da aba QR_Reservas. Cartão de embarque entra por print e fica só neste aparelho. */
    const QK = "via_qr", imgOk = x => /^data:image\/(png|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(x || "") ? x : "";
    { const q = lerLS(QK, {}), n = Object.keys(q).length; Object.keys(q).forEach(k => { if (!(q[k].ate > Date.now())) delete q[k]; }); if (Object.keys(q).length !== n) gravaLS(QK, q); }
    const nomesDe = s => [...new Set(s.replace(/\(\s*com mais[^)]*\)/i, "").replace(/\(\s*com\s+/i, ", ").replace(/[()]/g, "").split(/\s*,\s*|\s+e\s+/).map(x => x.trim()).filter(Boolean))];
    const qrDe = (t, v, p) => { const qs = lerLS(QK, {}), s = qs[qrK(t, v, p)] || (p ? null : qs[Object.keys(qs).find(k => k.startsWith(qrK(t, v, "")))]); if (s && imgOk(s.img)) return { img: s.img, aqui: true }; const r = M.qrs.find(q => q.tk === norm(t.title) && norm(q.tipo) === v.tipo && q.res === v.res && (!q.quem || !p || norm(q.quem) === norm(p)) && (!q.sent || q.sent === v.sent) && imgOk(q.img)); return r ? { img: r.img, fonte: r.fonte, quando: r.quando } : null; };
    const qrK = (t, v, p) => [t.title, v.tipo, v.res, v.sent, v.de, v.para, p].join("|");
    // Recorta só o código quando o celular sabe ler; senão guarda o print inteiro, reduzido
    const lePrint = f => new Promise((ok, no) => { const r = new FileReader(); r.onerror = no; r.onload = () => { const im = new Image(); im.onerror = no; im.onload = async () => { let b = null; try { if ("BarcodeDetector" in window) { const fs = await BarcodeDetector.getSupportedFormats(), xs = await new BarcodeDetector({ formats: ["qr_code", "aztec", "pdf417", "data_matrix"].filter(x => fs.includes(x)) }).detect(im); if (xs.length === 1) b = xs[0].boundingBox; if (xs.length > 1) return ok({ n: xs.length }); } } catch (e) {}
      const m = b ? Math.max(b.width, b.height) * 0.12 : 0, x = b ? Math.max(0, b.x - m) : 0, y = b ? Math.max(0, b.y - m) : 0, w = b ? Math.min(im.width - x, b.width + 2 * m) : im.width, h = b ? Math.min(im.height - y, b.height + 2 * m) : im.height, e = Math.min(1, (b ? 700 : 1100) / Math.max(w, h)), c = document.createElement("canvas"); c.width = Math.round(w * e); c.height = Math.round(h * e); const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, x, y, w, h, 0, 0, c.width, c.height);
      ok({ n: b ? 1 : 0, img: b ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.85) }); }; im.src = r.result; }; r.readAsDataURL(f); });
    const abreQR = (t, i0) => {
      let mudou = false; const vs = M.agenda.filter(v => v.tk === norm(t.title) && v.ini).sort((a, b) => a.ini - b.ini), NOME = { ingresso: "🎟️ Ingressos", voo: "✈️ Voo", hospedagem: "🏨 Hospedagem", carro: "🚗 Carro", estacionamento: "🅿️ Estacionamento" }, tipos = ["voo", "estacionamento", "hospedagem", "carro", "ingresso"].filter(x => x === "ingresso" || vs.some(v => v.tipo === x));
      const ag = Date.now(), prox = vs.find(v => fimR(v) > ag) || vs[0] || { tipo: "ingresso" }, S = { tipo: (i0 || prox).tipo, sent: (i0 && i0.sent) || (vs.find(v => v.tipo === "voo" && +(v.fim || v.ini) > ag) || {}).sent || "ida", p: "", tr: "" }; let av = "", trava = null;
      const d = P.janela("🎫 QR e reservas · " + t.nome, ""), box = d.querySelector(".corpo");
      const luz = async () => { try { trava = await navigator.wakeLock.request("screen"); if (!d.open) trava.release(); } catch (e) {} }; luz(); d.addEventListener("close", () => { if (trava) trava.release().catch(() => {}); if (mudou) { mudou = false; P.redesenha(); } });
      const chip = (k, v, l, on) => `<button type="button" class="chip" data-k="${k}" data-v="${P.esc(v)}" aria-pressed="${on}">${P.esc(l)}</button>`, grupo = (n, h) => `<div class="gchip" role="group" aria-label="${n}"><b>${n}</b><div>${h}</div></div>`;
      const go = () => {
        const voo = S.tipo === "voo", ing = S.tipo === "ingresso", xs = vs.filter(v => v.tipo === S.tipo && (!voo || v.sent === S.sent)), ps = voo ? [...new Set(xs.flatMap(v => nomesDe(v.quem)))] : [];
        if (voo && !ps.includes(S.p)) S.p = ps[0] || "";
        const meus = voo ? xs.filter(v => nomesDe(v.quem).includes(S.p)) : xs, id = v => v.res + v.de + v.para + (voo ? "" : v.op + +v.ini); if (!meus.some(v => id(v) === S.tr)) S.tr = i0 && meus.includes(i0) ? id(i0) : meus.length ? id(meus[0]) : "";
        const v = meus.find(v => id(v) === S.tr), pi = ing && v ? nomesDe(v.quem) : []; if (ing && !pi.includes(S.p)) S.p = pi[0] || "";
        const qm = voo || ing ? S.p : "", q = v && qrDe(t, v, qm), sents = [...new Set(vs.filter(v => v.tipo === "voo").map(v => v.sent))];
        box.innerHTML = `${tipos.length > 1 ? grupo("O que", tipos.map(x => chip("tipo", x, NOME[x] || x, x === S.tipo)).join("")) : ""}
          ${voo ? grupo("Trecho", sents.map(s => chip("sent", s, s === "ida" ? "🛫 Ida" : s === "volta" ? "🛬 Volta" : s, s === S.sent)).join("")) + grupo("Passageiro", ps.map(p => chip("p", p, p, p === S.p)).join("")) : ""}
          ${meus.length > 1 ? grupo(voo ? "Voo" : ing ? "Ingresso" : "Reserva", meus.map(m => chip("tr", id(m), voo ? `${m.de} → ${m.para}` : m.op || m.res, id(m) === S.tr)).join("")) : ""}
          ${pi.length > 1 ? grupo("De quem", pi.map(p => chip("p", p, p, p === S.p)).join("")) : ""}
          ${!v ? `<p class="empty">${ing ? "Nenhum ingresso guardado. Adicione abaixo." : "Nada cadastrado."}</p>` : `<div class="qrcx">${q ? `<img src="${P.esc(q.img)}" alt="Código para leitura: ${P.esc(NOME[v.tipo] || v.tipo)} ${P.esc(S.p)}">` : `<p><b>QR ainda não guardado</b></p><p class="small">${voo ? "O cartão de embarque só existe depois do check-in." : "Nem toda reserva tem QR. Se a sua tiver, adicione um print."}</p>`}</div>
          <div class="rescod"><span class="small muted">Código da reserva</span><b>${P.esc(v.res || "sem código")}</b>${v.res ? '<button type="button" class="small" data-copia>Copiar</button>' : ""}</div>
          <p class="small">${P.esc([voo && `voo ${v.voo}`, v.op, !voo && v.de].filter(Boolean).join(" · "))}<br>${dma(v.ini)}${v.ini.getHours() ? " " + hm(v.ini) : ""}${v.fim ? ` a ${dma(v.fim)}${v.fim.getHours() ? " " + hm(v.fim) : ""}` : ""}</p>
          <p class="small ${av ? "down" : "muted"}" role="status">${P.esc(av || (q && q.aqui ? "Guardado só neste aparelho. É apagado sozinho 2 dias depois." : q ? `Fonte: ${q.fonte}${q.quando ? ", " + q.quando : ""}.` : ""))}</p>
          <div class="filters"><label class="qrb">📷 ${q ? "Trocar o print" : "Adicionar print"}<input type="file" accept="image/*" data-img hidden></label>${q && q.aqui ? '<button type="button" data-apaga>Apagar</button>' : ""}<a class="qrb" href="https://wallet.google.com/" target="_blank" rel="noopener noreferrer">Google Wallet ↗</a></div>
          <p class="small muted">${voo ? "Faça o check-in no app da companhia, tire um print do cartão e adicione aqui. " : ""}Quem tem o código pode usar ou ver a reserva: não compartilhe. Confira a leitura antes de sair e leve também o original.${v.loc ? ' <button type="button" class="small" data-tirai>Tirar este ingresso</button>' : ""}</p>`}
          ${ing ? `<details class="novo" ${v ? "" : "open"}><summary>＋ Novo ingresso</summary><form class="formb" data-ni><label class="tudo">Passeio ou parque<input name="nome" required maxlength="60" placeholder="Ex.: Magic Kingdom"></label><label>Dia<input name="data" type="date" required value="${ymd(inicioV(t) || new Date(t.y, t.m, 1))}"></label><label>Hora (opcional)<input name="hora" type="time"></label><label class="tudo">De quem<input name="quem" maxlength="120" value="${P.esc(quemVai(t).join(", "))}"></label><label class="tudo">Código (opcional)<input name="cod" maxlength="60" autocomplete="off"></label><button class="primary tudo">Adicionar</button></form><p class="small muted">Depois de adicionar, ponha o print do ingresso de cada pessoa. Fica só neste aparelho.</p></details>` : ""}`;
        av = "";
        const dep = v && (o => { const q = lerLS(QK, {}), k = qrK(t, v, qm); if (!qm) Object.keys(q).filter(y => y.startsWith(k)).forEach(y => delete q[y]); if (o) q[k] = { img: o, ate: fimR(v) + 2 * 864e5 }; else delete q[k]; try { localStorage.setItem(QK, JSON.stringify(q)); return true; } catch (e) { av = "Não coube na memória do aparelho."; return false; } });
        const im = box.querySelector("[data-img]"); if (im) im.onchange = async () => { if (!im.files[0]) return; try { const r = await lePrint(im.files[0]); if (r.n > 1) av = "O print tem mais de um código. Corte a imagem e tente de novo."; else if (dep(r.img) && !r.n) av = "Guardei o print inteiro: não achei o código nele. Confira se dá para ler."; } catch (e) { av = "Não consegui abrir essa imagem."; } go(); };
        const ni = box.querySelector("[data-ni]"), ti = box.querySelector("[data-tirai]"); if (ni) ni.onsubmit = e => { e.preventDefault(); const f = new FormData(ni), o = { id: "i" + Date.now().toString(36), tk: norm(t.title), nome: f.get("nome").trim(), data: f.get("data"), hora: f.get("hora") || "", quem: f.get("quem").trim(), cod: f.get("cod").trim() }; if (!o.nome || !/^\d{4}-\d\d-\d\d$/.test(o.data)) return; gravaLS(KI, lerLS(KI, []).concat(o)); const n = ingrV(o); M.agenda.push(n); vs.push(n); i0 = null; S.tr = id(n); S.p = ""; mudou = true; go(); };
        if (ti) ti.onclick = () => { if (!confirm("Tirar este ingresso do aparelho?")) return; const q = lerLS(QK, {}); Object.keys(q).filter(y => y.startsWith(qrK(t, v, ""))).forEach(y => delete q[y]); gravaLS(QK, q); gravaLS(KI, lerLS(KI, []).filter(o => o.id !== v.loc)); M.agenda.splice(M.agenda.indexOf(v), 1); vs.splice(vs.indexOf(v), 1); i0 = null; mudou = true; go(); };
        const ap = box.querySelector("[data-apaga]"); if (ap) ap.onclick = () => { if (confirm("Apagar este código do aparelho?")) { dep(null); go(); } };
        const cp = box.querySelector("[data-copia]"); if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(v.res); cp.textContent = "Copiado"; } catch (e) { cp.textContent = "Não copiou"; } };
      };
      box.addEventListener("click", ev => { const b = ev.target.closest("[data-k]"); if (!b) return; i0 = null; S[b.dataset.k] = b.dataset.v; go(); box.querySelector(`[data-k="${b.dataset.k}"][aria-pressed="true"]`)?.focus({ preventScroll: true }); });
      go();
    };
    /* Moedas: dólar e euro sempre, mais as do destino e dos vizinhos */
    const moedasLocais = t => { const n = " " + norm(t.nome) + " "; const cs = lugar(t).cods; return cs.map(c => M.moedas.find(m => m.cod === c && !m.todas)).filter(Boolean).concat(M.moedas.filter(m => !m.todas && !cs.includes(m.cod) && m.em.some(x => n.includes(" " + x + " ")))); }, moedasDe = t => { const c = lugar(t).cods, td = M.moedas.filter(m => m.todas); return moedasLocais(t).concat(td.filter(m => c.includes(m.cod)), td.filter(m => !c.includes(m.cod))); },
      cotacao = m => m.r >= 0.1 ? `1 ${m.cod} = R$ ${P.fmt(m.r, 2)}` : `R$ 1 = ${P.fmt(m.u || 1 / m.r, 2)} ${m.cod}`, linM = m => `<div class="itv lin" style="justify-content:space-between"><span>${P.esc(m.nome)}</span><b>${P.esc(cotacao(m))}</b></div>`;
    const abreMoedas = t => { const ms = t ? moedasDe(t) : M.moedas.filter(m => m.todas), lo = t ? moedasLocais(t) : [];
      const d = P.janela("💱 Moedas" + (t ? " · " + t.nome : ""), ms.length ? `<p style="margin:8px 0">${lo.length ? "Moedas que você pode usar nessa viagem e nos países vizinhos, mais dólar e euro." : "Cotações para comparar preços na viagem."}</p>
        <form class="formb"><label>Valor<input name="v" inputmode="decimal" value="100"></label><label>Em<select name="de"><option value="BRL">Real (R$)</option>${ms.map(m => `<option value="${m.cod}">${P.esc(m.nome)}</option>`).join("")}</select></label></form><div data-m aria-live="polite" style="margin-top:10px"></div>
        <p class="small muted">Cotação comercial do Google Finance, da última leitura das planilhas. Cartão e casa de câmbio cobram mais caro: confira antes de pagar.</p>${t ? cotaH(t) : ""}${M.formas.length ? '<div class="filters"><button type="button" class="primary" data-cg>🧮 Comparar preços</button></div>' : ""}` : '<p class="empty">Ainda sem cotações. Feche e toque em "Atualizar agora".</p>');
      const f = d.querySelector("form"); if (!f) return; f.onsubmit = e => e.preventDefault(); const bc = d.querySelector("button[data-cg]"); if (bc) bc.onclick = () => abreCalc(t);
      const taxa = m => m.r < 0.1 && m.u ? m.u : 1 / m.r, go = () => { const v = P.din(f.elements.v.value), de = ms.find(m => m.cod === f.elements.de.value), rs = de ? v / taxa(de) : v, ok = v > 0;
        d.querySelector("[data-m]").innerHTML = `${de ? `<div class="itv lin" style="justify-content:space-between"><span>Em reais</span><b>${ok ? "R$ " + P.fmt(rs, 2) : "—"}</b></div>` : ""}${ms.filter(m => m !== de).map(m => `<div class="itv lin" style="justify-content:space-between"><span>${P.esc(m.nome)}<span class="small muted" style="display:block">${P.esc(cotacao(m))}</span></span><b>${ok ? P.fmt(rs * taxa(m), rs * taxa(m) >= 1000 ? 0 : 2) + " " + m.cod : "—"}</b></div>`).join("")}`; };
      f.oninput = f.onchange = go; go(); };
    const temCambio = t => !!M.moedas.length && (lugar(t).cods.length > 0 || moedasLocais(t).length > 0 || ehIntl(t));
    // Destino avulso (oportunidade ou país escolhido) com a mesma forma de uma viagem
    const viagemL = (nome, lug) => ({ title: "Destino " + lug.f.concat(lug.p).map(x => x.n).join(", "), nome, lug });
    const nomesM = lug => lug.cods.map(c => c === "BRL" ? "Real" : (M.moedas.find(m => m.cod === c) || { nome: c }).nome).join(", ");
    /* Cota da alfândega (Receita Federal): vale a via de volta ao Brasil. Fronteira com pouso no Brasil = volta por terra */
    const cotaDe = t => { const l = lugar(t), aps = t.lug ? [] : apsDe(t), fora = aps.some(a => !ehBR(a)), fr = l.f.some(x => x.m[0] === "BRL"); return fora ? 1000 : fr && (aps.length || !l.p.length) ? 500 : l.p.length || l.f.length || ehIntl(t) ? 1000 : 0; };
    const LCOTA = '<a href="https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/viagens-internacionais/guia-do-viajante/entrada-no-brasil/cota-de-isencao-duty-free-e-bagagem-tributavel" target="_blank" rel="noopener noreferrer">Regra na Receita Federal ↗</a>';
    const cotaH = t => { const c = t ? cotaDe(t) : 0; if (t && !c) return ""; const regra = "O que vale é como você volta ao Brasil: por terra ou rio, US$ 500; de avião ou navio, US$ 1.000.";
      return `<div class="aviso small" data-cota="${c}" style="margin:10px 0">🛃 <b>${c ? `Cota em ${P.esc(t.nome)}: US$ ${P.fmt(c)} por pessoa, a cada 30 dias` : "Cota: US$ 500 por terra ou US$ 1.000 de avião, por pessoa, a cada 30 dias"}</b><br>${c === 500 ? "Considera pouso no Brasil e travessia da fronteira por terra. " : c ? "Considera a volta ao Brasil de avião. " : ""}${regra} A família não soma cotas no mesmo produto. Passou da cota: declare e pague 50% sobre o que exceder. Sem declarar, há multa de mais 50%. ${LCOTA}
        <details class="mais" data-dicas><summary>💡 Dicas: bebidas, celular, relógio e roupas</summary>
        <div class="m">🍷 <b>Bebidas:</b> até 12 litros por adulto, e o valor também conta na cota. O que passar de 12 litros não entra como bagagem. Menor de 18 anos não pode trazer.</div>
        <div class="m">📱 <b>Celular e relógio:</b> só ficam fora da cota se forem o único que você tem, já em uso. Saiu do Brasil com um e comprou outro? O novo conta na cota, mesmo em uso, a não ser que você comprove defeito no antigo.</div>
        <div class="m">👕 <b>Roupas, calçados e higiene:</b> em uso e em quantidade compatível com a viagem, ficam fora da cota. Livros também.</div>
        ${c === 1000 ? "" : `<div class="m">🌉 <b>Foi e voltou no mesmo dia pela fronteira, sem dormir fora do Brasil:</b> só roupa e higiene de uso no período contam como itens pessoais. Celular e relógio comprados, não.</div>`}
        <div class="m">🛍️ <b>Quantidade dos outros itens:</b> ${[c !== 1000 && "por terra, até US$ 5 são 20 unidades (10 iguais); acima disso, 10 unidades (3 iguais)", c !== 500 && "de avião, até US$ 10 são 20 unidades (10 iguais); acima disso, 20 unidades (3 iguais)"].filter(Boolean).join(". ")}.</div>
        <div class="m">🧴 <b>Free shop na chegada ao Brasil:</b> cota extra de US$ 1.000 no primeiro aeroporto, ou de US$ 500 a cada 30 dias na loja franca de fronteira. Free shop na saída ou no exterior entra na cota normal.</div>
        <div class="m">🧾 Guarde as notas. Regras lidas em 02/12/2026 na Receita Federal; a decisão final é da fiscalização. <a href="https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/viagens-internacionais/guia-do-viajante/perguntas-e-respostas" target="_blank" rel="noopener noreferrer">Perguntas e respostas ↗</a></div></details></div>`; };

    /* Divisão de gastos, em centavos para não sobrar diferença */
    const acertos = xs => { const s = {}; xs.forEach(o => { const c = Math.round(o.valor * 100), e = o.extra.entre || []; if (!e.length) return; s[o.quem] = (s[o.quem] || 0) + c; e.forEach((p, i) => s[p] = (s[p] || 0) - Math.floor(c / e.length) - (i < c % e.length ? 1 : 0)); });
      const dv = Object.entries(s).filter(x => x[1] < 0).map(x => [x[0], -x[1]]).sort((a, b) => b[1] - a[1]), cr = Object.entries(s).filter(x => x[1] > 0).map(x => [...x]).sort((a, b) => b[1] - a[1]), out = [];
      while (dv.length && cr.length) { const v = Math.min(dv[0][1], cr[0][1]); out.push({ de: dv[0][0], para: cr[0][0], v: v / 100 }); if (!(dv[0][1] -= v)) dv.shift(); if (!(cr[0][1] -= v)) cr.shift(); } return out; };
    const abreDiv = t => { const go = () => { const xs = CX.estado("divisao").filter(o => o.extra.aba === t.title), ac = acertos(xs), gente = [...new Set([...quemVai(t), ...PESS, ...xs.flatMap(x => [x.quem, ...(x.extra.entre || [])])])], vai = new Set(quemVai(t)), d = P.janela("🤝 Divisão · " + t.nome, `<p style="margin:8px 0">Quando uma pessoa paga algo que é de mais gente, o app calcula quem deve a quem.</p><details class="mais" ${xs.length ? "" : "open"}><summary>Como usar</summary><div class="m">1. Escreva o gasto, o valor e quem pagou.</div><div class="m">2. Marque todos que dividem, inclusive quem pagou, se também participou.</div><div class="m">3. Quando a pessoa pagar a parte dela, toque em "Foi pago".</div><div class="m">Não muda o custo da viagem. ${fam ? "Fica neste aparelho." : "Fica neste aparelho e só aparece nos outros depois de enviado ao Google."}</div></details>${vai.size === 1 && !xs.length ? `<div class="aviso small">Na agenda, esta viagem está só com ${P.esc([...vai][0])}. Use só se alguém dividir algum gasto.</div>` : ""}${ac.map((a, i) => `<div class="itv lin" style="justify-content:space-between"><span><b>${P.esc(a.de)}</b> deve a <b>${P.esc(a.para)}</b></span><b>${P.brl(a.v, 2)}</b><button class="small" data-ac="${i}">Foi pago</button></div>`).join("") || `<p class="empty">${xs.length ? "Tudo acertado." : "Nenhum gasto dividido."}</p>`}
      ${xs.length ? `<details class="mais"><summary>Ver lançamentos (${xs.length})</summary>${xs.map(x => `<div class="itv lin small" style="justify-content:space-between"><span>${P.esc(x.desc)}<span class="muted" style="display:block">${P.esc(x.quem)} pagou · ${P.esc((x.extra.entre || []).join(", "))}</span></span><b>${P.brl(x.valor, 2)}</b><button class="small" data-x="${P.esc(x.extra.k)}">Apagar</button></div>`).join("")}</details>` : ""}
      <details class="novo" ${xs.length ? "" : "open"}><summary>＋ Novo gasto dividido</summary><form class="formb"><label>O que foi<input name="desc" required maxlength="80" placeholder="Ex.: jantar"></label><label>Valor (R$)<input name="valor" required inputmode="decimal" placeholder="0,00"></label><label class="tudo">Quem pagou<select name="quem">${gente.map(p => `<option>${P.esc(p)}</option>`).join("")}</select></label><fieldset class="tudo"><legend class="small muted">Dividir entre</legend><div class="filters">${gente.map(p => `<label class="btnf"><input type="checkbox" name="entre" value="${P.esc(p)}" ${vai.has(p) ? "checked" : ""}> ${P.esc(p)}</label>`).join("")}</div></fieldset><details class="mais maisp tudo"><summary>＋ Outra pessoa na divisão</summary><input name="outra" maxlength="30" placeholder="Nome" aria-label="Outra pessoa na divisão"></details><p class="prev small tudo" data-prev aria-live="polite" hidden></p><button class="primary tudo">Adicionar</button></form></details>`);
      const fo = d.querySelector("form"), lerF = () => { const f = new FormData(fo); return { q: f.get("quem"), v: P.din(f.get("valor")), en: [...new Set(f.getAll("entre").concat((f.get("outra") || "").trim()).filter(Boolean))] }; };
      fo.oninput = fo.onchange = () => { const { q, v, en } = lerF(), p = d.querySelector("[data-prev]"), ot = en.filter(x => x !== q); p.hidden = !(v > 0); if (v > 0) p.textContent = !ot.length ? `Marque mais alguém além de ${q}: sem isso, ninguém deve nada.` : `${P.brl(v, 2)} ÷ ${en.length} = ${P.brl(v / en.length, 2)} por pessoa. ${ot.join(", ")} ${ot.length === 1 ? "deve" : "devem"} a ${q}.`; };
      const grava = (o, x) => CX.add("divisao", { viagem: viagemN(t), data: ymd(new Date()), desc: o.desc, quem: o.quem, valor: o.valor, extra: { ...o.extra, ...x } });
      d.querySelector("form").onsubmit = e => { e.preventDefault(); const f = new FormData(e.target), v = P.din(f.get("valor")), en = [...new Set(f.getAll("entre").concat((f.get("outra") || "").trim()).filter(Boolean))]; if (!(v > 0) || !en.some(x => x !== f.get("quem"))) { alert(v > 0 ? "Marque mais alguém além de quem pagou." : "Confira o valor."); return; } grava({ desc: f.get("desc").trim(), quem: f.get("quem"), valor: v, extra: {} }, { k: CX.novoId(), aba: t.title, entre: en }); go(); };
      d.querySelectorAll("[data-x]").forEach(b => b.onclick = () => { grava(xs.find(x => x.extra.k === b.dataset.x), { apagado: true }); go(); });
      d.querySelectorAll("[data-ac]").forEach(b => b.onclick = () => { const a = ac[+b.dataset.ac]; if (!confirm(`Confirmar que ${a.de} já pagou ${P.brl(a.v, 2)} a ${a.para}?`)) return; grava({ desc: "Acerto", quem: a.de, valor: a.v, extra: {} }, { k: CX.novoId(), aba: t.title, entre: [a.para], acerto: true }); go(); }); }; go(); };

    /* Hora de sair de casa: tempo até cada aeroporto, guardado neste aparelho */
    const SP = ["GRU", "CGH", "VCP"], // Origem, endereços e tempos do trajeto: só neste aparelho
    ORIG = { casa: ["🏠", "Casa", "de casa", "em casa"], trabalho: ["🏢", "Trabalho", "do trabalho", "no trabalho"], outro: ["📍", "Outro lugar", "do outro lugar", "no outro lugar"] }, traj = () => ({ orig: {}, end: {}, t: {}, x: {}, l: {}, ...lerLS("paineis_via_traj", {}) });
    /* Porta a porta: cada ida ao aeroporto e cada saída dele, nos voos de ida e de volta e nas paradas de mais de 8 horas */
    const DEST = { hosp: ["🏨", "Hospedagem", "da hospedagem", "na hospedagem"], outro: ["📍", "Outro lugar", "do outro lugar", "no outro lugar"] }, PARA = { hosp: ["🛏️", "Parada", "da parada", "na parada"], outro: ["📍", "Outro lugar", "do outro lugar", "no outro lugar"] };
    const LL = { CGH: [-23.6273, -46.6566, "Aeroporto de Congonhas, São Paulo"], GRU: [-23.4356, -46.4731, "Aeroporto Internacional de Guarulhos"], VCP: [-23.0074, -47.1345, "Aeroporto de Viracopos, Campinas"] }, nomeAp = a => LL[a] ? LL[a][2] : ehBR(a) ? "Aeroporto " + a + ", " + apn(a) + ", Brasil" : a + " Airport" + (apn(a) === a ? "" : ", " + apn(a));
    const dur = m => [m >= 60 && Math.floor(m / 60) + " h", m % 60 && m % 60 + " min"].filter(Boolean).join(" ") || "0 min";
    const pernas = t => { const tk = norm(t.title), T = traj(), ag = M.agenda.filter(v => v.tk === tk && v.ini), out = new Map(), msm = (a, b) => a && b && ymd(a) === ymd(b);
      const add = (dir, tr, v, casa, meio) => { const ir = dir === "ir", ap = ir ? v.de : v.para, dt = ir ? v.ini : v.fim, gk = [dir, ap, +dt, casa].join("|"); if (out.has(gk)) { const g = out.get(gk); g.quem.push(tr.quem); g.vs.push(v); return; }
        const id = [tk, ap, dir, casa ? "casa" : "dest"].join("|"), velho = casa && ir, ok = velho ? tk + "|" + ap : id, OP = casa ? ORIG : meio ? PARA : DEST, o = OP[T.orig[ok]] ? T.orig[ok] : Object.keys(OP)[0];
        const ek = casa ? SP.includes(ap) ? o : o + "@" + ap : [o, tk, meio || o === "outro" ? ap : ""].join("|"), h = !casa && !meio && o === "hosp" && ag.find(x => x.tipo === "hospedagem" && dia0(x.ini) <= dia0(dt) && dia0(x.fim || x.ini) >= dia0(dt)), sug = h && h.op ? h.op + ", " + t.nome.replace(/\s*\(.*\)/, "") : "";
        const tc = velho ? [tk, ap, o].join("|") : id + "|" + o, rev = casa ? ir ? [tk, ap, "vir", "casa", o].join("|") : [tk, ap, o].join("|") : [tk, ap, ir ? "vir" : "ir", "dest", o].join("|"), meu = T.t[tc], outra = casa && o === "casa" ? Object.keys(T.t).filter(k => k.endsWith("|" + ap + "|casa")).map(k => T.t[k]).pop() : null, ux = meu || T.t[rev] || outra, m = ux ? ux.m : casa && o === "casa" ? lerLS("via_casa", {})[ap] || 0 : 0;
        const carro = !casa && ag.find(x => x.tipo === "carro" && x.de === ap && msm(ir ? x.fim : x.ini, dt)), est = casa && ag.find(x => x.tipo === "estacionamento" && x.de === ap && msm(ir ? x.ini : x.fim, dt)), x = T.x[id] ?? (carro ? 30 : 0), l = T.l[id] ?? (ehBR(v.de) !== ehBR(v.para) ? 90 : 30);
        const g = { dir, ir, ap, casa, meio, tr, v, vs: [v], quem: [tr.quem], sent: tr.sent, id, ok, OP, o, ek, end: String(T.end[ek] ?? sug), sug: !T.end[ek] && sug, tc, m, emp: !meu && m > 0, em: meu && meu.em, carro, est, x, l, dt };
        if (ir) { g.ch = new Date(chegarAp(tr, v) - x * 6e4); g.sai = m ? new Date(g.ch - m * 6e4) : null; } else { g.livre = new Date(+dt + (l + x) * 6e4); g.cheg = m ? new Date(+g.livre + m * 6e4) : null; } g.rk = [id, o, g.end, +dt].join("|"); out.set(gk, g); };
      trajetos(t).forEach(tr => { const sg = [[]]; tr.vs.forEach((v, i) => { const a = tr.vs[i - 1]; if (a && a.fim && v.ini - a.fim > 288e5) sg.push([]); sg[sg.length - 1].push(v); });
        sg.forEach((vs, n) => { const u = vs[vs.length - 1], fim = n === sg.length - 1; add("ir", tr, vs[0], /ida/i.test(tr.sent) && !n, n > 0); if (u.fim) add("vir", tr, u, /volta/i.test(tr.sent) && fim, !fim); }); });
      return [...out.values()].sort((a, b) => a.dt - b.dt); };
    const pernaV = (t, v, dir) => pernas(t).find(g => g.dir === dir && g.vs.includes(v)), hd = (d, ref) => hm(d) + (ymd(d) !== ymd(ref) ? " de " + dma(d) : "");
    // Frase curta para a tela Hoje
    const chegaH = (t, tr, bt = true) => { const g = pernaV(t, tr.vs[tr.vs.length - 1], "vir"); return g ? `<p class="small">Pouso em ${P.esc(apn(g.ap))} às <b>${hd(g.dt, tr.vs[0].ini)}</b> · livre ≈ <b>${hd(g.livre, g.dt)}</b>${g.cheg ? ` · ${g.OP[g.o][3]} ≈ <b>${hd(g.cheg, g.dt)}</b>` : ""}</p>${g.cheg || !bt ? "" : `<div class="filters">${bS("cal", M.trips.indexOf(t), g.casa ? "⏱️ Tempo até em casa" : "⏱️ Tempo até o hotel")}</div>`}` : ""; };
    /* Viagem de carro (sem voo na agenda, no Brasil): de casa ao destino e a volta. Horários e tempos ficam só neste aparelho */
    const estrada = t => { if (trajetos(t).length || ehIntl(t)) return null; const ag = M.agenda.filter(v => v.tk === norm(t.title) && v.ini), hs = ag.filter(v => v.tipo === "hospedagem"), xs = hs.length ? hs : ag; if (!xs.length) return null;
      const tk = norm(t.title), T = traj(), c = (T.c || {})[tk] || {}, i0 = new Date(Math.min(...xs.map(v => +v.ini))), f0 = new Date(Math.max(...xs.map(v => +(v.fim || v.ini)))), pad = (d, h) => d.getHours() || d.getMinutes() ? hm(d) : h, em = (d, h) => { const [a, b] = h.split(":"); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), +a, +b); };
      const ek = "hosp|" + tk + "|", op = hs.length && hs[0].op, sug = [op, t.nome.replace(/\s*\(.*\)/, "")].filter(Boolean).join(", "), hi = c.hi || pad(i0, "15:00"), hv = c.hv || pad(f0, "12:00"), mi = c.mi || 0, mv = c.mv || mi, pi = c.pi || 0, pv = c.pv || 0;
      const ida = { k: "eida", ida: true, h: hi, meu: !!c.hi, m: mi, p: pi, che: em(i0, hi) }, volta = { k: "evolta", h: hv, meu: !!c.hv, m: mv, p: pv, cop: !c.mv && mv > 0, sai: em(f0, hv) };
      ida.sai = mi ? new Date(ida.che - (mi + pi) * 6e4) : null; volta.che = mv ? new Date(+volta.sai + (mv + pv) * 6e4) : null;
      return { tk, ek, casa: T.end.casa || "", dest: T.end[ek] || sug, sug: !T.end[ek], ida, volta }; };
    // Frase curta para a tela Hoje
    const estradaH = (t, bt = true) => { const e = estrada(t); if (!e) return ""; const x = +e.ida.che > Date.now() ? e.ida : e.volta;
      return x.sai && x.che ? (x.ida ? `<p>🚗 Sair de casa às <b>${hm(x.sai)}</b> de ${dma(x.sai)}</p><p class="small">Chegar ao destino ≈ <b>${hd(x.che, x.sai)}</b></p>` : `<p>🚗 Voltar às <b>${hm(x.sai)}</b> de ${dma(x.sai)}</p><p class="small">Chegar em casa ≈ <b>${hd(x.che, x.sai)}</b></p>`) : bt ? `<div class="filters">${bS("cal", M.trips.indexOf(t), "⏱️ Tempo de carro")}</div>` : ""; };
    const calcE = async (e, x) => { const ins = d => +P.paraUTC(d, "America/Sao_Paulo"), dep = d => ins(d) > Date.now() + 12e4 ? new Date(ins(d)) : null, C = { address: e.casa }, D = { address: e.dest }, em = new Date();
      if (x.ida) { if (ins(x.che) < Date.now()) throw new Error("O horário de chegar já passou."); const s = m => dep(new Date(x.che - (m + x.p) * 6e4)), a = await pedeRota(C, D, s(x.m || 90)), b = s(a.m) ? await pedeRota(C, D, s(a.m)) : a; return { ...b, agora: !s(b.m), em }; }
      if (ins(x.sai) < Date.now() - 108e5) throw new Error("Esse horário já passou."); const d = dep(x.sai); return { ...await pedeRota(D, C, d), agora: !d, em }; };
    /* Tempo até o aeroporto pelo Google Routes. Chave do próprio usuário, só neste aparelho; o resultado não é gravado (regra do Google) */
    const KR = "paineis_via_rota", chaveR = () => lerLS(KR, {}).k || "", rotas = {};
    const abreChave = depois => { const d = P.janela("🗺️ Ligar o cálculo do trajeto", `<p style="margin:8px 0">O app usa a sua chave do Google Maps para calcular o tempo com trânsito. A chave fica só neste aparelho e sai no "Sair".</p>
        <div class="aviso small">Nunca mande a chave por mensagem. Antes de colar, limite a chave no Google: só o site <b>${P.esc(location.origin)}</b>, só a <b>Routes API</b> e poucas chamadas por dia.</div>
        <details class="mais" ${chaveR() ? "" : "open"}><summary>Passo a passo no Google</summary><div class="m">1. Em <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer">console.cloud.google.com</a>, crie um projeto só para isso. O Google exige ativar o faturamento.</div><div class="m">2. Ative a "Routes API".</div><div class="m">3. Crie uma chave de API. Em restrições de aplicativo, escolha "Sites" e ponha ${P.esc(location.origin)}/*</div><div class="m">4. Em restrições de API, marque só "Routes API".</div><div class="m">5. Em cotas, baixe o limite para 30 pedidos por dia. Alerta de orçamento só avisa, não bloqueia.</div><div class="m">Grátis até 5.000 cálculos com trânsito por mês, depois US$ 10 por mil (tabela do Google vista em 02/12/2026). Cada toque usa até 2.</div></details>
        <form class="formb" style="margin-top:10px"><label class="tudo">Chave<input name="k" type="password" autocomplete="off" spellcheck="false" maxlength="80" placeholder="${chaveR() ? "Já há uma chave guardada" : "Cole aqui"}"></label><button class="primary tudo">Guardar neste aparelho</button>${chaveR() ? '<button type="button" class="tudo" data-tira>Apagar a chave</button>' : ""}</form>`);
      const f = d.querySelector("form"); f.onsubmit = e => { e.preventDefault(); const k = f.elements.k.value.trim(); if (!/^[\w-]{30,80}$/.test(k)) { alert("Isso não parece uma chave do Google. Confira e cole de novo."); return; } gravaLS(KR, { k }); d.close(); depois(); };
      const t = d.querySelector("[data-tira]"); if (t) t.onclick = () => { localStorage.removeItem(KR); d.close(); depois(); }; };
    const pedeRota = async (de, para, sai) => { const c = new AbortController(), tm = setTimeout(() => c.abort(), 15000); let r, j;
      try { r = await fetch("https://routes.googleapis.com/directions/v2:computeRoutes", { method: "POST", signal: c.signal, credentials: "omit", referrerPolicy: "strict-origin", headers: { "Content-Type": "application/json", "X-Goog-Api-Key": chaveR(), "X-Goog-FieldMask": "routes.duration,routes.distanceMeters" },
        body: JSON.stringify({ origin: de, destination: para, travelMode: "DRIVE", routingPreference: "TRAFFIC_AWARE", languageCode: "pt-BR", ...(sai ? { departureTime: sai.toISOString() } : {}) }) }); j = await r.json().catch(() => ({})); }
      catch (e) { throw new Error("Sem resposta do Google. Confira a internet."); } finally { clearTimeout(tm); }
      if (!r.ok) throw new Error(r.status === 429 ? "O limite diário da sua chave acabou. Tente amanhã ou use o Maps." : r.status === 403 || /api key/i.test((j.error || {}).message || "") ? "O Google recusou a chave. Confira se a Routes API e o faturamento estão ativos e se o site está liberado." : r.status === 400 || r.status === 404 ? "O Google não entendeu o endereço. Escreva rua, número e cidade." : "O Google respondeu com erro " + r.status + ".");
      const x = (j.routes || [])[0], s = x && parseFloat(x.duration); if (!(s > 0)) throw new Error("O Google não achou rota. Confira o endereço."); return { m: Math.ceil(s / 60), km: (x.distanceMeters || 0) / 1000 }; };
    // Ida ao aeroporto: duas contas, a segunda com o trânsito da hora certa de sair. Saída do aeroporto: uma conta, na hora em que a pessoa fica livre
    const calcPerna = async g => { const tz = P.fuso(g.ap, ehBR(g.ap)), ins = d => tz ? +P.paraUTC(d, tz) : NaN, dep = d => ins(d) > Date.now() + 12e4 ? new Date(ins(d)) : null, E = { address: g.end }, L = LL[g.ap], C = L ? { location: { latLng: { latitude: L[0], longitude: L[1] } } } : { address: nomeAp(g.ap) }, em = new Date();
      if (g.ir) { if (ins(g.ch) < Date.now()) throw new Error("O horário de chegar ao aeroporto já passou."); const s = m => dep(new Date(g.ch - m * 6e4)), a = await pedeRota(E, C, s(g.m || 60)), b = s(a.m) ? await pedeRota(E, C, s(a.m)) : a; return { ...b, ja: !!tz && !s(b.m), agora: !tz, em }; }
      if (ins(g.livre) < Date.now() - 108e5) throw new Error("Esse horário já passou."); const d = dep(g.livre); return { ...await pedeRota(C, E, d), agora: !d, em }; };
    const CIA = { azul: "AZU", latam: "TAM", gol: "GLO", united: "UAL", american: "AAL", delta: "DAL" };
    const sitVoo = v => { const c = CIA[norm(v.op).split(" ")[0]], n = String(v.voo).replace(/\D/g, ""); return n ? (c ? `https://www.flightaware.com/live/flight/${c}${n}` : "https://www.google.com/search?q=" + encodeURIComponent("voo " + v.op + " " + n)) : ""; };
    const agendaV = t => { const ev = []; trajetos(t).forEach(tr => tr.vs.forEach((v, i) => { const tz = P.fuso(v.de, ehBR(v.de)), tzf = P.fuso(v.para, ehBR(v.para)), id = norm(t.title + " " + tr.quem + " " + tr.sent + " " + i).replace(/ /g, "-"), nm = `${v.de} → ${v.para}`;
        ev.push({ uid: id + "-voo", ini: v.ini, fim: v.fim, tz, tzf, al: 180, t: `✈️ ${nm} · ${v.op} ${v.voo}`, s: `${tr.quem}\nReserva ${v.res}\nHorário local de ${v.de}. Confirme no app da companhia.` });
        if (!i) { ev.push({ uid: id + "-checkin", ini: new Date(v.ini - 864e5), tz, al: 0, t: `✅ Check-in ${nm}`, s: `${tr.quem} · reserva ${v.res}\nLembrete 24 horas antes. Algumas companhias abrem antes: confira.` });
          } }));
      pernas(t).forEach(g => { const tz = P.fuso(g.ap, ehBR(g.ap)), u = norm(t.title + " " + g.tr.quem + " " + g.sent + " 0").replace(/ /g, "-") + "-casa", k = norm(g.id + " " + ymd(g.dt) + hm(g.dt)).replace(/ /g, "-"); if (g.sai) ev.push({ uid: g.casa ? u : k, ini: g.sai, fim: g.ch, tz, tzf: tz, al: 30, t: `🚗 Sair ${g.OP[g.o][2]} para ${g.ap}`, s: `Estar no aeroporto às ${hm(g.ch)}. O tempo de trajeto foi informado por você e não considera o trânsito do dia.` }); if (g.cheg) ev.push({ uid: k, ini: g.livre, fim: g.cheg, tz, tzf: tz, al: 0, t: `🚕 De ${g.ap}: chegar ${g.OP[g.o][3]} por volta das ${hm(g.cheg)}`, s: `Pouso às ${hm(g.dt)}. Estimativa, sem o trânsito do dia.` }); });
      const es = estrada(t), tzE = "America/Sao_Paulo"; if (es) [es.ida, es.volta].forEach(x => { if (x.sai && x.che) ev.push({ uid: es.tk.replace(/ /g, "-") + "-" + x.k, ini: x.sai, fim: x.che, tz: tzE, tzf: tzE, al: 30, t: x.ida ? `🚗 Sair de casa para ${t.nome}` : `🚗 Voltar de ${t.nome}`, s: `Chegar por volta das ${hm(x.che)}. O tempo de trajeto foi informado por você e não considera o trânsito do dia.` }); });
      M.agenda.filter(v => v.tk === norm(t.title) && v.tipo !== "voo" && v.ini).forEach((v, i) => ev.push({ uid: norm(t.title + " " + v.tipo + i).replace(/ /g, "-"), ini: dia0(v.ini), al: 0, t: `${v.tipo === "hospedagem" ? "🏨" : v.tipo === "carro" ? "🚗" : v.tipo === "ingresso" ? "🎟️" : "🅿️"} ${v.tipo === "ingresso" ? v.op : v.tipo}: ${t.nome}`, s: `Reserva ${v.res}\nAté ${v.fim ? dma(v.fim) : "?"}${v.obs ? "\n" + v.obs : ""}` }));
      return ev; };
    const prazos = () => [...M.saldos.filter(x => x.venc && days(x.venc) >= 0 && days(x.venc) <= 365).map(x => ({ d: x.venc, ic: "⏳", tab: "pts", t: `${x.aVencer ? P.fmt(x.aVencer) + " pontos vencem" : "Pontos vencem"}: ${x.prog}`, s: x.tit })),
      ...M.clubes.filter(c => c.renovD && days(c.renovD) >= 0 && days(c.renovD) <= 365).map(c => ({ d: c.renovD, ic: "🔁", tab: "clubes", t: `${c.prog}: clube renova`, s: c.tit + ". Decidir antes se mantém" })),
      ...valids().filter(x => days(x.d) >= 0).map(x => ({ d: x.d, ic: "🛂", tab: "hoje", t: `${x.doc} de ${x.quem} vence`, s: "" }))].sort((a, b) => a.d - b.d);

    function hoje(el) {
      const pz = prazos(), xs = pz.filter(x => days(x.d) <= 90).map(x => ({ ...x, d: ymd(x.d) })), vs = M.trips.map(t => ({ t, i: inicioV(t) })).filter(x => x.i && days(x.i) >= 0).sort((a, b) => a.i - b.i), px = M.trips.map((t, i) => ({ t, i, ini: inicioV(t), fim: fimV(t) })).filter(x => x.ini && days(dia0(x.fim || x.ini)) >= 0).sort((a, b) => a.ini - b.ini)[0], esp = CX.espera().filter(o => CX.TIPOS.some(y => y[0] === o.tipo));
      vs.slice(0, 1).forEach(({ t, i }) => xs.push({ v: t.title, ic: cena(t)[1], tab: "prox", d: ymd(i), t: "Próxima viagem: " + t.nome, s: (tr => tr ? `${hm(tr.vs[0].ini)} em ${tr.vs[0].de}, estar no aeroporto às ${hm(chegarAp(tr, tr.vs[0]))}` : "")(trajetos(t).find(x => /ida/i.test(x.sent))) }));
      M.trips.forEach(t => { noitesSem(t).forEach(n => xs.push({ v: t.title, ic: "🛏️", tab: "prox", nivel: "warn", t: `${t.nome}: noite sem hotel`, s: noiteTxt(n) })); const ds = docsV(t); if (ds.length) xs.push({ v: t.title, ic: "🛂", tab: "prox", nivel: ds.some(x => x.n === "bad") ? "bad" : "warn", t: `${t.nome}: passaporte e visto`, s: ds.length > 2 ? ds.length + " pontos a conferir" : ds.map(x => x.s).join(". ") }); });
      vs.filter(x => days(x.i) <= 30).forEach(x => { const tf = tarefas(x.t).filter(y => !y.extra.ok); if (tf.length) xs.push({ v: x.t.title, ic: "🧳", tab: "prox", nivel: "warn", t: `${tf.length} ${tf.length === 1 ? "item" : "itens"} por fazer na lista`, s: x.t.nome + ": " + tf.slice(0, 3).map(x => x.desc).join(", ") }); });
      metas().filter(m => m.pronto && m.tot < m.alvo).forEach(m => xs.push({ ic: "🎯", tab: "cart", nivel: "warn", t: `${m.cartao}: abaixo da meta`, s: `${P.brl(m.tot)} de ${P.brl(m.alvo)} nas faturas lidas` }));
      P.avisos("viagens", xs); if (!el) return;
      el.innerHTML = `${px ? heroiV(px) + avisosP(px.t) : semViagem()}${esp.length ? `<section class="card"><h2>📥 ${esp.length} ${esp.length === 1 ? "entrada aguardando" : "entradas aguardando"}</h2><p class="sub">Preenchidas no app e ainda fora da planilha final.</p><button data-cx>Ver entradas</button></section>` : ""}${lc("🛂", "#0d74ce", "Documentos da viagem", "Passaporte, visto, seguro e comprovantes", docRows())}${pz.length ? lc("⏰", "#d28e05", `Prazos a não perder (${pz.length})`, `Próximo: ${P.esc(pz[0].t)}, em ${P.dm(pz[0].d)}`, `<p class="sub">Pontos, clubes e documentos que vencem ou renovam nos próximos 12 meses.</p>${pz.map(x => `<div class="itv lin" style="justify-content:space-between"><span style="flex:1;min-width:0">${x.ic} ${P.esc(x.t)}${x.s ? `<span class="small muted" style="display:block">${P.esc(x.s)}</span>` : ""}</span><b>${P.dmy(x.d)}</b></div>`).join("")}<button type="button" class="primary" data-ag style="width:100%;margin-top:10px">📅 Receber lembretes no calendário do celular</button><p class="small muted">Baixa um arquivo. Ao abrir, o calendário do celular cria um lembrete para cada prazo, com aviso 7 dias antes. Faça uma vez só: repetir pode duplicar os lembretes.</p>`) : ""}`;
      const c = el.querySelector("[data-cx]"); if (c) c.onclick = P.verCaixa; ligaDocs(el);
      acoesS(el.firstElementChild); clBusca(el); el.querySelectorAll("[data-ir]").forEach(b => b.onclick = () => { sessionStorage.setItem("via_opp", b.dataset.ir); P.irPara("opp"); });
      const a = el.querySelector("[data-ag]"); if (a) a.onclick = () => P.ics("Prazos", pz.map(x => ({ uid: norm(x.t + x.s + ymd(x.d)).replace(/ /g, "-"), ini: x.d, al: 10080, t: x.ic + " " + x.t, s: x.s })));
    }

    /* Como compensa pagar: compara cartão, Pix, dinheiro e cripto em reais. Taxas na aba "Formas_Pagamento"; cotações da loja só neste aparelho */
    const PG = "paineis_via_pagar", pagarEm = (el, t0) => {
      const st = { v: "100", c: "USD", off: [], f: {}, pts: false, em: "", ...lerLS(PG, {}) }, ab = new Set(), guarda = () => gravaLS(PG, st);
      const vs = M.trips.filter(temCambio); let t = t0 || vs[0] || null;
      const moe = c => M.moedas.find(m => m.cod === c), rs = c => c === "BRL" ? 1 : (m => m.r < 0.1 && m.u ? 1 / m.u : m.r)(moe(c)), nomeC = c => c === "BRL" ? "R$" : c, num = x => P.din(x);
      const daV = k => k + "@" + (t ? t.nome : "") + "@"; const moedasT = () => t ? moedasDe(t) : M.moedas.filter(m => m.todas);
      // Par de moedas sempre escrito com a mais forte valendo 1
      const par = (a, b) => rs(a) >= rs(b) ? [a, b] : [b, a], cot = (m, k, de, para) => { const [a, b] = par(de, para), x = num((st.f[m.id] || {})[k + a + b]); return x > 0 ? (de === a ? x : 1 / x) : null; };
      const formas = () => M.formas.flatMap(f => f.moeda === "LOCAL" ? (t ? moedasLocais(t) : []).map(m => ({ ...f, id: f.nome + " " + m.cod, nome: m.nome + " em dinheiro", K: m.cod })) : [{ ...f, id: f.nome, K: f.moeda === "*" ? st.c : f.moeda }]).filter(f => f.K === "BRL" ? !t || moedasLocais(t).length : moe(f.K)).filter(f => f.moeda === "*" || f.moeda === "LOCAL" || ["BRL", "USD"].includes(f.K) || f.K === st.c);
      const calc = f => { let est = false; const v = num(st.v), o = st.f[f.id] || {}, pc = (k, d) => { const x = num(o[k]); return x === null ? d : x; }, sp = pc("sp", f.sp), iof = pc("iof", f.iof), ac = pc(daV("ac"), 0), C = st.c, obs = []; if (!(v > 0)) return { falta: "Digite o preço." };
        const ex = f.moeda === "*" && C !== "USD" ? f.extra : 0, taxa = (1 + (sp + ex) / 100) * (1 + iof / 100), com = v * rs(C); let q = v * (1 + ac / 100), r;
        if (f.K !== C) { const l = cot(f, daV("l"), C, f.K); if (l) { q *= l; obs.push("cotação da loja"); } else if (f.K === "BRL" && f.pede) return { falta: "Falta a cotação da loja" }; else q *= rs(C) / rs(f.K) * (f.K === "BRL" ? taxa : 1); if (!l) est = true; if (!l) obs.push(f.K === "BRL" ? "estimado, sem o valor da loja" : "sem a cotação da loja, usei a comercial"); }
        if (f.K === "BRL") r = q; else { const c = /dinheiro|cripto/i.test(f.grupo) ? cot(f, "c", f.K, "BRL") : null; if (c) { r = q * c; obs.push("pelo que você pagou"); } else if (f.pede) return { falta: "Falta quanto você pagou por ela" }; else { r = q * rs(f.K) * taxa; obs.push(`spread ${P.fmt(sp + ex, 2)}% + IOF ${P.fmt(iof, 2)}%`); } }
        if (ac) obs.push(`loja soma ${P.fmt(ac, 2)}%`);
        const rg = f.cartao && M.regras.find(x => x.tipo === "Pontos" && norm(x.cartao) === norm(f.cartao)), s = rg && M.saldos.find(x => famDe(x.prog) === rg.prog && x.merc !== null), pts = rg && rg.intl ? q * rs(f.K) / rs("USD") * rg.intl : null, pv = pts && s ? pts / 1000 * s.merc : 0;
        return { est, r, q, pts, pv, n: st.pts ? r - pv : r, pct: (r / com - 1) * 100, obs: obs.join(" · ") }; };
      if (!el) return (c, v) => { st.c = c; st.v = v; return formas().filter(f => !st.off.includes(f.nome) && !st.off.includes(f.id)).map(f => ({ f, c: calc(f) })).filter(x => !x.c.falta); };
      const campo = (f, k, rot, ph, de) => `<label>${P.esc(rot)}<input inputmode="decimal" data-f="${P.esc(f.id)}" data-k="${P.esc(k)}" value="${P.esc((st.f[f.id] || {})[k] || "")}" placeholder="${P.esc(ph)}"></label>`;
      const cPar = (f, k, rot, a, b) => { const [x, y] = par(a, b); return `<label class="tudo">${P.esc(rot)}<span class="lin" style="margin-top:4px;color:var(--text-primary)">1 ${P.esc(x === "BRL" ? "real" : x)} =<input inputmode="decimal" data-f="${P.esc(f.id)}" data-k="${k + x + y}" value="${P.esc((st.f[f.id] || {})[k + x + y] || "")}" placeholder="comercial: ${P.fmt(rs(x) / rs(y), 2)}" style="margin:0;flex:1;min-width:0">${P.esc(nomeC(y))}</span></label>`; };
      const resumo = (f, c, i, best) => c.falta ? `<b>${P.esc(f.nome)}</b><span class="small muted">${P.esc(c.falta)}. Toque e preencha.</span>` : `<b>${i === 0 ? "🏆 " : ""}${P.esc(f.nome)}</b><span class="small muted">${c.pct >= 0 ? "+" : "−"}${P.fmt(Math.abs(c.pct), 1)}% sobre o câmbio comercial${i > 0 && c.n - best > 0.005 ? ` · R$ ${P.fmt(c.n - best, 2)} a mais` : ""}</span>${c.est ? '<span class="small muted">estimado: informe a cotação da loja</span>' : ""}${c.pv ? `<span class="small muted">${P.fmt(c.pts)} pontos ≈ R$ ${P.fmt(c.pv, 2)}${st.pts ? ", já descontados" : ""}</span>` : ""}`;
      const valor = c => c.falta ? '<span class="pill warn">informar</span>' : `<b>${c.est ? "≈ " : ""}R$ ${P.fmt(c.n, 2)}</b>`;
      const lista = () => { const xs = formas().filter(f => !st.off.includes(f.nome) && !st.off.includes(f.id)).map(f => ({ f, c: calc(f) })), ok = xs.filter(x => !x.c.falta).sort((a, b) => a.c.n - b.c.n), fa = xs.filter(x => x.c.falta), best = ok.length ? ok[0].c.n : 0;
        el.querySelector("[data-lista]").innerHTML = (num(st.v) > 0 ? ok.concat(fa).map(({ f, c }, i) => `<details class="sala" data-id="${P.esc(f.id)}" ${ab.has(f.id) ? "open" : ""}><summary><span class="ic" aria-hidden="true">${P.esc(f.ic)}</span><span class="res" data-res>${resumo(f, c, c.falta ? -1 : i, best)}</span><span data-val style="flex:none">${valor(c)}</span></summary><div class="cx"><div class="small muted" data-obs>${P.esc(c.obs || "")}</div><form class="formb">
          ${f.K !== st.c ? cPar(f, daV("l"), f.K === "BRL" ? "Quanto a loja cobra em reais" : "Cotação que a loja faz", st.c, f.K) : ""}${f.K !== "BRL" && /dinheiro|cripto/i.test(f.grupo) ? cPar(f, "c", "Quanto você pagou, com as taxas", f.K, "BRL") : ""}
          ${campo(f, daV("ac"), "Loja soma (%)", "0")}${f.pede ? "" : campo(f, "sp", "Spread (%)", P.fmt(f.sp, 2)) + campo(f, "iof", "IOF (%)", P.fmt(f.iof, 2))}</form><div class="filters">${selo(f.sit)}<button type="button" class="small" data-ok>Pronto</button></div>${/cripto/i.test(f.grupo) ? '<div class="aviso small">Pagou errado, não tem como estornar. A regra do IOF está em disputa e pode haver imposto de renda. Só use se a loja aceitar e você já conhecer.</div>' : ""}<div class="small muted">${P.esc(f.fonte.replace(/\.?\s*$/, "."))}${f.em ? ` Conferido em ${P.esc(f.em)}.` : ""}</div></div></details>`).join("") : '<p class="empty">Digite o preço da etiqueta.</p>') || '<p class="empty">Marque pelo menos uma forma de pagamento.</p>';
        const tm = Object.values(st.f).some(o => Object.values(o).some(Boolean)); el.querySelector("[data-limpa]").hidden = !tm; el.querySelector("[data-em]").textContent = tm ? `Valores que você digitou por último em ${st.em}. A cotação da loja muda todo dia.` : "";
        el.querySelectorAll("details.sala").forEach(d => { d.ontoggle = () => { if (d.open) ab.add(d.dataset.id); else if (ab.delete(d.dataset.id)) lista(); }; d.querySelector("form").onsubmit = e => { e.preventDefault(); d.open = false; }; d.querySelector("[data-ok]").onclick = () => { d.open = false; }; });
        el.querySelectorAll("[data-f]").forEach(x => x.oninput = () => { const id = x.dataset.f, f = formas().find(y => y.id === id); st.f[id] = { ...st.f[id], [x.dataset.k]: x.value.trim() }; st.em = new Date().toLocaleDateString("pt-BR"); guarda(); const c = calc(f), d = x.closest("details"); d.querySelector("[data-val]").innerHTML = valor(c); d.querySelector("[data-res]").innerHTML = resumo(f, c, -1, 0); d.querySelector("[data-obs]").textContent = c.obs || c.falta || ""; }); };
      const tela = () => { const ms = moedasT(); if (!ms.some(m => m.cod === st.c)) st.c = "USD";
        el.innerHTML = `<p class="sub">Digite o preço da etiqueta. O app mostra quanto sai em reais em cada forma, da mais barata para a mais cara.</p>
          ${vs.length > 1 && !t0 ? `<div class="filters" role="group" aria-label="Viagem">${vs.map((x, i) => `<button type="button" class="chip small" data-tv="${i}" aria-pressed="${x === t}">${cena(x)[1]} ${P.esc(x.nome)}</button>`).join("")}</div>` : ""}
          <label style="display:block;margin-top:8px">Preço<input data-v inputmode="decimal" value="${P.esc(st.v)}" style="display:block;width:100%;font-size:22px;margin-top:4px"></label>
          <div class="filters" role="group" aria-label="Moeda do preço" style="margin:8px 0">${ms.map(m => `<button type="button" class="chip" data-c="${m.cod}" aria-pressed="${m.cod === st.c}">${P.esc(m.nome)}</button>`).join("")}</div>
          <details class="mais"><summary>Formas de pagamento que eu tenho</summary><div class="filters" style="margin:8px 0">${formas().map(f => `<button type="button" class="chip small" data-o="${P.esc(f.id)}" aria-pressed="${!st.off.includes(f.id)}">${P.esc(f.ic)} ${P.esc(f.nome)}</button>`).join("")}</div></details>
          <label class="ck small" style="display:flex;gap:8px;align-items:center;min-height:44px"><input type="checkbox" data-p ${st.pts ? "checked" : ""}> Descontar o valor dos pontos</label>
          <div data-lista aria-live="polite"></div><p class="small muted" data-em></p><button type="button" class="small" data-limpa hidden>Apagar valores digitados</button>
          <div class="aviso small" style="margin-top:10px">Na maquininha, escolha pagar na moeda do país, não em reais: a conversão da máquina costuma sair mais cara.</div>
          <p class="small muted">Estimativa para comparar, não é oferta do banco. Spreads e IOF vêm de portais, sem confirmação oficial; toque em uma forma para ver a fonte e trocar a taxa.</p>`;
        el.querySelector("[data-v]").oninput = e => { st.v = e.target.value; guarda(); lista(); }; el.querySelector("[data-p]").onchange = e => { st.pts = e.target.checked; guarda(); lista(); };
        el.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { st.c = b.dataset.c; guarda(); tela(); }); el.querySelectorAll("[data-tv]").forEach(b => b.onclick = () => { t = vs[+b.dataset.tv]; tela(); });
        el.querySelectorAll("[data-o]").forEach(b => b.onclick = () => { const i = b.dataset.o, l = st.off.includes(i); st.off = l ? st.off.filter(x => x !== i) : st.off.concat(i); b.setAttribute("aria-pressed", l); guarda(); lista(); });
        el.querySelector("[data-limpa]").onclick = () => { if (!confirm("Apagar as cotações e taxas que você digitou?")) return; st.f = {}; guarda(); lista(); }; lista(); };
      if (!M.formas.length || !moe("USD")) { el.innerHTML = '<p class="empty">As taxas chegam na próxima leitura. Toque em "Atualizar agora".</p>'; return; } tela(); };
    const abrePagar = t => pagarEm(P.janela("🧾 Como compensa pagar" + (t ? " · " + t.nome : ""), "<div data-pg></div>").querySelector("[data-pg]"), t);

    /* Cartões: qual usar, metas e benefícios ainda não usados */
    function metas() { const g = agrupa(M.fat, f => f.c), ult = M.fat.length ? Math.max(...M.fat.map(f => f.k)) : 0;
      return M.regras.filter(r => r.tipo === "Meta" && r.alvo).map(r => { const fs = (Object.entries(g).filter(([c]) => r.fatura && norm(c).includes(norm(r.fatura))).flatMap(x => x[1])).sort((a, b) => b.k - a.k).slice(0, r.n || 1); return { ...r, fs, tot: fs.reduce((a, f) => a + f.v, 0), pronto: fs.length > 0, velha: fs.length && ult - fs[0].k > 0 }; }); }
    const mesK = k => P.MES[k % 12] + "/" + String(Math.floor(k / 12)).slice(2);
    const selo = s => { const t = String(s || ""); return /^real/i.test(t) ? '<span class="pill good">✓ Real</span>' : /parcial/i.test(t) ? `<span class="pill warn">◐ ${P.esc(t)}</span>` : /estimad/i.test(t) ? '<span class="pill warn">≈ Estimativa</span>' : `<span class="pill bad">? ${P.esc(t || "Sem dado")}</span>`; };
    function cartoesT(el) {
      const R = M.regras.filter(r => r.tipo === "Pontos"), fx = M.fx.length ? M.fx[M.fx.length - 1] : null, st = { v: lerLS("via_cq", { v: "500", l: "n" }).v, l: lerLS("via_cq", { v: "500", l: "n" }).l }, ms = metas(), ano = new Date().getFullYear();
      const us = M.usados.filter(u => u.d && u.d.getFullYear() === ano).concat(CX.espera("beneficio").map(o => ({ d: P.date(o.data), quem: o.quem, cartao: o.cartao })).filter(u => u.d && u.d.getFullYear() === ano)), at = M.cartoes.filter(c => /ativo/i.test(c.sit)), sem = at.filter(c => !us.some(u => norm(u.cartao) === norm(c.cartao) && norm(u.quem) === norm(c.pessoa)));
      const tv = M.trips.map((t, i) => ({ t, i, f: fimV(t) })).filter(x => trajetos(x.t).length && x.f && +x.f > Date.now()), nc = new Set(at.map(c => c.cartao)).size, mp = ms.filter(m => m.pronto), mo = mp.filter(m => m.tot >= m.alvo).length;
      el.innerHTML = `<section class="card topo"><h2>${nc} ${nc === 1 ? "cartão ativo" : "cartões ativos"}</h2><p class="sub">${us.length} ${us.length === 1 ? "benefício usado" : "benefícios usados"} em ${ano}</p>${mp.length ? `<span class="pill ${mo === mp.length ? "good" : "warn"}">🎯 ${mo} de ${mp.length} ${mp.length === 1 ? "meta batida" : "metas batidas"}</span>` : ""}</section><div class="grade">
        ${lc("🛋️", "#8e4ec6", "Salas VIP e benefícios no aeroporto", "Sala, comida e massagem, por viagem", `<div class="lss">${tv.map(x => linhaS(cena(x.t)[1], x.t.nome, dma(inicioV(x.t)), `data-s="vip" data-t="${x.i}"`)).join("") || '<p class="empty">Nenhuma viagem com voo marcado.</p>'}</div>`)}
        ${lc("🧾", "#12a594", "Como compensa pagar na viagem", "Cartão, Pix ou dinheiro: o que sai mais barato", "<div data-pg></div>")}
        ${lc("💳", "#0d74ce", "Qual cartão dá mais pontos", "Para compras no Brasil ou no exterior", `<p class="sub">Compara os pontos de cada cartão pelo preço de mercado do milheiro.</p><div class="filters"><label>Compra (R$) <input id="cqv" inputmode="decimal" value="${P.esc(st.v)}" style="width:110px"></label><label>Onde <select id="cql"><option value="n">No Brasil</option><option value="i" ${st.l === "i" ? "selected" : ""}>No exterior</option></select></label></div><div id="cq"></div>`)}
        ${lc("🎯", "#e5484d", "Meta do cartão", mp.length ? mp.map(m => P.esc(m.cartao) + " " + P.pct(m.tot / m.alvo, 0)).join(" · ") : "Quanto falta gastar", `<p class="sub">Soma das compras nas faturas lançadas no Painel Financeiro.</p>${ms.map(m => { const p = Math.min(1, m.tot / m.alvo); return `<div class="itv"><div class="lin" style="justify-content:space-between"><b>${P.esc(m.cartao)}</b><b class="${m.pronto && m.tot >= m.alvo ? "up" : ""}">${m.pronto ? P.pct(m.tot / m.alvo, 0) : "sem fatura"}</b></div><div class="small muted">${P.esc(m.meta)}</div>${m.pronto ? `<div class="barra" role="img" aria-label="${P.pct(m.tot / m.alvo, 0)} da meta"><i style="width:${(p * 100).toFixed(1)}%"></i></div><div class="small">${P.brl(m.tot, 2)} de ${P.brl(m.alvo)}${m.tot < m.alvo ? ` · faltam <b>${P.brl(m.alvo - m.tot, 2)}</b>` : ""}</div><div class="small muted">Faturas: ${m.fs.map(f => `${mesK(f.k)} ${P.brl(f.v)}`).join(" · ")}</div>` : `<div class="small muted">Nenhuma fatura deste cartão no Painel.</div>`}<div class="filters"><span class="small muted">Regra:</span>${selo(m.sit)}${m.velha ? '<span class="pill warn">última fatura não lançada</span>' : ""}</div><details class="mais"><summary>Saiba mais</summary><div class="m">${P.esc(m.fonte)}</div></details></div>`; }).join("") || '<p class="empty">Sem metas na aba "Regras_Cartoes".</p>'}`)}
        ${lc("🎁", "#d28e05", `Benefícios sem uso em ${ano}`, `${new Set(sem.map(c => c.cartao)).size} cartões para aproveitar`, `<p class="sub">Cartões ativos de cada pessoa sem nenhum uso registrado no ano.</p>${Object.entries(agrupa(sem, c => c.cartao)).map(([c, xs]) => `<details class="viagem"><summary><span><b>${P.esc(c)}</b><span class="small muted" style="display:block">${P.esc([...new Set(xs.map(x => x.pessoa))].join(", "))}</span></span><span class="pill">${P.esc(xs[0].prog)}</span></summary><div class="dentro">${[...new Set(xs.map(x => x.regra).filter(Boolean))].map(r => `<p class="small">${P.esc(r)}</p>`).join("")}<button class="small" data-ub="${P.esc(c)}">Registrar uso</button></div></details>`).join("") || '<p class="empty">Todos têm pelo menos um uso registrado.</p>'}<p class="small muted">Não quer dizer que o acesso está liberado: depende da meta e da cota. Confira no app do cartão.</p>`)}</div>`; acoesS(el);
      const go = () => { const v = P.din(st.v); if (!v || !fx) { el.querySelector("#cq").innerHTML = `<p class="empty">${fx ? "Digite o valor da compra." : "Sem cotação do dólar."}</p>`; return; }
        const ls = R.map(r => { const t = st.l === "i" ? r.intl : r.nac, s = M.saldos.find(x => famDe(x.prog) === r.prog && x.merc !== null), n = t ? v / fx.v * t : null; return { ...r, t, n, r: n && s ? n / 1000 * s.merc : null }; }).filter(x => x.n).sort((a, b) => (b.r ?? -1) - (a.r ?? -1));
        el.querySelector("#cq").innerHTML = P.table(ls, [{ h: "Cartão", f: (r, i) => `${i === 0 && r.r ? "🏆 " : ""}${P.esc(r.cartao)}<div class="small muted">${P.fmt(r.t, 2)} por dólar · ${P.esc(r.prog)}</div>${selo(r.sit)}` }, { h: "Pontos", n: 1, f: r => P.fmt(r.n) }, { h: "Vale", n: 1, f: r => r.r !== null ? P.brl(r.r, 2) : '<span class="small muted">sem preço</span>' }], { empty: 'Sem regras na aba "Regras_Cartoes".' }) + `<p class="small muted">Dólar de ${P.dmy(fx.d)}: R$ ${P.fmt(fx.v, 2)}; o banco usa o dólar dele. Não considera IOF, promoções nem a meta de gasto de cada cartão.</p><details class="mais"><summary>Saiba mais: de onde vêm os pontos</summary>${R.map(r => `<div class="m"><b>${P.esc(r.cartao)}</b>: ${P.esc(r.fonte)}</div>`).join("")}</details>`; };
      pagarEm(el.querySelector("[data-pg]"), null);
      el.querySelector("#cqv").oninput = e => { st.v = e.target.value; gravaLS("via_cq", st); go(); }; el.querySelector("#cql").onchange = e => { st.l = e.target.value; gravaLS("via_cq", st); go(); };
      el.querySelectorAll("[data-ub]").forEach(b => b.onclick = () => P.mais("beneficio", { cartao: b.dataset.ub })); go();
    }

    /* ---------- Economia das viagens (aba Economia_Viagens) ---------- */
    const MODOS = [["menor", "Menor preço"], ["mesmo", "Mesmo voo"]];
    // Referência da linha: a escolhida ou, se faltar, a outra. Sem referência = sem dado, nunca zero
    const refDe = (x, m = "menor") => { const e = x.e; if (!e || !(x.valor > 0)) return null; const o = [["menor", e.menor, e.sMenor], ["mesmo", e.mesmo, e.sMesmo]], r = (m === "mesmo" ? o.reverse() : o).find(y => y[1] > 0); return r ? { qual: r[0], v: r[1], real: /^real/i.test(r[2]), ec: r[1] - x.valor } : null; };
    const somaEc = (xs, m) => { const s = { ec: 0, ref: 0, real: 0, est: 0, nr: 0, ne: 0, comp: 0, gasto: 0 }; xs.forEach(x => { if (x.valor > 0) s.gasto += x.valor; const r = refDe(x, m); if (!r) return; s.ec += r.ec; s.ref += r.v; s.comp += x.valor; if (r.real) { s.real += r.ec; s.nr++; } else { s.est += r.ec; s.ne++; } }); s.n = s.nr + s.ne; s.p = s.ref ? s.ec / s.ref : null; return s; };
    const seloEc = s => !s.n ? '<span class="pill bad">? Sem dado</span>' : !s.ne ? selo("Real") : !s.nr ? selo("Estimado") : '<span class="pill warn">◐ Real + estimativa</span>';
    const frase = (ec, p) => `${ec < 0 ? "pagou a mais" : "economizou"} ${P.brl(Math.abs(ec), 2)}${p === null ? "" : ` (${P.pct(Math.abs(p), 0)})`}`, corEc = v => v < 0 ? "down" : "up";
    const tipoRef = q => q === "menor" ? "menor preço" : "mesmo voo ou item";
    // As referências que existem para a linha (uma ou duas); e as duas somas, ou uma só quando são iguais
    const refsDe = x => { const a = refDe(x, "menor"), b = refDe(x, "mesmo"); return !a ? [] : a.qual === b.qual ? [a] : [a, b]; };
    const duasEc = xs => { const a = somaEc(xs, "menor"), b = somaEc(xs, "mesmo"); return !a.n ? [] : xs.some(x => refsDe(x).length > 1) ? [[MODOS[0][1], a], [MODOS[1][1], b]] : [["", a]]; };
    function retro(el) {
      const F = M.feitas, anos = [...new Set(F.map(v => v.ano))].sort((a, b) => b - a); if (!anos.length) { el.innerHTML = '<section class="card"><p class="empty">Nenhuma viagem concluída.</p></section>'; return; }
      let ano = anos[0]; const soma = xs => xs.reduce((a, x) => a + x.valor, 0), lugar = v => v.replace(/\s*\(.*\)|\s*_?\d{1,2}\/\d{4}$/g, "").trim();
      const draw = () => { const y = F.filter(v => v.ano === ano), p = F.filter(v => v.ano === ano - 1), vs = Object.entries(agrupa(y, v => v.viagem)).map(([k, xs]) => ({ k, t: soma(xs), m: xs[0].mes })), pv = new Set(p.map(v => v.viagem)).size, tot = soma(y), tp = soma(p), mx = vs.slice().sort((a, b) => b.t - a.t)[0], lu = Object.entries(agrupa(vs, v => lugar(v.k))).sort((a, b) => b[1].length - a[1].length), tipos = Object.entries(agrupa(y, v => v.tipo)).map(([label, xs]) => ({ label, value: soma(xs) })).filter(x => x.value > 0).sort((a, b) => b.value - a.value), bs = M.usados.filter(u => u.d && u.d.getFullYear() === ano), ec = bs.reduce((a, u) => a + (u.econ ?? u.conta ?? (u.usd && u.cambio ? u.usd * u.cambio : 0)), 0), ev = somaEc(y), ev2 = somaEc(y, "mesmo");
        el.innerHTML = `<section class="card"><div class="filters"><label>Ano <select id="ry">${anos.map(a => `<option ${a === ano ? "selected" : ""}>${a}</option>`).join("")}</select></label></div><div class="retro"><p class="small">Retrospectiva</p><h2>${ano}</h2><p><b>${vs.length}</b> ${vs.length === 1 ? "viagem" : "viagens"} para <b>${lu.length}</b> ${lu.length === 1 ? "lugar" : "lugares"}</p><div class="caps">${vs.sort((a, b) => a.m - b.m).map(v => `<span title="${P.esc(v.k)}">${cena({ nome: v.k })[1]}</span>`).join("")}</div></div>
          <div class="tiles" style="margin-top:12px"><div class="tile"><div class="k">Total gasto</div><div class="v">${P.brlK(tot)}</div><div class="d">${tp ? `${P.pct(tot / tp - 1, 0, true)} contra ${ano - 1}` : ""}</div></div><div class="tile"><div class="k">Viagens em ${ano - 1}</div><div class="v">${pv || "—"}</div></div><div class="tile"><div class="k">Maior gasto</div><div class="v">${mx ? P.brlK(mx.t) : "—"}</div><div class="d">${mx ? P.esc(mx.k) : ""}</div></div><div class="tile"><div class="k">Lugar mais visitado</div><div class="v" style="font-size:17px">${lu[0] && lu[0][1].length > 1 ? P.esc(lu[0][0]) : "Nenhum repetido"}</div><div class="d">${lu[0] && lu[0][1].length > 1 ? lu[0][1].length + " vezes" : ""}</div></div><div class="tile"><div class="k">Economia nas viagens</div><div class="v ${ev.n ? corEc(ev.ec) : ""}">${ev.n ? P.brlK(ev.ec) : "—"}</div><div class="d">${ev.n ? P.pct(ev.p, 0) + " pelo menor preço " + seloEc(ev) + `<br>${P.brlK(ev2.ec)} (${P.pct(ev2.p, 0)}) pelo mesmo voo ${seloEc(ev2)}` : "sem dado"}</div></div><div class="tile"><div class="k">Economia com benefícios</div><div class="v">${P.brl(ec)}</div><div class="d">${bs.length} ${bs.length === 1 ? "uso na planilha" : "usos na planilha"}</div></div></div></section><section class="card"><h2>Para onde foi o dinheiro</h2><div id="rt"></div></section>${ano === new Date().getFullYear() ? '<p class="small muted">Ano em andamento: conta só viagens de meses já encerrados.</p>' : ""}`;
        P.hbars(el.querySelector("#rt"), tipos); el.querySelector("#ry").onchange = e => { ano = +e.target.value; draw(); }; }; draw();
    }

    const CID = [[/westphalen/i, "Frederico Westphalen", -53.4, -27.4], [/ilh[ée]us/i, "Ilhéus", -39, -14.8], [/bras[íi]lia/i, "Brasília", -47.9, -15.8], [/bento/i, "Bento Gonçalves", -51.5, -29.2], [/gramado|canela/i, "Gramado", -50.9, -29.4], [/porto alegre|\bpoa\b/i, "Porto Alegre", -51.2, -30], [/recife/i, "Recife", -34.9, -8], [/itanha/i, "Itanhaém", -46.8, -24.2], [/curitiba/i, "Curitiba", -49.3, -25.4], [/cambori|^balne[áa]rio(?! pi)/i, "Balneário Camboriú", -48.6, -27], [/lagoa santa/i, "Lagoa Santa", -43.9, -19.6], [/foz/i, "Foz do Iguaçu", -54.6, -25.5], [/bonito/i, "Bonito", -56.5, -21.1], [/atibaia/i, "Atibaia", -46.6, -23.1], [/porto seguro/i, "Porto Seguro", -39.1, -16.4], [/chap[ée]c/i, "Chapecó", -52.6, -27.1], [/floripa|florian/i, "Florianópolis", -48.5, -27.6], [/jo[ãa]o pessoa/i, "João Pessoa", -34.9, -7.1], [/prudente/i, "Presidente Prudente", -51.4, -22.1], [/noronha/i, "Fernando de Noronha", -32.4, -3.9], [/natal\b/i, "Natal", -35.2, -5.8], [/fortaleza/i, "Fortaleza", -38.5, -3.7], [/macei/i, "Maceió", -35.7, -9.7], [/salvador/i, "Salvador", -38.5, -13], [/aracaju/i, "Aracaju", -37.1, -10.9], [/rio de janeiro/i, "Rio de Janeiro", -43.2, -22.9], [/b[úu]zios/i, "Búzios", -41.9, -22.8], [/campos do jord/i, "Campos do Jordão", -45.6, -22.7], [/ubatuba/i, "Ubatuba", -45.1, -23.4], [/guaruj|santos/i, "Baixada Santista", -46.3, -24], [/garopaba/i, "Garopaba", -48.6, -28], [/goi[âa]nia/i, "Goiânia", -49.3, -16.7], [/petrolina/i, "Petrolina", -40.5, -9.4], [/caldas novas/i, "Caldas Novas", -48.6, -17.7], [/belo horizonte/i, "Belo Horizonte", -43.9, -19.9]];
    // Lugares: [texto do nome da viagem, nome, longitude, latitude, país (vazio = Brasil)]
    const EXT = [[/orlando|disney|universal/i, "Orlando", -81.4, 28.5, "Estados Unidos"], [/miami/i, "Miami", -80.2, 25.8, "Estados Unidos"], [/nova york|new york/i, "Nova York", -74, 40.7, "Estados Unidos"], [/chicago/i, "Chicago", -87.6, 41.9, "Estados Unidos"], [/washington/i, "Washington", -77, 38.9, "Estados Unidos"], [/las vegas/i, "Las Vegas", -115.1, 36.2, "Estados Unidos"], [/los angeles/i, "Los Angeles", -118.2, 34.1, "Estados Unidos"], [/toronto/i, "Toronto", -79.4, 43.7, "Canadá"], [/canc[úu]n/i, "Cancún", -86.9, 21.2, "México"], [/punta cana/i, "Punta Cana", -68.4, 18.6, "República Dominicana"], [/cura[çc]ao/i, "Curaçao", -69, 12.2, "Curaçao"], [/aruba/i, "Aruba", -70, 12.5, "Aruba"], [/buenos aires/i, "Buenos Aires", -58.4, -34.6, "Argentina"], [/bariloche/i, "Bariloche", -71.3, -41.1, "Argentina"], [/ushuaia/i, "Ushuaia", -68.3, -54.8, "Argentina"], [/santiago/i, "Santiago", -70.7, -33.4, "Chile"], [/montevid/i, "Montevidéu", -56.2, -34.9, "Uruguai"], [/punta del este/i, "Punta del Este", -54.9, -34.9, "Uruguai"], [/ciudad del este/i, "Ciudad del Este", -54.6, -25.5, "Paraguai"], [/cusco|machu/i, "Cusco", -72, -13.5, "Peru"], [/cartagena/i, "Cartagena", -75.5, 10.4, "Colômbia"], [/lisboa/i, "Lisboa", -9.1, 38.7, "Portugal"], [/madri/i, "Madri", -3.7, 40.4, "Espanha"], [/barcelona/i, "Barcelona", 2.2, 41.4, "Espanha"], [/\bparis\b/i, "Paris", 2.3, 48.9, "França"], [/londres/i, "Londres", -0.1, 51.5, "Reino Unido"], [/\broma\b/i, "Roma", 12.5, 41.9, "Itália"], [/amsterd/i, "Amsterdã", 4.9, 52.4, "Países Baixos"], [/dubai/i, "Dubai", 55.3, 25.2, "Emirados Árabes Unidos"], [/t[óo]quio/i, "Tóquio", 139.7, 35.7, "Japão"]];
    // Enquadramento de cada região: longitude e latitude mínimas e máximas
    const VISTA = { "Mundo": [-168, -56, 180, 76], "Brasil": [-75, -34.5, -32, 6], "América do Norte": [-168, 13, -52, 74], "América Central e Caribe": [-93, 6, -58, 28], "América do Sul": [-83, -56, -33, 14], "Europa": [-25, 34, 45, 72], "África": [-20, -36, 53, 38], "Ásia e Oriente Médio": [25, -11, 148, 56], "Oceania": [112, -48, 180, 0] };
    let PAISES = null;
    // Posição dos aeroportos (código, longitude, latitude): usada quando o lugar não está nas listas acima
    const APOS = Object.fromEntries(("REC -34.9 -8.1|CNF -44 -19.6|BHZ -44 -19.6|CWB -49.2 -25.5|SDU -43.2 -22.9|GIG -43.2 -22.8|RIO -43.2 -22.9|FLN -48.5 -27.7|VIX -40.3 -20.3|FOR -38.5 -3.8|POA -51.2 -30|SSA -38.3 -12.9|MCZ -35.8 -9.5|UDI -48.2 -18.9|BSB -47.9 -15.9|NAT -35.4 -5.8|CXJ -51.2 -29.2|NVT -48.7 -26.9|BPS -39.1 -16.4|AJU -37.1 -11|JPA -35 -7.1|IGU -54.5 -25.6|CGR -54.7 -20.5|GYN -49.2 -16.6|RAO -47.8 -21.1|JJD -40.4 -2.9|PFB -52.3 -28.2|CLV -48.6 -17.7|CMG -57.7 -19|JDO -39.3 -7.2|XAP -52.7 -27.1|MGF -52 -23.5|JOI -48.8 -26.2|CAC -53.5 -25|FEN -32.4 -3.9|PNZ -40.6 -9.4|BYO -56.5 -21.2|CGB -56.1 -15.7|PPB -51.4 -22.2|SJP -49.4 -20.8|JDF -43.4 -21.8|IOS -39 -14.8|SLZ -44.2 -2.6|CFB -42.1 -22.9|MAO -60 -3|PVH -63.9 -8.7|PMW -48.4 -10.3|LDB -51.1 -23.3|IZA -43.2 -21.5|GRU -46.5 -23.4|CGH -46.7 -23.6|SAO -46.6 -23.5|VCP -47.1 -23|BEL -48.5 -1.4|THE -42.8 -5.1|IMP -47.5 -5.5|CPV -35.9 -7.3|VDC -40.9 -14.9|BVB -60.7 2.8|MCP -51.1 0.1|RBR -67.9 -9.9|STM -54.8 -2.4|MAB -49.1 -5.4|TBT -69.9 -4.3|MOC -43.8 -16.7|UBA -48 -19.8|IPN -42.5 -19.5|BAU -49.1 -22.3|URG -57 -29.8|PET -52.3 -31.7|BGX -54.1 -31.4|" +
      "MCO -81.3 28.4|MIA -80.3 25.8|FLL -80.2 26.1|TPA -82.5 28|ATL -84.4 33.6|JFK -73.8 40.6|EWR -74.2 40.7|NYC -74 40.7|LAX -118.4 33.9|LAS -115.2 36.1|SFO -122.4 37.6|DFW -97 32.9|ORD -87.9 42|CHI -87.7 41.9|BOS -71 42.4|WAS -77 38.9|IAD -77.5 38.9|HNL -157.9 21.3|YYZ -79.6 43.7|YUL -73.7 45.5|MEX -99.1 19.4|CUN -86.9 21|CUR -69 12.2|MBJ -77.9 18.5|PUJ -68.4 18.6|AUA -70 12.5|SXM -63.1 18|BGI -59.5 13.1|SJO -84.2 10|ADZ -81.7 12.6|PTY -79.4 9.1|HAV -82.4 23|BOG -74.1 4.7|CTG -75.5 10.4|LIM -77.1 -12|CUZ -71.9 -13.5|SCL -70.8 -33.4|PMC -73.1 -41.4|PUQ -70.9 -53|CJC -68.9 -22.5|IPC -109.4 -27.2|AEP -58.4 -34.6|EZE -58.5 -34.8|BUE -58.4 -34.6|BRC -71.2 -41.2|MDZ -68.8 -32.8|USH -68.3 -54.8|MVD -56 -34.8|PDP -55.1 -34.9|ASU -57.5 -25.2|AGT -54.8 -25.5|" +
      "LIS -9.1 38.8|OPO -8.7 41.2|MAD -3.6 40.5|BCN 2.1 41.3|IBZ 1.4 38.9|BRU 4.5 50.9|FRA 8.6 50|BER 13.5 52.4|MUC 11.8 48.4|CDG 2.5 49|ORY 2.4 48.7|PAR 2.4 48.9|FCO 12.2 41.8|ROM 12.5 41.9|MXP 8.7 45.6|MIL 9.2 45.5|VCE 12.4 45.5|NAP 14.3 40.9|ZRH 8.5 47.5|GVA 6.1 46.2|LHR -0.5 51.5|LON -0.1 51.5|EDI -3.4 55.9|DUB -6.3 53.4|AMS 4.8 52.3|VIE 16.6 48.1|KEF -22.6 64|HEL 25 60.3|ARN 17.9 59.7|CPH 12.7 55.6|PRG 14.3 50.1|LUX 6.2 49.6|ATH 23.9 37.9|SPU 16.3 43.5|CMN -7.6 33.4|RAK -8 31.6|JNB 28.2 -26.1|CPT 18.6 -34|LOS 3.3 6.6|CAI 31.4 30.1|DOH 51.6 25.3|DXB 55.4 25.3|PEK 116.6 40.1|NRT 140.4 35.8|TYO 139.7 35.7|ICN 126.5 37.5|DEL 77.1 28.6|MLE 73.5 4.2|IST 28.7 41.3|SYD 151.2 -33.9|AKL 174.8 -37").split("|").map(x => { const [c, a, b] = x.split(" "); return [c, [+a, +b]]; }));
    const PAM = { "Emirados Árabes": "Emirados Árabes Unidos", "República Tcheca": "Tchéquia" };
    // Aeroporto de chegada dos voos daquela viagem na agenda: mesmo nome e mesmo mês
    const pelaAg = v => { const bs = norm(v.viagem.replace(/\s*\(.*\)|\s*_?\s*\d{1,2}\/\d{4}$/g, "")), tk = v.tk || (M.agenda.find(a => a.tipo === "voo" && a.ini && a.ini.getFullYear() === v.ano && a.ini.getMonth() + 1 === v.mes && (a.tk + " ").startsWith(bs + " ")) || {}).tk, ap = tk && apsDe({ title: tk, nome: v.viagem }).filter(a => APOS[a]).pop(); if (!ap) return null;
      const p = ehBR(ap) ? "Brasil" : (LUGS.find(x => x.a.includes(ap)) || { n: "" }).n; return p && [null, v.viagem.replace(/\s*\(.*\)/, "").trim(), ...APOS[ap], PAM[p] || p, ap]; };
    function mapa(el) {
      const jf = [...new Map(M.feitas.map(v => [v.viagem + v.ano + v.mes, { viagem: v.viagem, ano: v.ano, mes: v.mes }])).values()], vs = jf.concat(M.trips.map(t => ({ viagem: t.nome, ano: t.y, mes: t.m + 1, fut: 1, tk: norm(t.title) }))), g = {}, fora = {};
      vs.forEach(v => { const c = CID.concat(EXT).find(x => x[0].test(v.viagem)) || pelaAg(v); if (c) (g[c[1]] = g[c[1]] || { c, pais: c[4] || "Brasil", xs: [] }).xs.push(v); else { const n = v.viagem.replace(/\s*\(.*\)/, "").trim(); (fora[n] = fora[n] || []).push(v); } });
      const ps = Object.values(g).sort((a, b) => b.xs.length - a.xs.length), st = lerSS("via_mapa", { reg: "Brasil", pais: "" }), pl = (n, a, b) => n + " " + (n === 1 ? a : b), qd = xs => xs.slice().sort((a, b) => a.ano * 12 + a.mes - b.ano * 12 - b.mes).map(v => P.MES[v.mes - 1] + "/" + String(v.ano).slice(2) + (v.fut ? " (futura)" : "")).join(", ");
      const draw = () => { sessionStorage.setItem("via_mapa", JSON.stringify(st)); const L = PAISES || [];
        // Ilhas pequenas não têm contorno no arquivo: o ponto aparece assim mesmo
        const regP = n => n === "Brasil" ? "Brasil" : (L.find(p => p.n === n) || {}).r || "América Central e Caribe", naR = (p, r) => r === "Mundo" || regP(p.pais) === r, doR = ps.filter(p => naR(p, st.reg)), vis = st.pais ? doR.filter(p => p.pais === st.pais) : doR, nv = n => doR.filter(p => p.pais === n).reduce((a, p) => a + p.xs.length, 0);
        const paises = st.reg === "Mundo" || st.reg === "Brasil" ? [] : [...new Set(L.filter(p => p.r === st.reg).map(p => p.n).concat(doR.map(p => p.pais)))].sort((a, b) => nv(b) - nv(a) || a.localeCompare(b, "pt-BR"));
        let [a, b, c, d] = VISTA[st.reg]; const sel = st.pais && L.find(p => p.n === st.pais), pt = vis[0];
        if (sel || st.pais && pt) { const q = sel ? sel.p.reduce((m, x) => x.length > m.length ? x : m) : [pt.c[2] * 10, pt.c[3] * 10], xs = q.filter((_, i) => !(i % 2)).map(x => x / 10).concat(vis.map(p => p.c[2])), ys = q.filter((_, i) => i % 2).map(x => x / 10).concat(vis.map(p => p.c[3])), f = Math.max(1, (Math.max(...xs) - Math.min(...xs)) * .06, (Math.max(...ys) - Math.min(...ys)) * .06); a = Math.min(...xs) - f; c = Math.max(...xs) + f; b = Math.min(...ys) - f; d = Math.max(...ys) + f; }
        const k = Math.cos((b + d) / 2 * Math.PI / 180), larg = (d - b) / 1.15 / k; if (c - a < larg) { const m = (a + c) / 2; a = m - larg / 2; c = m + larg / 2; }
        const z = 400 / ((c - a) * k), H = (d - b) * z, X = x => ((x - a) * k * z).toFixed(1), Y = y => ((d - y) * z).toFixed(1);
        const formas = L.map((p, i) => { const ok = p.p.filter(q => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < q.length; i += 2) { x0 = Math.min(x0, q[i]); x1 = Math.max(x1, q[i]); y0 = Math.min(y0, q[i + 1]); y1 = Math.max(y1, q[i + 1]); } return x1 > a * 10 && x0 < c * 10 && y1 > b * 10 && y0 < d * 10; }); if (!ok.length) return "";
          const on = st.pais ? p.n === st.pais : st.reg === "Mundo" || p.r === st.reg, foi = ps.some(x => x.pais === p.n); return `<path data-pa="${i}" d="${ok.map(q => { let s = ""; for (let i = 0; i < q.length; i += 2) s += (i ? "L" : "M") + X(q[i] / 10) + " " + Y(q[i + 1] / 10); return s + "Z"; }).join("")}" fill="${foi ? "color-mix(in srgb, var(--series-1) 30%, var(--surface-2))" : "var(--surface-2)"}" opacity="${on ? 1 : .45}" stroke="var(--text-secondary)" stroke-width=".6" stroke-linejoin="round"><title>${P.esc(p.n)}</title></path>`; }).join("");
        const ch = (on, at, t) => `<button type="button" class="chip small" ${at} aria-pressed="${on}">${t}</button>`, nf = vis.reduce((n, p) => n + p.xs.filter(v => !v.fut).length, 0), nu = vis.reduce((n, p) => n + p.xs.filter(v => v.fut).length, 0), lin = (n, xs) => `<div class="itv lin small" style="justify-content:space-between"><span>${cena({ nome: n })[1]} ${P.esc(n)}</span><span class="muted" style="text-align:right">${P.esc(qd(xs))}</span></div>`;
        el.innerHTML = `<section class="card"><h2>Mapa das viagens</h2><div class="filters" role="group" aria-label="Região">${Object.keys(VISTA).map(r => { const n = ps.filter(p => naR(p, r)).reduce((s, p) => s + p.xs.length, 0); return ch(r === st.reg, `data-re="${P.esc(r)}"`, P.esc(r) + (n ? ` (${n})` : "")); }).join("")}</div>
          ${paises.length ? `<div class="filters"><label style="flex:1">País <select data-ps style="flex:1;min-width:0"><option value="">Todos</option>${paises.map(n => `<option value="${P.esc(n)}" ${n === st.pais ? "selected" : ""}>${P.esc(n)}${nv(n) ? ` (${pl(nv(n), "viagem", "viagens")})` : ""}</option>`).join("")}</select></label></div>` : ""}
          <p class="sub">${pl(vis.length, "lugar", "lugares")}: ${pl(nf, "viagem feita", "viagens feitas")} e ${pl(nu, "futura", "futuras")}. Círculo maior, mais vezes.</p>
          <svg viewBox="0 0 400 ${H.toFixed(0)}" role="img" aria-label="Mapa: ${P.esc(st.pais || st.reg)}" style="width:100%;max-width:560px;display:block;margin:auto">${formas}${vis.map((p, i) => { const fe = p.xs.some(v => !v.fut), fu = p.xs.some(v => v.fut); return `<circle data-p="${i}" tabindex="0" role="button" aria-label="${P.esc(p.c[1] + ", " + qd(p.xs))}" cx="${X(p.c[2])}" cy="${Y(p.c[3])}" r="${(st.reg === "Mundo" ? 3.5 : 5) + Math.min(4, p.xs.length - 1) * (st.reg === "Mundo" ? .8 : 1.6)}" fill="var(--series-${fe ? 1 : 2})" stroke="var(--${fe && fu ? "series-2" : "surface-1"})" stroke-width="2" style="cursor:pointer"/>`; }).join("")}</svg>
          <p data-i class="small" role="status" style="min-height:20px;text-align:center">${L.length ? "Toque em um ponto ou em um país." : "Carregando os contornos…"}</p>
          <div class="legend"><span><i style="height:10px;background:var(--series-1)"></i>feita</span><span><i style="height:10px;background:var(--series-2)"></i>futura</span><span><i style="height:8px;background:var(--series-1);border:2px solid var(--series-2)"></i>feita e volta marcada</span></div></section>
          <section class="card"><h2>Lugares</h2>${vis.map(p => lin(p.c[1] + (p.c[5] ? `, pelo aeroporto ${p.c[5]}` : ""), p.xs)).join("") || '<p class="empty">Nenhuma viagem aqui ainda.</p>'}${!st.pais && ["Brasil", "Mundo"].includes(st.reg) && Object.keys(fora).length ? `<h3 class="catv">Sem posição no mapa</h3>${Object.entries(fora).map(([n, xs]) => lin(n, xs)).join("")}` : ""}</section>`;
        const m = e => { const p = vis[+e.target.dataset.p]; el.querySelector("[data-i]").innerHTML = `<b>${P.esc(p.c[1])}</b>: ${P.esc(qd(p.xs))}`; };
        el.querySelectorAll("[data-p]").forEach(c => { c.onclick = m; c.onkeydown = e => { if (e.key === "Enter") m(e); }; });
        el.querySelectorAll("[data-re]").forEach(b => b.onclick = () => { st.reg = b.dataset.re; st.pais = ""; draw(); });
        const s = el.querySelector("[data-ps]"); if (s) s.onchange = () => { st.pais = s.value; draw(); };
        el.querySelectorAll("[data-pa]").forEach(x => x.onclick = () => { const p = L[+x.dataset.pa]; if (p.n === st.pais || p.n === st.reg) return; st.reg = p.r; st.pais = p.n === "Brasil" ? "" : p.n; draw(); }); };
      if (!VISTA[st.reg]) st.reg = "Brasil"; draw();
      if (!PAISES) fetch("../modules/paises.json").then(r => r.ok ? r.json() : Promise.reject()).then(j => { PAISES = j; if (el.querySelector("[data-i]")) draw(); }).catch(() => { const i = el.querySelector("[data-i]"); if (i) i.textContent = "Os contornos não carregaram. Confira a internet e abra o mapa de novo."; });
    }

    P.indice("viagens", [...M.trips.flatMap(t => [{ t: t.nome, s: `${P.MES[t.m]}/${t.y} · próxima viagem`, tab: "prox" }, ...t.items.map(x => ({ t: String(x.item || ""), s: [t.nome, x.emp, x.quem, x.status, x.valor !== null ? P.brl(x.valor, 2) : ""].filter(Boolean).join(" · "), tab: "prox" }))]),
      ...M.agenda.map(v => ({ t: `${v.tipo} ${v.voo || v.res}`, s: [v.de && v.de + " → " + v.para, v.op, v.res, v.quem, v.ini ? P.dmy(v.ini) : ""].filter(Boolean).join(" · "), tab: "prox" })), ...M.saldos.map(s => ({ t: s.prog, s: `${s.tit} · ${s.saldo === null ? "saldo a informar" : P.fmt(s.saldo) + " pts"}`, tab: "pts" })), ...M.clubes.map(c => ({ t: c.prog + " " + c.clube, s: c.tit + " · " + c.mod, tab: "clubes" })),
      ...[...new Map(M.cartoes.map(c => [c.cartao + c.prog, c])).values()].map(c => ({ t: c.cartao, s: c.prog + " · " + c.regra, tab: "cart" })), ...M.benef.map(b => ({ t: b.nome, s: [b.tipo, b.aps.join(" "), b.onde].join(" · "), tab: "prox" })), ...M.dicas.map(d => ({ t: d.prog + ": " + d.tipo, s: d.txt, tab: raw.perfil === "familia" ? "calc" : "pts" })), ...M.feitas.filter(v => v.valor).slice(-500).map(v => ({ t: v.det || v.viagem, s: `${v.viagem} · ${P.brl(v.valor, 2)}`, tab: "feitas" }))]);

    /* Comparar preços: o mesmo produto em várias moedas, com as taxas da melhor forma de pagar. Preços só neste aparelho */
    const PRC = "paineis_via_precos", moedasPreco = t => { const cs = t ? [...new Set([...lugar(t).cods, ...moedasLocais(t).map(m => m.cod)])] : []; return cs.length ? cs : t && ehIntl(t) ? ["USD"] : ["BRL", "USD"]; };
    // Países e fronteiras citados nos alertas de passagens vêm primeiro na lista de destinos
    const destsL = () => { const op = new Set(M.alertas.flatMap(a => { const l = lugarA(a.dest); return l.f.concat(l.p); })), td = FRONT.concat(LUGS), ord = xs => xs.sort((a, b) => a.n.localeCompare(b.n, "pt-BR")); return [["Das oportunidades", ord(td.filter(x => op.has(x)))], ["Outros destinos", ord(td.filter(x => !op.has(x)))]]; };
    const precosEm = (el, t0) => {
      const vs = M.trips.filter(temCambio); let t = t0 || vs[0] || null; const G = lerLS(PRC, {}), ab = new Set();
      const st = () => { const k = t ? t.title : "-"; return G[k] = { v: {}, mais: [], ...G[k] }; }, guarda = () => gravaLS(PRC, G);
      const moe = c => M.moedas.find(m => m.cod === c), nomeM = c => c === "BRL" ? "Real" : moe(c) ? moe(c).nome : c, simb = c => c === "BRL" ? "R$" : c, com = (c, v) => { const m = moe(c); return c === "BRL" ? v : v * (m.r < 0.1 && m.u ? 1 / m.u : m.r); };
      const codigosM = () => { const k = [...new Set(moedasPreco(t).concat(st().mais))].filter(c => c === "BRL" || moe(c)); return k.length ? k : ["USD"]; }, rs = x => "R$ " + P.fmt(x, 2);
      const opcoes = (c, txt) => c === "BRL" ? [{ f: { nome: "Pix ou dinheiro em reais" }, c: { n: P.din(txt), pct: 0 } }] : pagarEm(null, t)(c, txt).sort((a, b) => !!a.c.est - !!b.c.est || a.c.n - b.c.n);
      const lista = () => { const S = st(), xs = codigosM().filter(c => P.din(S.v[c]) > 0).map(c => { const v = P.din(S.v[c]), o = opcoes(c, S.v[c]); return { c, v, o, m: o[0], com: com(c, v) }; }).filter(x => x.m).sort((a, b) => a.m.c.n - b.m.c.n), cx = el.querySelector("[data-res]");
        if (!xs.length) { cx.innerHTML = '<p class="empty">Digite o preço da etiqueta em cada moeda. Deixe vazio o que a loja não oferece.</p>'; return; }
        const w = xs[0], s = xs[1], ap = x => (x.c === "BRL" ? "" : "≈ ") + rs(x.m.c.n), etq = x => `${simb(x.c)} ${P.fmt(x.v, x.v % 1 ? 2 : 0)}`, seg = w.o.find(o => o !== w.m && !o.c.est), dif = s ? s.m.c.n - w.m.c.n : 0, emp = s && dif / s.m.c.n < 0.01;
        const barato = xs.slice().sort((a, b) => a.com - b.com)[0], taxa = x => x.m.c.pct > 0.05 ? `as taxas somam ${P.fmt(x.m.c.pct, 1)}%` : "não há taxa a somar";
        const pq = !s ? `Só há um preço. ${w.c === "BRL" ? "" : `Pelo câmbio do dia seriam ${rs(w.com)}, e ${taxa(w)}.`}${seg ? ` Pagando com ${seg.f.nome}, sairia ${rs(seg.c.n - w.m.c.n)} a mais.` : ""}`
          : emp ? `Está quase empatado: a diferença para ${nomeM(s.c)} é de só ${rs(dif)}. As taxas são estimadas, então escolha a forma mais fácil para você.`
          : barato === w ? `Passando tudo para reais, ${nomeM(w.c)} já é o menor preço pelo câmbio do dia (${rs(w.com)}), e continua o menor depois das taxas (${taxa(w)}).`
          : `Pelo câmbio do dia, ${nomeM(barato.c)} parecia mais barato (${rs(barato.com)}), mas ali ${taxa(barato)}. Em ${nomeM(w.c)}, ${taxa(w)}. No fim, ${nomeM(w.c)} sai por menos.`;
        cx.innerHTML = `<div class="saia"><span class="small muted" style="display:block">🏆 ${emp ? "Quase empatado, com leve vantagem" : s ? "Melhor escolha" : "Quanto sai"}</span><b>${P.esc(etq(w))}</b> com ${P.esc(w.m.f.nome)}<span style="display:block">Sai por <b>${ap(w)}</b></span>${s && !emp ? `<span style="display:block">Economia de <b>${rs(dif)}</b> contra a segunda opção</span>` : ""}</div>
          <p style="margin:8px 0"><b>Por quê?</b> ${P.esc(pq)}</p>
          ${xs.map((x, i) => `<details class="sala" data-op="${x.c}" ${ab.has(x.c) ? "open" : ""}><summary><span class="res"><b>${i + 1}º ${P.esc(nomeM(x.c))}</b><span class="small muted">${P.esc(etq(x))} com ${P.esc(x.m.f.nome)}</span>${i ? `<span class="small muted">${rs(x.m.c.n - w.m.c.n)} a mais (${P.fmt((x.m.c.n / w.m.c.n - 1) * 100, 1)}%)</span>` : ""}</span><b style="flex:none">${ap(x)}</b></summary><div class="cx">${x.o.slice(0, 6).map(o => `<div class="itv lin" style="justify-content:space-between"><span>${P.esc(o.f.nome)}${o.c.est ? '<span class="small muted" style="display:block">sem a cotação da loja</span>' : ""}</span><b>${x.c === "BRL" ? "" : "≈ "}${rs(o.c.n)}</b></div>`).join("")}${x.c === "BRL" ? '<p class="small muted">Fora do Brasil, cartão cobrado em reais pode ter IOF e câmbio da máquina. Prefira Pix ou dinheiro.</p>' : `<div class="filters"><button type="button" class="small" data-aj="${x.c}">Ajustar taxas e cotação da loja</button></div>`}</div></details>`).join("")}`;
        cx.querySelectorAll("details.sala").forEach(d => d.ontoggle = () => d.open ? ab.add(d.dataset.op) : ab.delete(d.dataset.op));
        cx.querySelectorAll("[data-aj]").forEach(b => b.onclick = () => { gravaLS(PG, { ...lerLS(PG, {}), c: b.dataset.aj, v: st().v[b.dataset.aj] }); abrePagar(t); }); };
      const tela = () => { const S = st(), cs = codigosM(), ad = ["BRL", ...M.moedas.filter(m => m.todas || t && moedasLocais(t).includes(m)).map(m => m.cod)].filter(c => !cs.includes(c)), ou = M.moedas.filter(m => !cs.includes(m.cod) && !ad.includes(m.cod)), semC = moedasPreco(t).filter(c => c !== "BRL" && !moe(c)), td = FRONT.concat(LUGS), avulso = t && !vs.includes(t);
        el.innerHTML = `<p class="sub">Preço do mesmo produto em cada moeda. O app passa tudo para reais, com as taxas, e mostra o melhor.</p>
          ${!t0 && vs.length > 1 ? `<div class="filters" role="group" aria-label="Viagem">${vs.map((x, i) => `<button type="button" class="chip small" data-tv="${i}" aria-pressed="${x === t}">${cena(x)[1]} ${P.esc(x.nome)}</button>`).join("")}</div>` : ""}
          ${!t0 ? `<label class="small" style="display:block;margin:8px 0">Outro destino<select data-dl style="display:block;width:100%;margin-top:4px"><option value="">Escolha para montar as moedas</option>${destsL().map(([g, xs]) => xs.length ? `<optgroup label="${g}">${xs.map(x => `<option value="${td.indexOf(x)}" ${avulso && t.nome === x.n ? "selected" : ""}>${P.esc(x.n)}</option>`).join("")}</optgroup>` : "").join("")}</select></label>` : ""}
          ${t ? `<p class="small muted">Moedas prováveis em ${P.esc(t.nome)}${lugar(t).f.length ? ", com as dos vizinhos" : ""}.</p>` : ""}${t && ehIntl(t) && !lugar(t).cods.length ? '<div class="aviso small">Não reconheci o país desta viagem. Escolha a moeda em "Outra moeda".</div>' : ""}${semC.length ? `<div class="aviso small">Sem cotação agora: ${P.esc(semC.join(", "))}. Toque em "Atualizar agora".</div>` : ""}
          <form class="formb">${cs.map(c => `<label>${P.esc(nomeM(c))} (${simb(c)})<input inputmode="decimal" data-pv="${c}" value="${P.esc(S.v[c] || "")}" placeholder="0"></label>`).join("")}</form>
          <div class="filters" style="margin:8px 0">${ad.map(c => `<button type="button" class="small" data-ad="${c}">+ ${c === "BRL" ? "Preço no Brasil (R$)" : P.esc(nomeM(c))}</button>`).join("")}${ou.length ? `<select data-om aria-label="Outra moeda"><option value="">+ Outra moeda</option>${ou.map(m => `<option value="${m.cod}">${P.esc(m.nome)}</option>`).join("")}</select>` : ""}<button type="button" class="small" data-lp>Limpar</button></div>
          <div data-res aria-live="polite"></div>
          <p class="small muted">≈ é estimativa: câmbio comercial da última leitura, mais spread e IOF da aba Formas de pagamento. Não inclui imposto da alfândega.</p>${cotaH(t)}`;
        el.querySelector("form").onsubmit = e => e.preventDefault(); el.querySelectorAll("[data-pv]").forEach(i => i.oninput = () => { st().v[i.dataset.pv] = i.value.trim(); guarda(); lista(); });
        const poe = c => { st().mais.push(c); guarda(); tela(); el.querySelector(`[data-pv="${c}"]`).focus(); }, om = el.querySelector("[data-om]"), dl = el.querySelector("[data-dl]"); if (om) om.onchange = () => om.value && poe(om.value);
        if (dl) dl.onchange = () => { const x = td[+dl.value]; t = dl.value === "" ? vs[0] || null : viagemL(x.n, { f: FRONT.includes(x) ? [x] : [], p: LUGS.includes(x) ? [x] : [], cods: x.m }); tela(); };
        el.querySelectorAll("[data-tv]").forEach(b => b.onclick = () => { t = vs[+b.dataset.tv]; tela(); }); el.querySelectorAll("[data-ad]").forEach(b => b.onclick = () => poe(b.dataset.ad));
        el.querySelector("[data-lp]").onclick = () => { G[t ? t.title : "-"] = { v: {}, mais: [] }; guarda(); tela(); }; lista(); };
      if (!M.formas.length || !moe("USD")) { el.innerHTML = '<p class="empty">As cotações chegam na próxima leitura. Toque em "Atualizar agora".</p>'; return; } tela(); };
    const calcGeral = (el, t) => { const sim = !!sessionStorage.getItem("via_sim") && !t;
      el.innerHTML = `<details class="card recolhe" data-cc="mil" ${sim ? "open" : ""}><summary><span><b>✈️ Milhas</b><small>Simular transferência e compra de pontos</small></span></summary><div data-mil></div></details><details class="card recolhe" data-cc="cam" ${t ? "open" : ""}><summary><span><b>💱 Câmbio</b><small>${t ? "Qual moeda compensa em " + P.esc(t.nome) : "O mesmo produto em várias moedas: qual compensa"}</small></span></summary><div data-cam></div></details>`;
      calculadora(el.querySelector("[data-mil]")); precosEm(el.querySelector("[data-cam]"), t); };
    const abreCalc = t => precosEm(P.janela("💱 Comparar preços" + (t ? " · " + t.nome : ""), "<div data-cg></div>").querySelector("[data-cg]"), t);

    /* ---------- v45: modo Simples (escolha deste aparelho) ---------- */
    const fam = raw.perfil === "familia", EXTRAS = [["pts", "⭐", "Pontos e milhas", pontos], ["cart", "💳", "Cartões e VIP", cartoesT], ["opp", "🔥", "Ofertas", oportunidades], ["calc", "🧮", "Calculadora", el => calcGeral(el)], ["feitas", "🗺️", "Economia e histórico", historicoViagens]].filter(x => fam ? ["opp", "calc"].includes(x[0]) : x[0] !== "calc");
    const usoAt = () => fam || lerLS("via_modo", "completo") === "simples" ? "simples" : "completo", ligados = () => lerLS("via_extras", []).map(x => x === "clubes" ? "pts" : x);
    P.familia = fam; P.modoUso = fam ? null : { at: usoAt, usa: m => { gravaLS("via_modo", m); P.redesenha(); window.scrollTo(0, 0); } };
    document.documentElement.dataset.uso = usoAt(); document.documentElement.dataset.perfil = fam ? "familia" : "";
    const APN = { CGH: "Congonhas", GRU: "Guarulhos", VCP: "Viracopos, em Campinas", IGU: "Foz do Iguaçu", POA: "Porto Alegre", MCO: "Orlando", ORD: "Chicago", IAD: "Washington", FEN: "Fernando de Noronha", REC: "Recife", SSA: "Salvador", GIG: "Galeão, no Rio", SDU: "Santos Dumont, no Rio", BSB: "Brasília", CNF: "Confins", CWB: "Curitiba", FLN: "Florianópolis", NVT: "Navegantes", PNZ: "Petrolina" }, apn = a => APN[a] || a;
    const X = {}, linhaS = (ic, t, s, at) => `<button type="button" class="ls" ${at}><span aria-hidden="true">${ic}</span><span><b>${P.esc(t)}</b>${s ? `<small>${P.esc(s)}</small>` : ""}</span></button>`;
    const prontoX = () => { if (!X.vip) proximas(document.createElement("div"), X); return X; };
    const avisosDe = t => [...noitesSem(t).map(n => "Sem hotel: " + noiteTxt(n)), ...(fam ? [] : docsV(t).map(x => x.s)), ...prontoX().calc().filter(x => x.t === t && x.items.length).flatMap(x => [...x.naoPagas.map(i => "Ainda não pago: " + i.item), ...x.adds.map(a => "Pendente: " + a.item), ...x.sug.map(g => "Ainda não há nada para: " + g.c)]), ...X.alertasVoo(t).map(a => a.s)];
    const abreAvisos = t => { const xs = avisosDe(t); P.janela("🔔 Avisos · " + t.nome, xs.map(x => `<p class="aviso">${P.esc(x)}</p>`).join("") || '<p class="empty">Nada pedindo atenção.</p>'); };
    const comuns = (t, i) => { const n = avisosDe(t).length, tf = tarefas(t), temVoo = trajetos(t).length; return [temVoo && linhaS("🛋️", "O que posso usar", "Sala VIP, comida, massagem", `data-s="vip" data-t="${i}"`), linhaS("🧳", "O que levar", tf.length ? `${tf.filter(x => x.extra.ok).length} de ${tf.length} prontos` : "Sua lista de mala", `data-s="lista" data-t="${i}"`), temCambio(t) && linhaS("💱", "Moedas", moedasDe(t).map(m => m.nome).join(", "), `data-s="moe" data-t="${i}"`), M.formas.length && temCambio(t) && linhaS("🧾", "Como pagar", "Cartão, Pix ou dinheiro: o que sai mais barato", `data-s="pag" data-t="${i}"`), linhaS("🔔", n ? (n === 1 ? "1 aviso" : n + " avisos") : "Nenhum aviso", n ? "Toque para ver" : "", `data-s="av" data-t="${i}"`)].filter(Boolean).join(""); };
    const acoesS = el => el.addEventListener("click", ev => { const b = ev.target.closest("[data-s]"); if (!b) return; const t = M.trips[+b.dataset.t], a = b.dataset.s;
      if (a === "ingr") return abreQR(t, M.agenda.find(v => v.tk === norm(t.title) && v.tipo === "ingresso" && v.ini && fimR(v) > Date.now()) || { tipo: "ingresso" });
      if (a === "cod") return abreQR(t, b.dataset.v === undefined ? null : M.agenda[+b.dataset.v]); if (a === "lista") return abreLista(t); if (a === "moe") return abreMoedas(t); if (a === "pag") return abrePagar(t); if (a === "av") return abreAvisos(t);
      if (a === "docs") return abreDocsM();
      if (a === "abre") { sessionStorage.setItem("via_s", t.title); return P.irPara("prox"); }
      if (a === "volta") { sessionStorage.removeItem("via_s"); return P.irPara("prox"); }
      if (a === "custo") { const c = prontoX().calc().find(x => x.t === t); P.janela("💰 " + t.nome, c.items.filter(x => !x.fora).map(x => `<div class="itv lin" style="justify-content:space-between"><span>${P.esc(x.item)}<span class="small muted" style="display:block">${P.esc([x.emp, x.status].filter(Boolean).join(" · "))}</span></span><b>${x.vR !== null ? P.brl(x.vR, 2) : x.receber ? "a receber " + P.brl(x.receber, 2) : "sem valor"}</b></div>`).join("") + `<div class="itv lin" style="justify-content:space-between"><b>Total</b><b>${P.brl(c.total, 2)}</b></div>`); return; }
      if (a === "vip" || a === "cal" || a === "traj") { const d = document.createElement("dialog"); d.className = "modalEmp"; d.onclick = e => { if (e.target === d || e.target.closest("[data-fecha]")) d.close(); }; const tj0 = localStorage.getItem("paineis_via_traj"); d.addEventListener("close", () => { d.remove(); if (a !== "vip" && localStorage.getItem("paineis_via_traj") !== tj0) P.redesenha(); }); document.body.appendChild(d); prontoX()[a === "traj" ? "cal" : a](d, t); const pp = a === "traj" && d.querySelector('details[data-k="pp"]'); if (pp) { pp.open = true; pp.scrollIntoView({ block: "center" }); } } });
    const quandoS = d => { const n = days(dia0(d)); return n < 0 ? "Em andamento" : n === 0 ? "É hoje" : n === 1 ? "É amanhã" : `Faltam <b>${n} dias</b>`; };
    const falhasS = () => (raw.falhas || []).length ? `<div class="aviso" role="status">Parte dos dados não chegou: ${P.esc(raw.falhas.join(", "))}. Avise quem cuida da planilha.</div>` : "";
    /* Pontos do clima: origem e destino do trecho que falta, mais parada longa no meio */
    const ponto = (k, n, m, d, hora) => { const a = APOS[k]; return { k, n, m, s: ymd(d), h: hora ? d.getHours() : null, hm: hm(d), ...(a ? { lo: a[0], la: a[1] } : {}) }; };
    const climaV = x => { const u = x.vs[x.vs.length - 1], ps = [ponto(x.vs[0].de, apn(x.vs[0].de), "Embarque", x.vs[0].ini, true)]; x.vs.forEach((v, i) => { const s = x.vs[i + 1]; if (s && v.fim && s.ini - v.fim > 288e5) ps.push(ponto(v.para, apn(v.para), "Parada", v.fim, true)); }); ps.push(ponto(u.para, apn(u.para), "Chegada", u.fim || u.ini, !!u.fim));
      return ps.filter((p, i) => p.s >= ymd(new Date()) || i === ps.length - 1); };
    const climaE = t => { const e = estrada(t); if (!e) return ""; const c = CID.concat(EXT).find(x => x[0].test(t.nome)); if (!c) return ""; const ida = +e.ida.che > Date.now(), x = ida ? e.ida : e.volta, d = ida ? x.che : x.sai, L = { k: "cid-" + norm(c[1]), n: c[1], m: ida ? "Chegada" : "Saída", s: ymd(d), h: d.getHours(), hm: hm(d), lo: c[2], la: c[3] }, S = ponto("SAO", "São Paulo", ida ? "Saída" : "Chegada", (ida ? x.sai : x.che) || d, !!(ida ? x.sai : x.che));
      return clBox(fam ? [L] : ida ? [S, L] : [L, S]); };
    const climas = xs => [...new Map(xs.map(climaV).reverse().map(ps => [ps.map(p => p.k + p.s).join(), ps])).values()].reverse().map(clBox).join("");
    // A tela Hoje acompanha a viagem: quando um voo sai ou pousa, ou vira o dia, redesenha sozinha
    const fase = () => ymd(new Date()) + M.agenda.filter(v => v.ini && +v.ini < Date.now()).length + "-" + M.agenda.filter(v => v.fim && +v.fim < Date.now()).length; let fase0 = fase();
    tick = () => { const h = root.querySelector(".heroi"); if (!h || !h.offsetParent || document.visibilityState !== "visible" || document.querySelector("dialog[open]")) return; if (fase() !== fase0) { fase0 = fase(); return P.redesenha(); } clBusca(root); };
    /* Próxima viagem em destaque no Hoje; sem viagem marcada, sugere o próximo passo */
    const bS = (a, i, l) => `<button type="button" data-s="${a}" data-t="${i}">${l}</button>`;
    // Botões do quadro: todos iguais, ícone em cima e nome embaixo
    const acoesH = (t, i) => { const v = trajetos(t).length, e = !v && estrada(t), xs = [["cod", "🎫", "Reservas e QR"], ["cal", "📅", "Calendário"], (v || e) && ["traj", "⏱️", "Trajetos"], v && ["vip", "🛋️", "Salas VIP"], ["lista", "🧳", "Lista"], ["abre", "🗺️", "Ver viagem"]].filter(Boolean); return `<div class="acoes ${xs.length === 4 ? "q4" : ""}">${xs.map(x => bS(x[0], i, `<span aria-hidden="true">${x[1]}</span>${x[2]}`)).join("")}</div>`; };
    const heroiV = p => { const t = p.t, i = p.i, ts = trajetos(t).filter(x => x.vs.some(v => +(v.fim || v.ini) > Date.now())).sort((a, b) => a.vs[0].ini - b.vs[0].ini), pr = ts[0], gr = new Map(); if (pr) ts.filter(x => x.sent === pr.sent).forEach(x => { const v = x.vs[0], k = +v.ini + v.de + +chegarAp(x, v) + "|" + +x.vs[x.vs.length - 1].fim; gr.set(k, (gr.get(k) || []).concat(x)); }); const vz = [...gr.values()];
      return `<section class="heroi">${fundoV(t)}<div class="hcab">${capaV(t)}<div><p class="small" style="margin:0">${+p.ini > Date.now() ? "Próxima viagem" : "Viagem em andamento"}</p><h2>${P.esc(t.nome)}</h2><p>${quandoS(p.ini)}</p></div></div>
        ${vz.map(g => { const x = g[0], v = x.vs.find(y => +y.ini > Date.now()) || x.vs[x.vs.length - 1], pi = pernaV(t, v, "ir"), ch = pi && +pi.ch > Date.now() - 36e5 * 4 && +v.ini > Date.now() ? pi.ch : null, s = ch && pi.sai, sv = /volta/i.test(x.sent) ? "↩️ Volta" : "🛫 Ida"; return `<p>${+v.ini < Date.now() ? sv + ", em voo. Saiu" : v === x.vs[0] ? sv : sv + ", próximo voo"} em <b>${dma(v.ini)}</b>, às <b>${hm(v.ini)}</b>, de ${P.esc(apn(v.de))}${ts.length > 1 ? `<span class="small" style="display:block">${P.esc(g.map(y => y.quem).join(", ").replace(/ e /g, ", ").replace(/, ([^,]*)$/, " e $1"))}</span>` : ""}</p>${ch ? `<p class="small">Estar no aeroporto às <b>${hd(ch, v.ini)}</b>${s ? ` · sair ${pi.OP[pi.o][2]} às <b>${hd(s, ch)}</b>` : ""}</p>` : ""}${chegaH(t, x, false)}`; }).join("") || `<p>${+p.ini > Date.now() ? `Começa em <b>${dma(p.ini)}</b>. ` : ""}${trajetos(t).length || estrada(t) ? "" : "Sem voo cadastrado."}</p>${estradaH(t, false)}${climaE(t)}`}${climas(vz.map(g => g[0]))}
        ${acoesH(t, i)}</section>`; };
    const avisosP = t => { const tf = tarefas(t).filter(y => !y.extra.ok), xs = avisosDe(t).concat(tf.length ? [`Lista: falta ${tf.slice(0, 3).map(x => x.desc).join(", ")}${tf.length > 3 ? ` e mais ${tf.length - 3}` : ""}`] : []);
      return xs.length ? `<details class="card recolhe"><summary><span><b>🔔 Avisos de ${P.esc(t.nome)} (${xs.length})</b><small>Só desta viagem</small></span></summary>${xs.map(x => `<div class="aviso small" style="margin:6px 0">${P.esc(x)}</div>`).join("")}</details>` : ""; };
    const semViagem = () => { const t = M.trips[0], f = M.feitas.slice().sort((a, b) => b.ano * 12 + b.mes - a.ano * 12 - a.mes)[0], hj = dia0(new Date());
      const of = M.alertas.filter(a => a.d && days(a.d) >= -15 && a.pag && /EMITIR/i.test(a.rec) && !/expirad|encerrad/i.test(a.rec) && !(janela(a.per) && janela(a.per).fim < hj)).map(a => ({ a, c: custoDe(a) })).filter(x => x.c.v && !x.c.semTaxa && x.c.v < x.a.pag).sort((x, y) => x.c.v / x.a.pag - y.c.v / y.a.pag).slice(0, 3);
      return `<section class="heroi">${t ? fundoV(t) : ""}<div class="hcab">${t ? capaV(t) : '<span style="font-size:48px" aria-hidden="true">🧳</span>'}<div>${t ? `<p class="small" style="margin:0">Próxima viagem, ainda sem datas</p><h2>${P.esc(t.nome)}</h2><p>${P.MES[t.m]}/${t.y}</p>` : `<h2>Nenhuma viagem marcada</h2>${f ? `<p>A última foi ${P.esc(f.viagem)}.</p>` : ""}`}</div></div><p>${t ? "Ainda sem datas na agenda. Se a passagem não foi comprada, veja se há uma boa oferta." : "Que tal escolher o próximo destino?"}</p><div class="filters">${t ? bS("abre", 0, "Ver viagem") : ""}<button type="button" data-ir="pass">🔥 Ver passagens</button><button type="button" data-ir="hist">📈 Histórico de preços</button></div></section>
        ${of.length ? `<section class="card"><h2>Boas emissões dos últimos 15 dias</h2><p class="sub">Maior economia contra o preço pagante do dia. Confira a disponibilidade antes de transferir pontos.</p>${of.map(({ a, c }) => `<div class="itv lin" style="justify-content:space-between"><span>${P.esc(a.orig)} → ${P.esc(a.dest)}<span class="small muted" style="display:block">${P.esc([a.prog, a.per, "alerta de " + P.dm(a.d)].filter(Boolean).join(" · "))}</span></span><b style="text-align:right">${P.brl(c.v)}<span class="small muted" style="display:block">pagante ${P.brl(a.pag)}</span></b></div>`).join("")}</section>` : ""}`; };
    function hojeS(el) {
      const vs = M.trips.map((t, i) => ({ t, i, ini: inicioV(t), fim: fimV(t) })).filter(x => x.ini && days(dia0(x.fim || x.ini)) >= 0).sort((a, b) => a.ini - b.ini), p = vs[0];
      if (!p) { el.innerHTML = `${falhasS()}<section class="card" style="text-align:center;padding:28px 16px"><div style="font-size:44px" aria-hidden="true">🧳</div><h2>Nenhuma viagem marcada</h2><p>Quando uma viagem for cadastrada, ela aparece aqui.</p></section>`; return; }
      const tr = trajetos(p.t).filter(x => x.vs.some(v => +(v.fim || v.ini) > Date.now())).sort((a, b) => a.vs[0].ini - b.vs[0].ini)[0], v = tr && (tr.vs.find(v => +v.ini > Date.now()) || tr.vs[tr.vs.length - 1]);
      el.innerHTML = `${falhasS()}<section class="heroi">${fundoV(p.t)}<div class="hcab">${capaV(p.t)}<div><h2>${P.esc(p.t.nome)}</h2><p>${quandoS(p.ini)}</p></div></div>${v ? `<p>${/volta/i.test(tr.sent) ? "Volta" : "Voo"} em <b>${dma(v.ini)}</b>, às <b>${hm(v.ini)}</b><br>Saindo de ${P.esc(apn(v.de))}</p>${v === tr.vs[0] ? `<p>Chegue ao aeroporto às <b>${hm(chegarAp(tr, v))}</b>${dia0(chegarAp(tr, v)) < dia0(v.ini) ? " de " + dma(chegarAp(tr, v)) : ""}</p>` : ""}` : `<p>Começa em <b>${dma(p.ini)}</b></p>${estradaH(p.t)}`}${tr ? (g => g && g.sai && v === tr.vs[0] ? `<p>Saia ${g.OP[g.o][2]} às <b>${hd(g.sai, g.ch)}</b></p>` : "")(pernaV(p.t, tr.vs[0], "ir")) + chegaH(p.t, tr) + climas([tr]) : climaE(p.t)}</section>
        <div class="lss">${linhaS("🎫", "Reservas e QR code", "Códigos da viagem", `data-s="cod" data-t="${p.i}"`)}${linhaS("🎟️", "Ingressos", "Parques e passeios", `data-s="ingr" data-t="${p.i}"`)}${linhaS("🛂", "Documentos", "Passaporte, visto e seguro", `data-s="docs" data-t="${p.i}"`)}${trajetos(p.t).length || estrada(p.t) ? linhaS("🚪", "Horários porta a porta", "De casa ao hotel e a volta", `data-s="cal" data-t="${p.i}"`) : ""}${comuns(p.t, p.i)}${linhaS("📋", "Ver a viagem completa", "", `data-s="abre" data-t="${p.i}"`)}</div>`; acoesS(el); clBusca(el);
    }
    function proxS(el) {
      const ab = sessionStorage.getItem("via_s"), i = M.trips.findIndex(t => t.title === ab), t = M.trips[i];
      if (!t) { el.innerHTML = `${falhasS()}<div class="lss">${M.trips.map((t, i) => { const d = inicioV(t); return linhaS(cena(t)[1], t.nome, d ? (n => `${dma(d)} · ${n < 0 ? "em andamento" : n === 0 ? "é hoje" : n === 1 ? "é amanhã" : "faltam " + n + " dias"}`)(days(dia0(d))) : `${P.MES[t.m]}/${t.y}`, `data-s="abre" data-t="${i}"`); }).join("") || '<p class="empty">Nenhuma viagem marcada.</p>'}</div>`; return acoesS(el); }
      const IC = { hospedagem: ["🏨", "Hotel"], carro: ["🚗", "Carro"], estacionamento: ["🅿️", "Estacionamento"], ingresso: ["🎟️", "Ingresso"] }, c = prontoX().calc().find(x => x.t === t);
      const voos = trajetos(t).flatMap(tr => tr.vs.map((v, k) => ({ d: v.ini, h: linhaS("✈️", `${/volta/i.test(tr.sent) ? "Volta" : /ida/i.test(tr.sent) ? "Ida" : "Voo"}, ${dma(v.ini)} às ${hm(v.ini)}`, `De ${apn(v.de)} para ${apn(v.para)}. ${k ? "Conexão" : "Chegue às " + hm(chegarAp(tr, v)) + (dia0(chegarAp(tr, v)) < dia0(v.ini) ? " de " + dma(chegarAp(tr, v)) : "")}${new Set(trajetos(t).map(x => x.quem)).size > 1 ? " · " + tr.quem : ""}`, `data-s="cod" data-t="${i}" data-v="${M.agenda.indexOf(v)}"`) })));
      const outros = M.agenda.filter(v => v.tk === norm(t.title) && v.tipo !== "voo" && v.ini).map(v => ({ d: v.ini, h: linhaS((IC[v.tipo] || ["📌"])[0], v.op || (IC[v.tipo] || [0, v.tipo])[1], `${(IC[v.tipo] || [0, v.tipo])[1]}, de ${dma(v.ini)}${v.fim ? " a " + dma(v.fim) : ""}`, `data-s="cod" data-t="${i}" data-v="${M.agenda.indexOf(v)}"`) }));
      el.innerHTML = `<div class="lin" style="margin:12px 0"><button type="button" data-s="volta" data-t="${i}">← Viagens</button><h2 style="margin:0;font-size:22px">${P.esc(t.nome)}</h2></div><div class="lss">${voos.concat(outros).sort((a, b) => a.d - b.d).map(x => x.h).join("") || '<p class="empty">Voos e reservas ainda não cadastrados.</p>'}${comuns(t, i)}${linhaS("📅", "Calendário", "Dias e horários", `data-s="cal" data-t="${i}"`)}${c && c.items.length ? linhaS("💰", "Quanto custou", P.brl(c.total, 2), `data-s="custo" data-t="${i}"`) : ""}</div>`; acoesS(el);
    }
    function opcoesS(el) {
      const on = new Set(ligados());
      el.innerHTML = `<h2>${fam ? "Ligue só o que quiser" : "Como quer usar?"}</h2>${fam ? "" : `<div class="lss">${linhaS("🙂", "Simples", "Só o essencial, com letra grande", 'data-u="simples" aria-pressed="true"')}${linhaS("🚀", "Completo", "Tudo, com todos os detalhes", 'data-u="completo" aria-pressed="false"')}</div><h2>Ou ligue só o que quiser</h2>`}
        <div class="lss">${EXTRAS.map(x => `<label class="ls"><span aria-hidden="true">${x[1]}</span><span><b>${x[2]}</b></span><input type="checkbox" role="switch" class="sw" data-e="${x[0]}" ${on.has(x[0]) ? "checked" : ""}></label>`).join("")}</div><p class="muted">O que você ligar aparece no menu de baixo. A escolha vale só neste aparelho.</p>${fam ? '<p class="muted">As ofertas vêm da planilha principal da família, e as contas com milhas usam o milheiro de lá. Milheiro é quanto custam 1.000 pontos.</p>' : ""}`;
      el.querySelectorAll("[data-u]").forEach(b => b.onclick = () => P.modoUso.usa(b.dataset.u));
      el.querySelectorAll("[data-e]").forEach(c => c.onchange = () => { const s = new Set(ligados()); c.checked ? s.add(c.dataset.e) : s.delete(c.dataset.e); gravaLS("via_extras", [...s]); P.redesenha(); document.querySelector(`[data-e="${c.dataset.e}"]`)?.focus({ preventScroll: true }); });
    }

    hoje(null);
    // Tela que abre por dentro de outra, com o botão de voltar
    const dentro = (pai, nome, f) => el => { el.innerHTML = `<button type="button" data-volta style="margin:12px 0">‹ Voltar para ${nome}</button><div></div>`; el.firstChild.onclick = () => P.irPara(pai); f(el.lastChild); }, telaCl = { id: "clubes", label: "Clubes", ic: "🎟️", em: "pts", render: dentro("pts", "Pontos e milhas", clubes) };
    if (usoAt() === "simples") P.tabs(root, [{ id: "hoje", label: "Hoje", ic: "☀️", render: hojeS }, { id: "prox", label: "Viagens", ic: "🧳", render: proxS }, ...EXTRAS.filter(x => ligados().includes(x[0])).map(x => ({ id: x[0], label: x[2], curto: { pts: "Pontos e milhas", cart: "Cartões e VIP", opp: "Ofertas", calc: "Contas", clubes: "Clubes", feitas: "Histórico" }[x[0]], ic: x[1], render: x[3] })), ...(!fam && ligados().includes("pts") ? [telaCl] : []), { id: "opcoes", label: "Opções", ic: "⚙️", render: opcoesS }], "via");
    else P.tabs(root, [
      { id: "hoje", label: "Hoje", ic: "☀️", render: el => hoje(el) },
      { id: "prox", label: "Próximas viagens", curto: "Viagens", ic: "🧳", render: el => proximas(el) },
      { id: "pts", label: "Pontos e milhas", ic: "⭐", render: el => pontos(el) },
      { id: "cart", label: "Cartões e VIP", ic: "💳", render: el => cartoesT(el) },
      { id: "opp", label: "Ofertas", ic: "🔥", render: el => oportunidades(el) },
      telaCl,
      { id: "feitas", label: "Histórico de viagens", ic: "🗺️", em: "prox", render: dentro("prox", "Viagens", historicoViagens) }
    ], "via");

    function pontos(el) {
      const S = M.saldos;
      const tot = S.reduce((a, x) => a + (x.valor || 0), 0);
      const alertas = S.filter(x => x.venc && days(x.venc) <= 60).sort((a, b) => a.venc - b.venc);
      const pend = S.filter(x => x.saldo === null);
      const velho = S.filter(x => x.saldo !== null && (!x.atual || days(x.atual) < -30));
      const vencPill = x => {
        if (!x.venc) return /n[ãa]o vence/i.test(x.obs || "") ? '<span class="pill good">pontos normais não vencem</span>' : '<span class="pill">validade: conferir</span>';
        const n = days(x.venc);
        if (n < 0) return `<span class="pill bad">venceu ${P.dm(x.venc)}</span>`;
        if (n <= 30) return `<span class="pill bad">▲ vence em ${n} dias</span>`;
        if (n <= 60) return `<span class="pill warn">vence em ${n} dias</span>`;
        return `<span class="pill good">vence ${P.dmy(x.venc)}</span>`;
      };
      const famK = x => /esfera/i.test(x.prog) ? "Esfera" : /livelo/i.test(x.prog) ? "Livelo" : /azul/i.test(x.prog) ? "Azul Fidelidade" : /latam/i.test(x.prog) ? "LATAM Pass" : /avios|iberia|qatar|finnair|british/i.test(x.prog) ? "Avios" : x.prog;
      const porProg = {}; S.forEach(x => { if (x.saldo !== null) porProg[famK(x)] = (porProg[famK(x)] || 0) + x.valor; });
      const FAM = ["Esfera", "Livelo", "Azul Fidelidade", "LATAM Pass", "Avios"];
      const grupos = []; S.forEach(x => { const f = famK(x); let g = grupos.find(g => g.f === f); if (!g) grupos.push(g = { f, xs: [] }); g.xs.push(x); });
      const ord = f => { const i = FAM.indexOf(f); return i < 0 ? 99 : i; };
      grupos.sort((a, b) => ord(a.f) - ord(b.f));
      const conta = (x, f) => `<div class="item"><div class="t">${P.esc(f === "Avios" ? x.prog.replace(/\s*\(Avios\)/i, "") : x.tit)} <span class="muted small">${f === "Avios" ? P.esc(x.tit) : ""}</span></div>
            <div class="m">${x.saldo === null ? '<span class="pill warn">saldo a informar</span>' : `<b style="color:var(--text-primary)">${P.fmt(x.saldo)} pts</b> · ${P.brl(x.valor)}`} · ${vencPill(x)}${x.aVencer ? " · " + P.fmt(x.aVencer) + " pts a vencer" : ""}</div>
            <div class="m">${x.atual ? "Atualizado " + P.dmy(x.atual) + (days(x.atual) < -30 ? ' <span class="pill warn">desatualizado</span>' : "") : ""}</div>
            <div class="m">Meu milheiro <b>${x.cpm !== null ? P.brl(x.cpm, 2) : "—"}</b>${x.dMeu ? ` <span class="muted small">(${P.dmy(x.dMeu)})</span>` : ""} · mercado <b>${x.merc !== null ? P.brl(x.merc, 2) : "—"}</b>${x.dMerc ? ` <span class="muted small">(${P.dmy(x.dMerc)})</span>` : ""}${x.cpm && x.merc ? ` <span class="${x.cpm <= x.merc ? "up" : "down"}">(${P.pct(x.cpm / x.merc - 1, 0, true)} vs mercado)</span>` : ""}</div>
            ${x.comoMeu || x.fonteMerc || x.fonte ? `<details class="mais"><summary>Saiba mais: fonte e cálculo</summary>${x.fonte ? `<div class="m">Saldo: ${P.esc(x.fonte)}</div>` : ""}${x.comoMeu ? `<div class="m">Meu: ${P.esc(x.comoMeu)}</div>` : ""}${x.fonteMerc ? `<div class="m">Mercado: ${P.esc(x.fonteMerc)}</div>` : ""}</details>` : ""}
            ${saiba(x.obs)}</div>`;
      const resumo = g => ({ pts: g.xs.reduce((a, x) => a + (x.saldo || 0), 0), val: g.xs.reduce((a, x) => a + (x.valor || 0), 0), falta: g.xs.filter(x => x.saldo === null).length, vence: g.xs.some(x => x.venc && days(x.venc) <= 60) });
      const largo = window.matchMedia("(min-width: 1000px)").matches;
      const ds = S.map(x => x.atual).filter(Boolean), dm = S.map(x => x.dMerc).filter(Boolean), mercT = S.reduce((a, x) => a + (x.valorMerc || 0), 0);
      const linhasCpm = M.cpm.map(c => ({ ...c, x: String(c.hist || "").match(/^R\$\s*([\d.,]+)(?:\s*em\s*(\d{2}\/\d{2}\/\d{4}))?[:\s]*(.*)$/s) })).concat({ saldo: 1 });
      const totP = S.reduce((a, x) => a + (x.saldo || 0), 0);
      el.innerHTML = `<section class="card topo"><h2>${P.fmt(totP)} pontos · ${P.brlK(tot)}</h2><p class="sub">${grupos.length} programas. Valor pelo nosso milheiro.</p>${alertas.length ? `<span class="pill bad">▲ ${alertas.length} vencendo em 60 dias</span> ` : ""}${pend.length ? `<span class="pill warn">${pend.length} ${pend.length === 1 ? "saldo" : "saldos"} a informar</span>` : ""}</section>
        <div class="grade">${grupos.map((g, i) => { const r = resumo(g); return `<button type="button" class="lc" style="--c1:${corF(g.f)}" data-emp="${i}" aria-haspopup="dialog">${lcT(badge(g.f, 44), P.esc(g.f), `${P.fmt(r.pts)} pts · ${g.xs.length} ${g.xs.length === 1 ? "conta" : "contas"}</small>${r.vence ? '<small class="down">▲ pontos vencendo' : "<small>"}${r.falta ? "</small><small>saldo a informar" : ""}`, P.brlK(r.val))}</button>`; }).join("") || '<p class="empty">Nenhum programa cadastrado.</p>'}</div>
        <h3 class="tit">Ferramentas</h3><div class="grade">${lc("✈️", "#0d74ce", "Calculadora de milhas", "Simular transferência e compra de pontos", "<div data-mil></div>", 'data-cc="mil"')}
        ${lc("💰", "#d28e05", "Quanto custam 1.000 pontos", "Nosso custo e a referência para comprar", `<div style="display:flex;justify-content:flex-end">${atualizar("custo do milheiro ponderado de todos os programas (aba Parametros_CPM_e_Compras, coluna C, e colunas F, N e O de Saldos_Pontos), a partir das compras e transferências comprovadas no Drive e no Gmail")}</div>${P.table(linhasCpm, [
            { h: "Programa", f: c => c.saldo ? "<b>Saldos</b><div class=\"muted small\">todos os programas</div>" : P.esc(c.prog) },
            { h: "Nosso custo (milheiro)", n: 1, f: c => c.saldo ? `<b>${P.brl(tot, 2)}</b><div class="muted small">carteira</div><div class="muted small">${ds.length ? P.dmy(new Date(Math.max(...ds))) : "—"}</div>` : c.x ? `<b>R$ ${P.esc(c.x[1])}</b>${c.x[2] ? `<div class="muted small">${P.esc(c.x[2])}</div>` : ""}` : "—" },
            { h: "Referência", n: 1, f: c => c.saldo ? `${P.brl(mercT, 2)}<div class="muted small">mercado</div>${dm.length ? `<div class="muted small">${P.dmy(new Date(Math.max(...dm)))}</div>` : ""}` : P.brl(c.base, 2) }], { rowAttr: c => c.saldo ? 'style="background:var(--surface-2)"' : "" })}
          <details class="mais"><summary>Saiba mais: como foi calculado</summary><div class="m">Milheiro = preço de 1.000 pontos. Referência = limite para decidir compra. Nosso custo = média ponderada do que as compras de fato custaram. Carteira = saldo × meu milheiro. Mercado = saldo × milheiro de mercado.${ds.length ? " Saldo mais antigo: " + P.dmy(new Date(Math.min(...ds))) + "." : ""}</div>${M.cpm.filter(c => c.hist).map(c => `<div class="m"><b>${P.esc(c.prog)}</b>: ${P.esc(c.hist)}</div>`).join("")}</details>`)}
        ${lc("📊", "#12a594", "Histórico de saldos", "Mês anterior e mês atual", '<p class="sub">Quantos pontos havia em cada mês. O mês está escrito embaixo de cada barra.</p><div id="hs"></div>', "data-hsd")}
        ${lc("🔔", "#8e4ec6", "Vencimentos e onde está o valor", `${P.brl(tot, 2)} em ${Object.keys(porProg).length} programas`, `<div style="display:flex;justify-content:flex-end;margin-bottom:8px">${atualizar("todos os saldos, validades, milheiros, clubes e bônus por tempo de clube (todas as abas de pontos)")}</div><div class="tiles mini">
          <div class="tile"><div class="k">Vencendo em 60 dias</div><div class="v ${alertas.length ? "down" : ""}">${alertas.length}</div><div class="d">${alertas.length ? alertas.map(a => P.esc(a.prog)).join(", ") : "nenhum"}</div></div>
          ${(() => { const r = M.clubes.filter(c => c.renovD && days(c.renovD) >= 0 && days(c.renovD) <= 90); return `<div class="tile"><div class="k">Clubes renovando em 90 dias</div><div class="v ${r.some(c => days(c.renovD) <= 30) ? "down" : ""}">${r.length}</div><div class="d">${r.length ? r.map(c => P.esc(c.tit + " " + c.prog.replace(" Fidelidade", "")) + " " + P.dm(c.renovD)).join(", ") : "nenhum"}</div></div>`; })()}
          <div class="tile"><div class="k">Saldos a informar</div><div class="v">${pend.length}</div><div class="d">${velho.length ? velho.length + " com mais de 30 dias" : "demais em dia"}</div></div></div>
          <div class="duo">
            ${Object.keys(porProg).length ? '<div><h2>Onde está o valor</h2><div id="pv"></div></div>' : ""}
          </div>`, 'id="todosProg"')}
        <button type="button" class="lc" style="--c1:#d6409f" data-hist>${lcT("🎟️", "Clubes", "Assinaturas, tempo de clube e próximas cobranças")}</button></div><dialog class="modalEmp" aria-label="Dados da empresa"></dialog>`;
      calculadora(el.querySelector("[data-mil]")); el.querySelector("[data-hist]").onclick = () => P.irPara("clubes");
      const dlg = el.querySelector(".modalEmp");
      el.querySelectorAll("[data-emp]").forEach(b => b.onclick = () => { const g = grupos[+b.dataset.emp], r = resumo(g);
        dlg.innerHTML = `<div class="cab">${badge(g.f)}<h2>${P.esc(g.f)}</h2><button data-fecha aria-label="Fechar">✕</button></div>
          <p class="sub"><b style="color:var(--text-primary)">${P.fmt(r.pts)} ${g.f === "Avios" ? "Avios no total" : "pts"}</b> · ${P.brl(r.val)}${g.xs.length > 1 ? ` · ${g.xs.length} contas` : ""}</p>
          <div class="list">${g.xs.map(x => conta(x, g.f)).join("")}</div><div style="display:flex;margin-top:10px">${atualizar("saldos e validades de " + g.f + " (" + g.xs.map(x => x.prog + " " + x.tit).join(", ") + ")")}</div>`;
        dlg.querySelector("[data-fecha]").onclick = () => dlg.close(); dlg.showModal(); dlg.scrollTop = 0; });
      dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
      if (Object.keys(porProg).length) P.hbars(el.querySelector("#pv"), Object.entries(porProg).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: k, value: v, note: tot ? P.pct(v / tot, 0) : "" })), { color: "var(--series-2)" });
      const box = el.querySelector("#hs"), mk = d => d.getFullYear() * 12 + d.getMonth(), H = M.histSaldos;
      if (!H.length) { box.innerHTML = '<p class="empty">Sem atualizações registradas ainda.</p>'; return; }
      const m1 = mk(new Date()), m0 = m1 - 1, nomeM = m => P.MES[m % 12] + "/" + Math.floor(m / 12);
      const contas = Object.entries(agrupa(H, h => h.prog + "§" + h.tit)).map(([k, xs]) => { const [prog, tit] = k.split("§"); xs = xs.map((x, i) => ({ ...x, i })).sort((a, b) => a.d - b.d || a.i - b.i);
        const ult = m => xs.filter(x => mk(x.d) <= m).pop() || null; return { f: famK({ prog }), prog, tit, a: ult(m0), b: ult(m1), novo: xs.some(x => mk(x.d) === m1) }; });
      let so = null;
      const desenha = () => {
        const fams = [...new Set(contas.map(c => c.f))].sort((a, b) => ord(a) - ord(b)), vis = so ? contas.filter(c => c.f === so) : contas;
        const gs = Object.entries(agrupa(vis, c => so ? c.prog + "§" + c.tit : c.f)).map(([k, xs]) => { const s = j => xs.some(x => x[j]) ? xs.reduce((t, x) => t + (x[j] ? x[j].saldo : 0), 0) : null;
          return { xs, label: so ? (so === "Avios" ? k.split("§")[0].replace(/\s*\(Avios\)| Club| Privilege| Plus| Airways/gi, "") : k.split("§")[1]) : k.replace(" Fidelidade", "").replace(" Pass", ""), vals: [s("a"), s("b")], color: (FAMCOR[xs[0].f] || [0, "var(--series-1)"])[1], marca: [xs.some(x => !x.a) && xs.some(x => x.a), xs.some(x => !x.novo)] }; }).sort((a, b) => (b.vals[1] || 0) - (a.vals[1] || 0));
        box.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">${[null, ...fams].map(f => `<button class="btn small" data-fam="${f || ""}" style="display:inline-flex;align-items:center;gap:6px;${so === f ? "background:var(--accent);border-color:var(--accent);color:var(--on-accent)" : ""}">${f ? badge(f, 20) : ""}${f ? P.esc(f) : "Todos"}</button>`).join("")}</div><div id="hsg"></div>
          ${gs.some(g => g.marca[0] || g.marca[1]) ? `<p class="muted small">* ${gs.some(g => g.marca[0]) ? "Mês anterior parcial: faltava o saldo de alguma conta (" + P.esc(vis.filter(c => !c.a).map(c => c.prog.replace(" Fidelidade", "") + " " + c.tit).join(", ")) + "). " : ""}${gs.some(g => g.marca[1]) ? "Sem leitura neste mês: vale o último saldo conhecido (" + P.esc(vis.filter(c => !c.novo).map(c => c.prog.replace(" Fidelidade", "") + " " + c.tit).join(", ")) + ")." : ""}</p>` : ""}
          <p class="muted small">Último saldo conhecido no fim de cada mês. s/d = sem dado. Toque num programa para ver as contas separadas.</p>`;
        barrasG(box.querySelector("#hsg"), gs, [{ name: nomeM(m0), color: "var(--series-1)", legenda: "var(--text-secondary)", alpha: 0.4 }, { name: nomeM(m1) + " (atual)", color: "var(--series-1)", legenda: "var(--text-primary)" }], { inicio: 1, meses: [P.MES[m0 % 12], P.MES[m1 % 12]], label: "Saldos: mês anterior e mês atual" });
        box.querySelectorAll("[data-fam]").forEach(b => b.onclick = () => { so = b.dataset.fam || null; desenha(); });
      };
      const hd1 = el.querySelector("[data-hsd]"); hd1.ontoggle = () => { if (hd1.open && !box.innerHTML) desenha(); };
    }

    function clubes(el) {
      el.innerHTML = `${M.clubes.length ? `<section class="card"><h2 style="display:flex;align-items:center;gap:10px">${icone("cracha")}Clubes e assinaturas${atualizar("clubes e assinaturas (aba Clubes) e o bônus por tempo de Clube Azul usado no ano (aba Bonus_Tempo_Clube)")}</h2><p class="sub">Aba "Clubes". O tempo de clube conta desde a adesão contínua; trocar de plano não zera.</p>
          ${Object.entries(agrupa(M.clubes, c => famDe(c.prog))).sort((a, b) => ["Azul Fidelidade", "Livelo", "LATAM Pass", "Esfera"].indexOf(a[0]) - ["Azul Fidelidade", "Livelo", "LATAM Pass", "Esfera"].indexOf(b[0])).map(([f, cs]) => { const co = cs.map(c => ({ c, k: cobranca(c) })).filter(x => x.k), px = co.filter(x => x.k.d).sort((a, b) => a.k.d - b.k.d)[0]; return `<details class="viagem"><summary><span class="lin">${badge(f, 30)}<span><b>Clube ${P.esc(f.replace(" Fidelidade", "").replace(" Pass", ""))}</b>${co.map(x => `<span class="small muted" style="display:block">${P.esc(x.c.tit)}: ${P.brl(x.k.valor, 2)}${x.k.anual ? " por ano" : "/mês"}</span>`).join("") || '<span class="small muted" style="display:block">sem mensalidade informada</span>'}</span></span><span class="small" style="text-align:right"><span class="muted">próxima cobrança</span><br><b>${px ? (px.k.est ? "~" : "") + P.dmy(px.k.d) : "a confirmar"}</b>${px && co.length > 1 ? `<br><span class="muted">${P.esc(px.c.tit)}</span>` : ""}</span></summary><div class="list dentro">${cs.map(c => { const k = cobranca(c); return `<div class="item"><div class="t" style="display:flex;align-items:center;gap:8px">${badge(/azul/i.test(c.prog) ? "Azul Fidelidade" : /livelo/i.test(c.prog) ? "Livelo" : /latam/i.test(c.prog) ? "LATAM Pass" : /esfera/i.test(c.prog) ? "Esfera" : c.prog, 24)}<span>${P.esc(c.clube)} <span class="muted small">${P.esc(c.tit)} · ${P.esc(c.prog)}</span></span></div>
            <div class="m">${c.ini ? `Desde ${P.dmy(c.ini)}${c.meses !== null ? ` · <b style="color:var(--text-primary)">${tempo(c.meses)} de clube</b>` : ""}` : '<span class="pill warn">data de adesão a confirmar</span>'}${c.desde && c.ini && +c.desde !== +c.ini ? ` · plano atual desde ${P.dmy(c.desde)}` : ""}</div>${c.renovD ? `<div class="m">${renovPill(c)}</div>` : ""}
            ${c.bonus ? `<div class="m">Bônus por tempo de Clube Azul: <span class="pill good">${P.esc(c.bonus)}</span> · usado em ${new Date().getFullYear()}: <b>${P.fmt(M.bonusTempo.filter(u => u.ano === new Date().getFullYear() && u.tit === c.tit).reduce((a, u) => a + u.bonus, 0))}</b> de 100 mil${c.prox ? ` · próxima faixa em ${P.dmy(c.prox)} (${days(c.prox)} dias)` : c.proxTxt ? " · " + P.esc(c.proxTxt) : ""}</div>` : ""}
            ${k ? `<div class="m">${k.anual ? "Anuidade" : "Mensalidade"} <b>${P.brl(k.valor, 2)}</b> · próxima cobrança ${k.d ? (k.est ? "por volta de " : "") + P.dmy(k.d) : "a confirmar"}</div>` : ""}
            ${c.mod ? `<div class="m">${P.esc(c.mod)}</div>` : ""}${c.sit ? `<div class="m">Situação: ${P.esc(c.sit)}</div>` : ""}
            ${c.obs ? `<div class="m">${P.esc(c.obs)}</div>` : ""}${c.fonte ? `<div class="m">Fonte: ${P.esc(c.fonte)}</div>` : ""}</div>`; }).join("")}</div></details>`; }).join("")}
          <p class="muted small">~ = data estimada pelo dia da adesão ou da última cobrança conhecida.</p>

        </section>` : '<section class="card"><p class="empty">Nenhum clube cadastrado.</p></section>'}`;
    }


    function calculadora(el) {
      const AN = new Date().getFullYear(), sim = (() => { try { return JSON.parse(sessionStorage.getItem("via_sim") || "null"); } catch (e) { return null; } })();
      // Perfil: planilha, com ajuste opcional guardado neste aparelho (vale só no ano)
      const perfil = tit => { const c = M.clubes.find(x => x.tit === tit && /azul/i.test(x.prog) && x.bonus), bs = M.bonusTempo.filter(u => u.ano === AN && u.tit === tit), aj = (lerLS("via_perfil", {})[tit] || {}), l = aj.ano === AN ? aj : {};
        const pl = c ? parseFloat(String(c.bonus).replace(/[^\d.,-]/g, "").replace(",", ".")) : NaN, pct = typeof c?.bonus === "number" ? c.bonus * (c.bonus < 1 ? 100 : 1) : pl;
        return { c, ini: c && c.ini, meses: c ? c.meses : null, pct: l.pct ?? (isFinite(pct) ? pct : null), usado: l.usado ?? bs.reduce((a, u) => a + u.bonus, 0), base: bs.reduce((a, u) => a + (u.base || 0), 0), ops: bs.length, semBase: bs.filter(u => u.base === null).length, local: l.pct !== undefined || l.usado !== undefined }; };
      const tits = [...new Set(M.clubes.map(c => c.tit))];
      el.innerHTML = `${sim ? `<section class="card"><h2>🧮 Simulando uma promoção · ${P.esc(sim.quem)}</h2><p style="font-size:13px;margin:6px 0"><b>${P.esc(sim.prog)}</b>: ${P.esc(sim.oferta)} ${link(sim.link)}</p><div class="small">Prazo: <b>${P.esc(sim.val || "não informado")}</b></div>${sim.av.map(a => `<div class="aviso small">${P.esc(a)}</div>`).join("")}${sim.det ? `<details class="mais"><summary>Regras e observações</summary><div class="m">${P.esc(sim.det)}</div></details>` : ""}<button class="btn small" id="simX" style="margin-top:8px">Limpar simulação</button></section>` : ""}
        <section class="card"><h2>Perfil de quem transfere</h2><div class="filters" role="group" aria-label="Quem vai transferir">${tits.map(t => `<button class="btn small" data-tit="${P.esc(t)}">${P.esc(t)}</button>`).join("")}</div><div id="perf"></div></section><section class="card"><h2 style="display:flex;align-items:center;gap:10px">${icone("aviao", "#0d74ce")}Calculadora de transferência</h2><p class="sub">Só simula: não altera nenhum saldo. Os saldos mudam depois que a operação é feita e o comprovante vai para o Drive.</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px" class="small">
            <label style="grid-column:1/-1">Estratégia<select id="sE" style="width:100%;padding:8px;border-radius:8px;border:1px solid var(--border);background:transparent;color:inherit">
              <option value="pd">Pontos + dinheiro (checkout com % mínimo de pontos)</option>
              <option value="org">Transferir pontos orgânicos (cartão, custo zero)</option>
              <option value="compra">Comprar pontos com desconto e transferir</option>
              <option value="saldo">Transferir saldo que já tenho (meu milheiro)</option></select></label>
            <label>Origem<select id="sO" style="width:100%;padding:8px;border-radius:8px;border:1px solid var(--border);background:transparent;color:inherit"><option>Esfera</option><option>Livelo</option><option>Compra direta</option><option>Outro</option></select></label>
            <label>Destino<select id="sD" style="width:100%;padding:8px;border-radius:8px;border:1px solid var(--border);background:transparent;color:inherit"><option>Azul Fidelidade</option><option>LATAM Pass</option><option>Iberia (Avios)</option><option>Smiles</option></select></label>
            <label>Pontos a transferir<input id="sP" type="number" inputmode="numeric" value="100000" style="width:100%;padding:8px;border-radius:8px;border:1px solid var(--border);background:transparent;color:inherit"></label>
            <label>Proporção (pts por milha)<input id="sR" type="number" inputmode="decimal" value="1" step="0.5" style="width:100%;padding:8px;border-radius:8px;border:1px solid var(--border);background:transparent;color:inherit"></label>
            <label class="e-pd">% mínimo de pontos próprios<input id="sMin" type="number" inputmode="decimal" value="1" step="0.5" style="width:100%;padding:8px;border-radius:8px;border:1px solid var(--border);background:transparent;color:inherit"></label>
            <label class="e-pd e-compra">Preço do milheiro na compra (R$/mil)<input id="sPr" type="number" inputmode="decimal" step="0.01" value="27.5" style="width:100%;padding:8px;border-radius:8px;border:1px solid var(--border);background:transparent;color:inherit"></label>
            <label class="e-pd e-saldo">Meu milheiro da origem (R$/mil)<input id="sC" type="number" inputmode="decimal" step="0.01" style="width:100%;padding:8px;border-radius:8px;border:1px solid var(--border);background:transparent;color:inherit"></label>
            <label>Bônus da campanha %<input id="sB" type="number" inputmode="decimal" value="90" style="width:100%;padding:8px;border-radius:8px;border:1px solid var(--border);background:transparent;color:inherit"></label>
            <label>Bônus extra %<input id="sX" type="number" inputmode="decimal" value="0" style="width:100%;padding:8px;border-radius:8px;border:1px solid var(--border);background:transparent;color:inherit"></label>
          </div>
          <div id="simLim" style="margin-top:10px"></div><div id="simR" class="list" style="margin-top:10px"></div>
          <p class="muted small">Pontos + dinheiro: você usa o mínimo exigido de pontos seus (geralmente 1%) e paga o resto em reais pelo preço do milheiro do checkout. Proporções usuais: 1:1 para Azul, LATAM e Smiles; 2:1 de Esfera para Iberia. O bônus por tempo de Clube Azul entra sozinho (limite de 100 mil pts/ano). Confira sempre o regulamento da campanha.</p>
        </section>`;
      const simR = el.querySelector("#simR");
      if (simR) {
        const q = id => el.querySelector(id), cpmProg = re => (M.saldos.find(x => re.test(x.prog) && x.cpm !== null) || {}).cpm;
        let quem = sim ? sim.quem : sessionStorage.getItem("via_quem") || ""; if (!tits.includes(quem)) quem = "";
        const perf = () => { el.querySelectorAll("[data-tit]").forEach(b => { const on = b.dataset.tit === quem; b.setAttribute("aria-pressed", on); b.style.cssText = on ? "background:var(--accent);border-color:var(--accent);color:var(--on-accent)" : ""; });
          const bx = q("#perf"); if (!quem) { bx.innerHTML = '<p class="small muted">Escolha uma pessoa ou veja as duas no resultado.</p>'; return; }
          const p = perfil(quem), falta = p.pct === null || !p.ini;
          bx.innerHTML = `<div class="small" style="line-height:1.7">Clube Azul: <b>${p.ini ? "desde " + P.dmy(p.ini) + (p.meses !== null ? ", " + tempo(p.meses) : "") : "data de adesão não informada"}</b><br>Bônus por tempo: <b>${p.pct === null ? "não informado" : p.pct + "%"}</b>${p.c && p.c.prox && days(p.c.prox) >= 0 ? " · próxima faixa em " + P.dmy(p.c.prox) : ""}<br>Transferido em ${AN}: <b>${P.fmt(p.base)} pts</b> em ${p.ops} ${p.ops === 1 ? "operação" : "operações"}${p.semBase ? ` <span class="pill warn">${p.semBase} sem a quantidade na planilha</span>` : ""}<br>Bônus por tempo já recebido: <b>${P.fmt(p.usado)}</b> · resta <b>${P.fmt(Math.max(0, 100000 - p.usado))}</b> de 100.000${p.local ? ' <span class="pill warn">ajustado neste aparelho</span>' : ""}</div>
            <details class="mais" ${falta ? "open" : ""}><summary>${falta ? "Completar o perfil" : "Ajustar o perfil neste aparelho"}</summary><div class="formb"><label>Bônus por tempo (%)<input id="pfP" type="number" inputmode="decimal" min="0" max="100" value="${p.pct ?? ""}"></label><label>Bônus já recebido em ${AN}<input id="pfU" type="number" inputmode="numeric" min="0" value="${p.usado}"></label><button class="btn" id="pfS">Salvar</button>${p.local ? '<button class="btn" id="pfV">Voltar ao da planilha</button>' : ""}</div></details>`;
          q("#pfS").onclick = () => { const a = lerLS("via_perfil", {}), x = q("#pfP").value, u = q("#pfU").value; a[quem] = { ano: AN }; if (x !== "") a[quem].pct = +x; if (u !== "") a[quem].usado = +u; gravaLS("via_perfil", a); perf(); calc(); };
          if (q("#pfV")) q("#pfV").onclick = () => { const a = lerLS("via_perfil", {}); delete a[quem]; gravaLS("via_perfil", a); perf(); calc(); }; };
        const defs = () => {
          const o = q("#sO").value, d = q("#sD").value;
          q("#sR").value = /iberia/i.test(d) && o === "Esfera" ? 2 : 1;
          const c = o === "Esfera" ? cpmProg(/esfera/i) : o === "Livelo" ? cpmProg(/livelo/i) : null; q("#sC").value = c ? c.toFixed(2) : "";
        };
        const calc = () => {
          const e = q("#sE").value, d = q("#sD").value, p = +q("#sP").value || 0, r = +q("#sR").value || 1, b = +q("#sB").value || 0, x = +q("#sX").value || 0;
          const min = (+q("#sMin").value || 0) / 100, pr = +q("#sPr").value || 0, c = +q("#sC").value || 0;
          el.querySelectorAll(".e-pd,.e-compra,.e-saldo").forEach(l => l.style.display = l.classList.contains("e-" + e) ? "" : "none");
          const lim = q("#simLim"), anoL = new Date().getFullYear();
          if (!/azul/i.test(d)) lim.innerHTML = "";
          else {
            const alvoT = tits.filter(t => (!quem || t === quem) && perfil(t).pct !== null);
            lim.innerHTML = `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px"><b class="small">Bônus por tempo de Clube Azul em ${anoL}</b>${atualizar("bônus por tempo de Clube Azul já recebido em " + anoL + " pelo Rafa e pela Tati (aba Bonus_Tempo_Clube): vasculhe o Drive (planilhas e comprovantes de transferência para a Azul) e o Gmail (créditos de bônus da Azul), registre cada crédito e confira o total de cada um contra o limite de 100.000 por ano civil")}</div>` +
              alvoT.map(t => { const cl = { tit: t, bonus: perfil(t).pct + "%" }, u = perfil(t).usado, pc = Math.min(1, u / 100000);
                const cor = pc >= 1 ? "var(--critical)" : pc >= 0.8 ? "var(--warning)" : "var(--good)";
                const msg = pc >= 1 ? "⛔ limite atingido: não ganha mais bônus por tempo até 01/01/" + (anoL + 1) : pc >= 0.9 ? "⚠ 90% do limite usado" : pc >= 0.8 ? "⚠ 80% do limite usado" : "dentro do limite";
                return `<div class="small" style="margin:6px 0"><div style="display:flex;justify-content:space-between"><span>${P.esc(cl.tit)} · ${P.esc(cl.bonus)} por tempo</span><span><b>${P.fmt(u)}</b> de 100.000</span></div>
                  <div style="height:8px;border-radius:4px;background:var(--surface-2);overflow:hidden;margin:4px 0"><div style="height:100%;width:${(pc * 100).toFixed(1)}%;background:${cor}"></div></div>
                  <span class="pill ${pc >= 0.9 ? "bad" : pc >= 0.8 ? "warn" : "good"}">${msg}</span></div>`; }).join("") +
              `<p class="muted small" style="margin:4px 0 0">Regra: o adicional por tempo de clube soma todas as campanhas e tem limite de 100 mil pontos por ano civil (01/01 a 31/12), separado do limite de 300 mil da campanha. O Clube precisa estar ativo e em dia até o crédito.</p>`;
            lim.querySelectorAll("a").forEach(a => a.addEventListener("click", ev => ev.stopPropagation()));
          }
          let custo = 0, comp = "";
          if (e === "pd") { const meus = Math.ceil(p * min), din = (p - meus) / 1000 * pr; custo = meus / 1000 * c + din; comp = `${P.fmt(meus)} pts meus (${P.brl(meus / 1000 * c, 2)}) + ${P.fmt(p - meus)} pts comprados no checkout (${P.brl(din, 2)})`; }
          else if (e === "compra") { custo = p / 1000 * pr; comp = `${P.fmt(p)} pts comprados a ${P.brl(pr, 2)}/mil`; }
          else if (e === "saldo") { custo = p / 1000 * c; comp = `${P.fmt(p)} pts do saldo a ${P.brl(c, 2)}/mil`; }
          else comp = "pontos orgânicos, custo zero";
          const base = p / r, unid = /iberia/i.test(d) ? "Avios" : /latam/i.test(d) ? "milhas LATAM" : /smiles/i.test(d) ? "milhas Smiles" : /azul/i.test(d) ? "pts Azul" : "pts";
          const qs = quem ? [{ tit: quem }] : /azul/i.test(d) ? tits.filter(t => perfil(t).pct !== null).map(t => ({ tit: t })) : [];
          const falta = [["#sB", "% de bônus"]].concat(e === "pd" || e === "compra" ? [["#sPr", "preço do milheiro"]] : [], e === "saldo" || e === "pd" ? [["#sC", "meu milheiro da origem"]] : []).filter(x => q(x[0]).value === "").map(x => x[1]);
          if (!d) falta.push("destino");
          if (falta.length) { simR.innerHTML = `<div class="aviso small">Para calcular, preencha: ${falta.join(", ")}.</div>`; return; }
          simR.innerHTML = (qs.length ? qs : [{ tit: "" }]).map(cl => {
            const t = /azul/i.test(d) && cl.tit ? perfil(cl.tit).pct || 0 : 0;
            const ano = new Date().getFullYear(), usado = /azul/i.test(d) && cl.tit ? perfil(cl.tit).usado : 0, resta = Math.max(0, 100000 - usado);
            const btBruto = base * t / 100, bc = base * b / 100, bx = base * x / 100, bt = Math.min(btBruto, resta), tot = base + bc + bx + bt, cpmF = tot ? custo / tot * 1000 : 0;
            const pDepois = (usado + bt) / 100000, alerta = !t ? "" : resta === 0 ? `<span class="pill bad">⛔ limite de 100 mil de ${ano} já atingido: esta transferência não ganha bônus por tempo</span>` : btBruto > resta ? `<span class="pill bad">⛔ estoura o limite: só ${P.fmt(resta)} de bônus por tempo; ${P.fmt(btBruto - resta)} ficam de fora</span>` : pDepois >= 0.9 ? `<span class="pill bad">depois desta: ${P.pct(pDepois, 0)} do limite anual usado</span>` : pDepois >= 0.8 ? `<span class="pill warn">depois desta: ${P.pct(pDepois, 0)} do limite anual usado</span>` : `<span class="pill good">depois desta: ${P.pct(pDepois, 0)} do limite anual usado</span>`;
            return `<div class="item"><div class="t">${cl.tit ? P.esc(cl.tit) + ": " : ""}<b>${P.fmt(tot)} ${unid}</b> · milheiro final <b>${P.brl(cpmF, 2)}</b></div>
              <div class="m">Custo ${P.brl(custo, 2)}: ${comp}</div>
              <div class="m">${P.fmt(base)} na proporção ${r}:1 + ${P.fmt(bc)} da campanha (${b}%)${x ? ` + ${P.fmt(bx)} extra (${x}%)` : ""}${t ? ` + ${P.fmt(bt)} por tempo de Clube Azul (${t}%)` : ""} = ${P.pct(tot / base - 1, 0)} de bônus</div>${alerta ? `<div class="m">${alerta}</div>` : ""}</div>`;
          }).join("");
        };
        ["#sE", "#sO", "#sD"].forEach(id => q(id).addEventListener("change", () => { if (id !== "#sE") defs(); calc(); }));
        ["#sP", "#sR", "#sMin", "#sPr", "#sC", "#sB", "#sX"].forEach(id => q(id).addEventListener("input", calc));
        el.querySelectorAll("[data-tit]").forEach(b => b.onclick = () => { quem = quem === b.dataset.tit ? "" : b.dataset.tit; sessionStorage.setItem("via_quem", quem); perf(); calc(); });
        if (sim) {
          const sel = (id, v) => { const s = q(id); if (![...s.options].some(o => o.value === v)) s.add(new Option(v || "Escolha", v), 0); s.value = v; };
          q("#sE").value = sim.e; sel("#sO", sim.o); sel("#sD", sim.d); defs(); q("#sB").value = sim.bonus ?? ""; if (sim.e !== "saldo") q("#sPr").value = sim.preco ?? "";
          q("#simX").onclick = () => { sessionStorage.removeItem("via_sim"); calculadora(el); };
        } else defs();
        perf(); calc();
      }
    }

    function outrosAv() { hoje(); const px = M.trips.map(t => ({ t, ini: inicioV(t), fim: fimV(t) })).filter(x => x.ini && days(dia0(x.fim || x.ini)) >= 0).sort((a, b) => a.ini - b.ini)[0], h = P.hojeHtml("../", "viagens", x => px && x.v === px.t.title).replace(/^<section class="card"><h2>.*?<\/h2>/, "").replace(/<\/section>$/, ""), n = h.split('class="avh"').length - 1;
      return n ? `<details class="card recolhe" data-oav><summary><span><b>🔔 Outros avisos (${n})</b><small>${px ? `Os de ${P.esc(px.t.nome)} ficam em Hoje` : "Viagens, pontos, clubes e cartões"}</small></span></summary>${h}</details>` : ""; };
    function proximas(el, X) {
      // Ajustes do plano ficam neste aparelho (o app só lê a planilha). Status "Dispensado"/"Não vamos" na planilha vale para todos.
      const KEY = "via_plano";
      const ld = () => lerLS(KEY, {}), sv = o => gravaLS(KEY, o);
      const ik = x => [x.quem, x.item, x.emp].join("|");
      const PAGO = /pago|ok|emitid|confirmad|reservad/i, DISP = /dispensad|n[ãa]o vamos|cancelad|descartad/i;
      const cpmDe = txt => cpmFam(famDe(txt));
      const SUG = [
        { c: "Passagens", re: /passag|voo|a[ée]re/i },
        { c: "Hospedagem", re: /hosped|hotel|airbnb|pousada|resort/i },
        { c: "Transporte no destino (carro ou Uber)", re: /carro|aluguel|locad|loca[çc]|uber|transfer|transporte|99/i },
        { c: "Seguro viagem", re: /seguro/i, intl: true },
        { c: "Ingressos e passeios", re: /ingress|passeio|parque|tour/i, intl: true }
      ];
      const CATS = [["Reembolsos a receber", null, "cracha", "#d28e05"], ["Estacionamento", /estacion/i, "carro", "#0d9488"], ["Passagens", /passag|voo|a[ée]re|bagag|mala/i, "aviao", "#0d74ce"], ["Hospedagem", /hosped|hotel|airbnb|pousada|resort/i, "cama", "#8e4ec6"], ["Transporte no destino", /carro|aluguel|uber|transfer|mobilidade|ped[áa]gio|combust/i, "carro", "#0d9488"], ["Ingressos e passeios", /ingress|passeio|parque|tour/i, "ticket", "#e5484d"], ["Seguro viagem", /seguro/i, "cracha", "#12a594"], ["Outros", /./, "mala", "#9c9c9c"]];
      const catDe = x => x.receber || /reembolso/i.test(x.item) ? CATS[0] : CATS.slice(1).find(c => c[1].test(x.item || " ")) || CATS[7];
      const intl = ehIntl;
      const alvoV = X ? null : sessionStorage.getItem("via_s"), abertas = new Set(alvoV ? [alvoV] : []); if (alvoV) { sessionStorage.removeItem("via_s"); setTimeout(() => { const d = el.querySelector("details[data-trip][open]"); if (d) d.scrollIntoView({ block: "start" }); }, 80); }
      const FK = t => "paineis_via_foto_" + t.title;
      const calc = () => {
        const st = ld(), hid = new Set(st._ocultas || []);
        return M.trips.map((t, ti) => ({ t, ti })).filter(o => !hid.has(o.t.title)).map(({ t, ti }) => {
          const s = st[t.title] || {}, off = new Set(s.off || []), adds = s.add || [], skip = new Set(s.skip || []);
          const items = t.items.map(x => {
            const tax = x.pts ? (x.din ?? taxaDe(x.ptxt) ?? 0) : 0, cpm = x.pts ? cpmDe(x.ptxt + " " + x.emp) : null;
            // Com valor lançado, os pontos valem o que a planilha diz (milheiro da data); sem valor, usa o milheiro de hoje
            const vPts = !x.pts ? null : x.valor !== null ? Math.max(0, x.valor - tax) : cpm ? x.pts / 1000 * cpm : null;
            const vR = x.valor !== null ? x.valor : vPts !== null ? vPts + tax : null;
            return { ...x, tax, vR, vPts, fora: off.has(ik(x)) || DISP.test(x.status), foraLocal: off.has(ik(x)) };
          });
          const ativos = items.filter(x => !x.fora), conta = ativos.filter(x => !x.receber);
          const corte = items.filter(x => x.fora && !x.receber).reduce((a, x) => a + (x.valor || 0), 0), totR = conta.reduce((a, x) => a + (x.vR || 0), 0);
          const txt = ativos.map(x => x.item + " " + x.emp).join(" ") + " " + adds.map(a => a.item).join(" ");
          const sug = SUG.filter(g => (!g.intl || intl(t)) && !skip.has(g.c) && !g.re.test(txt));
          return { t, ti, items, adds, sug, noites: noitesSem(t).map(n => ({ item: "Sem hotel: " + noiteTxt(n) })), docs: docsV(t).map(x => ({ item: x.s })), skipList: [...skip], corte, total: totR || ((t.total || 0) - corte),
            ptsR: conta.reduce((a, x) => a + (x.vPts || 0), 0), ptsN: conta.reduce((a, x) => a + (x.vPts !== null ? x.pts : 0), 0), semPreco: conta.filter(x => x.pts && x.vPts === null).length,
            zer: conta.filter(x => !x.vR), naoPagas: ativos.filter(x => x.status && !x.receber && !PAGO.test(x.status)), noHotel: ativos.filter(x => /no hotel|pr[ée]-pag/i.test(x.status)), receber: ativos.filter(x => x.receber || /reembolso pendente/i.test(x.status)), fora: items.filter(x => x.fora) };
        });
      };
      // Como a passagem foi emitida e quem opera
      const comoEmitiu = (t, x) => {
        const vs = M.agenda.filter(v => v.tk === norm(t.title) && v.tipo === "voo" && v.res && String(x.obs + " " + x.item).includes(v.res)), op = [...new Set(vs.map(v => v.op).filter(Boolean))];
        const f = famDe(x.ptxt + " " + x.emp);
        return `<div class="small"><b>${x.pts ? "Emitida com pontos" + (f !== "Outros" ? " · " + P.esc(f) : "") : "Tarifa paga"}</b>: ${x.pts ? `${P.fmt(x.pts)} pts + ${P.brl(x.tax, 2)} de taxas` : P.brl(x.valor, 2)}</div><div class="small muted">Voo operado por ${op.length ? P.esc(op.join(", ")) : "companhia a conferir"}${vs.length ? " · reserva " + P.esc([...new Set(vs.map(v => v.res))].join(", ")) : ""}</div>`;
      };
      // Resumo: faixa curta que abre o painel com o que falta pagar, receber e resolver
      const nRes = x => x.noites.length + x.docs.length + x.naoPagas.length + x.adds.length + x.sug.length;
      const resumoV = (tp, tot, ocultas) => {
        if (!tp.length) return "";
        const S = (xs, f) => xs.reduce((a, x) => a + (f(x) || 0), 0), pl = (n, a, b) => n + " " + (n === 1 ? a : b);
        const pagar = tp.flatMap(x => [...new Set([...x.naoPagas, ...x.noHotel])].filter(i => !i.receber)), falta = S(pagar, i => i.vR), rec = tp.flatMap(x => x.receber), vRec = S(rec, i => i.receber || i.vR);
        const n = S(tp, nRes), comRes = tp.filter(nRes), ptsN = S(tp, x => x.ptsN), ptsR = S(tp, x => x.ptsR), zer = S(tp, x => x.zer.length), pct = tot > 0 ? Math.max(0, Math.min(100, (tot - falta) / tot * 100)) : null;
        const quando = x => { const i = inicioV(x.t), d = i ? days(dia0(i)) : null; return d === null ? null : d < 0 ? "em andamento" : d === 0 ? "hoje" : d === 1 ? "amanhã" : d + " dias"; };
        const ordem = x => +(inicioV(x.t) || new Date(x.t.y, x.t.m, 1));
        const oQue = x => [x.noites.length && pl(x.noites.length, "noite sem hotel", "noites sem hotel"), x.docs.length && pl(x.docs.length, "passaporte ou visto", "passaportes e vistos"), x.naoPagas.length && pl(x.naoPagas.length, "item não pago", "itens não pagos"), ...x.adds.map(a => a.item), ...x.sug.map(g => "falta " + g.c[0].toLowerCase() + g.c.slice(1))].filter(Boolean).join(" · ");
        const cats = CATS.slice(1).map(k => [k[0], S(tp.flatMap(x => x.items.filter(i => !i.fora && !i.receber && catDe(i) === k)), i => i.vR)]).filter(c => c[1] > 0).sort((a, b) => b[1] - a[1]), mx = cats.length ? cats[0][1] : 1;
        return `<details class="card resv" data-resv ${abertas.has("_resumo") ? "open" : ""}><summary><span class="res"><b>${pl(tp.length, "viagem", "viagens")} · ${P.brlK(tot)}</b><span class="small muted">Falta pagar ${P.brl(falta)} · a receber ${P.brl(vRec)}${ocultas ? ` · ${pl(ocultas, "oculta", "ocultas")}` : ""}</span><span><span class="pill ${n ? "warn" : "good"}">${n ? `⚠ ${pl(n, "item", "itens")} a resolver em ${pl(comRes.length, "viagem", "viagens")}` : "✓ Nada a resolver"}</span></span></span><span class="seta" aria-hidden="true">▾</span></summary>
          <div class="lin tot2"><b class="v">${P.brl(tot, 2)}</b>${pct === null ? "" : `<span class="small muted">${P.fmt(Math.floor(pct * 10) / 10, 1)}% pago</span>`}</div>${pct === null ? "" : `<div class="barp" aria-hidden="true"><i style="width:${pct}%"></i></div>`}
          <p class="small muted">${ptsN ? `${P.brl(tot - ptsR, 2)} em dinheiro + ${P.fmt(ptsN)} pontos (${P.brl(ptsR, 2)})` : "Tudo em dinheiro"}. Sem os itens tirados do plano.${zer ? ` ${pl(zer, "item está", "itens estão")} sem valor, então o total real é maior.` : ""}</p>
          <div class="t3"><button data-pend><span class="k">Falta pagar</span><b>${P.brl(falta, 2)}</b><span class="k">${pl(pagar.length, "item", "itens")}</span></button><button data-pend><span class="k">A receber</span><b>${P.brl(vRec, 2)}</b><span class="k">${pl(rec.length, "reembolso", "reembolsos")}</span></button><button data-pend><span class="k">A resolver</span><b>${pl(n, "item", "itens")}</b><span class="k">${pl(comRes.length, "viagem", "viagens")}</span></button></div>
          ${comRes.length ? `<h3 class="small">O que resolver primeiro</h3>${comRes.sort((a, b) => ordem(a) - ordem(b)).slice(0, 3).map(x => `<button class="rlin" data-ir="${P.esc(x.t.title)}"><span aria-hidden="true">${cena(x.t)[1]}</span><span class="res"><b>${P.esc(x.t.nome)}</b><span class="small muted">${P.esc(oQue(x))}</span></span>${quando(x) ? `<span class="pill warn">${quando(x)}</span>` : ""}</button>`).join("")}<button class="small" data-pend style="margin-top:8px">Ver tudo</button>` : ""}
          ${cats.length ? `<h3 class="small">Para onde vai o dinheiro</h3>${cats.map(c => `<div class="barc"><span>${P.esc(c[0])}</span><i aria-hidden="true" style="width:${c[1] / mx * 100}%"></i><b>${P.brl(c[1])}</b></div>`).join("")}` : ""}</details>`;
      };
      const draw = () => {
        const st = ld(), hid = new Set(st._ocultas || []), tp = calc();
        const B = (ti, a, label, extra = "") => `<button class="btn small" data-a="${a}" data-t="${ti}" ${extra}>${label}</button>`;
        const tot = tp.reduce((s, x) => s + x.total, 0);
        el.innerHTML = resumoV(tp, tot, hid.size) + '<div class="cols">' + tp.map(({ t, ti, items, adds, sug, skipList, total, corte, ptsR, ptsN, semPreco, zer, receber, naoPagas }) => {
          const ag = M.agenda.filter(v => v.tk === norm(t.title) && v.ini).map(v => v.ini), d0 = ag.length ? new Date(Math.min(...ag)) : null, dd = d0 ? days(dia0(d0)) : null, foto = localStorage.getItem(FK(t)), btn = (a, l, e) => B(ti, a, l, e);
          const gs = CATS.map(k => ({ k, xs: items.filter(x => catDe(x) === k) })).filter(g => g.xs.length);
          return `<details class="card tripc" data-trip="${P.esc(t.title)}" ${abertas.has(t.title) ? "open" : ""}><summary>${fundoV(t)}${capaV(t)}
              <span class="res"><b>${P.esc(t.nome)}</b><span class="small muted">${P.MES[t.m]}/${t.y}${dd !== null && dd >= 0 ? ` · ${dd === 0 ? "é hoje" : dd === 1 ? "falta 1 dia" : "faltam " + dd + " dias"}` : ""}</span></span>
              <span class="tot"><b>${P.brl(total, 2)}</b><span class="small muted">${ptsN || semPreco ? "dinheiro + pontos" : "tudo em dinheiro"}</span></span></summary>
            <div class="dentro"><div class="filters">${btn("cal", "📅 Calendário")}${btn("vip", "⭐ Benefícios VIP")}${btn("lista", "🧳 Lista" + (xs => xs.length ? ` (${xs.filter(x => x.extra.ok).length}/${xs.length})` : "")(tarefas(t)))}${btn("docs", "📎 Reservas")}${btn("div", "🤝 Divisão")}${btn("gasto", "＋ Gasto")}${btn("hide", "Ocultar")}</div>
            ${noitesSem(t).map(n => `<div class="aviso small">🛏️ Sem hotel: ${P.esc(noiteTxt(n))}</div>`).join("")}${docsV(t).length ? `<details class="mais"><summary>🛂 Passaporte e visto: ${docsV(t).length} a conferir</summary>${docsV(t).map(x => `<div class="aviso small" ${x.n === "bad" ? 'style="border-color:var(--critical)"' : ""}>${P.esc(x.s)}</div>`).join("")}${btn("pass", "Cadastrar validade")}</details>` : ""}
            ${(ps => ps.length ? `<div class="roteiro"><b>📥 Aguardando ir para a planilha</b>${ps.map(o => `<div class="lin small" style="justify-content:space-between;margin-top:6px"><span>${P.esc(o.desc)}${o.pts ? ` · ${P.fmt(o.pts)} pts` : ""}</span><b>${o.valor !== null ? P.brl(o.valor, 2) : "sem valor"}</b></div>`).join("")}<p class="small muted" style="margin:6px 0 0">Ainda fora do total da viagem.</p></div>` : "")(pendV("gasto", t))}
            <p class="small muted" style="margin:0 0 6px">${ptsN ? `${P.brl(total - ptsR, 2)} em dinheiro + ${P.fmt(ptsN)} pts (${P.brl(ptsR, 2)} pelo milheiro lançado na planilha)` : semPreco ? "há pontos sem milheiro cadastrado" : "tudo em dinheiro"}${corte ? ` · ${P.brl(corte)} fora do plano` : ""}${receber.length ? ` · <span class="pill warn">${P.brl(receber.reduce((a, x) => a + (x.receber || 0), 0))} a receber</span>` : ""}${zer.length ? ` · <span class="pill warn">${zer.length} sem valor</span>` : ""}</p>
            ${gs.length + !!sug.length + temCambio(t) > 1 ? '<button type="button" class="small" data-cats></button>' : ""}
            ${gs.map(g => { const ch = t.title + "|" + g.k[0], np = g.xs.filter(x => naoPagas.includes(x)).length, sv = g.xs.filter(x => zer.includes(x)).length, fp = g.xs.filter(x => x.fora).length; return `<details class="sec" data-cat="${P.esc(ch)}" ${abertas.has(ch) ? "open" : ""}><summary>${icone(g.k[2], g.k[3], 30)}<span class="res"><b>${g.k[0]}</b><span class="small muted">${g.xs.length} ${g.xs.length === 1 ? "item" : "itens"}${fp ? ` · ${fp} fora do plano` : ""}</span>${np || sv ? `<span class="pill warn">${[np && np + (np === 1 ? " não pago" : " não pagos"), sv && sv + " sem valor"].filter(Boolean).join(" · ")}</span>` : ""}</span><b>${P.brl(g.xs.filter(x => !x.fora).reduce((a, x) => a + (g.k[1] ? x.vR || 0 : x.receber || x.vR || 0), 0), 2)}</b></summary><div class="cx">` + g.xs.map(x => `<div class="itv" ${x.fora ? 'style="opacity:.55"' : ""}><div class="lin" style="align-items:flex-start">${/azul/i.test(x.emp) ? badge("Azul Fidelidade", 24) : /latam/i.test(x.emp) ? badge("LATAM Pass", 24) : ""}<span style="flex:1;min-width:0;${x.fora ? "text-decoration:line-through" : ""}">${P.esc(x.item)}<span class="muted small" style="display:block">${P.esc([x.quem, x.emp].filter(Boolean).join(" · "))}</span></span><b>${x.vR !== null ? P.brl(x.vR, 2) : x.receber ? P.brl(x.receber, 2) : "sem valor"}</b></div>
                ${g.k[0] === "Passagens" && !x.fora ? comoEmitiu(t, x) : x.ptxt && !x.fora ? `<div class="small muted">${x.pts ? `${P.fmt(x.pts)} pts${x.tax ? " + " + P.brl(x.tax, 2) : ""}` : /^[\d.,]+$/.test(x.ptxt) ? "" : P.esc(x.ptxt)}</div>` : ""}
                <div class="filters" style="margin:4px 0">${x.fora ? '<span class="pill">Fora do plano</span>' : x.status ? `<span class="pill ${PAGO.test(x.status) ? "good" : "warn"}">${P.esc(x.status)}</span>` : '<span class="pill">sem status</span>'}${x.receber ? "" : x.foraLocal ? btn("on", "Voltar", `data-k="${P.esc(ik(x))}"`) : x.fora || PAGO.test(x.status) ? "" : btn("off", "Tirar", `data-k="${P.esc(ik(x))}"`)}</div>${x.obs && !x.fora ? `<details class="mais"><summary>Observações</summary><div class="m">${P.esc(x.obs)}</div></details>` : ""}</div>`).join("") + "</div></details>"; }).join("") || '<p class="empty">Nada lançado ainda nesta viagem.</p>'}
            ${adds.length ? `<h3 class="small" style="margin:12px 0 4px">Pendências adicionadas por você</h3>` + adds.map((a, j) => `<div class="itv lin" style="justify-content:space-between"><span><span class="pill warn">Pendente</span> ${P.esc(a.item)} <span class="muted small">desde ${P.esc(a.d || "")}</span></span>${btn("rm", "Remover", `data-j="${j}"`)}</div>`).join("") : ""}
            ${temCambio(t) ? `<details class="sec" data-cat="${P.esc(t.title + "|cambio")}" ${abertas.has(t.title + "|cambio") ? "open" : ""}><summary><span class="ic" aria-hidden="true">💱</span><span class="res"><b>Câmbio</b><span class="small muted">${P.esc(moedasDe(t).map(m => m.nome).join(", "))}</span></span></summary><div class="cx">${moedasDe(t).map(linM).join("")}<p class="small muted">Cotação comercial, da última leitura. Cartão e casa de câmbio cobram mais caro.</p>${cotaH(t)}<div class="filters">${btn("moe", "Converter valores")}${M.formas.length ? btn("calc", "🧮 Comparar preços") : ""}${M.formas.length ? btn("pag", "🧾 Como pagar") : ""}</div></div></details>` : ""}
            ${sug.length ? `<details class="sec" data-cat="${P.esc(t.title + "|sug")}" ${abertas.has(t.title + "|sug") ? "open" : ""}><summary><span class="ic" aria-hidden="true">💡</span><span class="res"><b>Sugestões</b><span class="small muted">ainda não há nada para: ${P.esc(sug.map(g => g.c.toLowerCase()).join(", "))}</span></span></summary><div class="cx">` + sug.map(g => `<div class="itv filters" style="justify-content:space-between"><span>${P.esc(g.c)}</span><span style="display:flex;gap:6px;flex-wrap:wrap">${btn("sugadd", "+ Pendência", `data-c="${P.esc(g.c)}"`)}${btn("skip", "Não precisa", `data-c="${P.esc(g.c)}"`)}</span></div>`).join("") + "</div></details>" : ""}
            <div style="display:flex;gap:6px;margin-top:12px"><input data-in="${ti}" placeholder="Nova pendência (ex.: alugar carro)" aria-label="Nova pendência" style="flex:1;min-width:0">${btn("add", "+ Adicionar")}</div>
            ${skipList.length ? `<p class="muted small" style="margin-top:8px">Marcado como "não vamos precisar": ${skipList.map(c => `${P.esc(c)} <a href="#" data-a="unskip" data-t="${ti}" data-c="${P.esc(c)}">desfazer</a>`).join(" · ")}</p>` : ""}
            <div class="filters"><label class="btnf">📷 ${foto ? "Trocar foto" : "Pôr foto da viagem"}<input type="file" accept="image/*" data-foto="${ti}" hidden></label>${foto ? btn("semfoto", "Tirar foto") : ""}<span class="small muted">fica só neste aparelho</span></div></div></details>`;
        }).join("") + "</div>" + (hid.size ? `<section class="card"><h3 class="small" style="margin:0 0 6px">Viagens ocultas</h3>${M.trips.map((t, ti) => hid.has(t.title) ? `<div class="itv lin" style="justify-content:space-between"><span>${P.esc(t.nome)} · ${P.MES[t.m]}/${t.y}</span>${B(ti, "show", "Mostrar")}</div>` : "").join("")}</section>` : "") +
          outrosAv() + `<button type="button" class="ls" data-hist style="margin:12px 0"><span aria-hidden="true">🗺️</span><span><b>Histórico de viagens</b><small>Viagens feitas, economia, retrospectiva e mapa</small></span><span aria-hidden="true">›</span></button><details class="mais"><summary>Saiba mais: de onde vêm os dados</summary><p class="muted small">Custos: planilha "Planejamento de Viagem" (uma aba por viagem). Voos, cartões e benefícios: abas "Agenda_Viagens", "Cartoes_Beneficiarios" e "Beneficios_Aeroporto" da Base Histórica. Itens tirados do plano, pendências, fotos e benefícios marcados ficam neste aparelho. ${raw.pastCount} ${raw.pastCount === 1 ? "viagem anterior fica" : "viagens anteriores ficam"} em Histórico de viagens, logo acima.</p></details><dialog class="modalEmp"></dialog>`;
        const dlg = el.querySelector("dialog"); dlg.onclick = e => { if (e.target === dlg || e.target.closest("[data-fecha]")) dlg.close(); };
        el.querySelectorAll("details[data-trip]").forEach(d => d.ontoggle = () => d.open ? abertas.add(d.dataset.trip) : abertas.delete(d.dataset.trip));
        el.querySelectorAll("details[data-trip]").forEach(tr => { const cs = [...tr.querySelectorAll("details[data-cat]")], b = tr.querySelector("[data-cats]"), rs = () => { if (b) b.textContent = cs.every(d => d.open) ? "⊟ Recolher tudo" : "⊞ Abrir tudo"; }; rs();
          cs.forEach(d => d.ontoggle = () => { d.open ? abertas.add(d.dataset.cat) : abertas.delete(d.dataset.cat); rs(); }); if (b) b.onclick = () => { const o = !cs.every(d => d.open); cs.forEach(d => d.open = o); }; });
        el.querySelector("[data-hist]").onclick = () => P.irPara("feitas");
        el.querySelectorAll("[data-pend]").forEach(b => b.onclick = () => pendencias(dlg, tp));
        const rv = el.querySelector("[data-resv]"); if (rv) rv.ontoggle = () => rv.open ? abertas.add("_resumo") : abertas.delete("_resumo");
        el.querySelectorAll("[data-ir]").forEach(b => b.onclick = () => { const d = [...el.querySelectorAll("details[data-trip]")].find(x => x.dataset.trip === b.dataset.ir); if (d) { d.open = true; d.scrollIntoView({ block: "start" }); } });
      };
      const cab = t => `<div class="cab"><h2>${t}</h2><button data-fecha aria-label="Fechar">✕</button></div>`;
      const pendencias = (dlg, tp) => {
        const L = [["Noites sem hotel", "noites", "Noites entre a ida e a volta sem hospedagem na agenda."], ["Passaportes e vistos", "docs", "Validade que falta cadastrar ou que vence perto da viagem."], ["Não pagas", "naoPagas", "Têm status, mas ainda não estão pagas, emitidas ou reservadas. Serve para saber o que falta pagar."],
          ["Pagar no hotel ou cobrança futura", "noHotel", "Reservadas, mas o dinheiro ainda vai sair. Contam em Falta pagar, não em A resolver."],
          ["Zeradas ou sem valor", "zer", "Lançadas sem preço. O total da viagem está menor do que o real até preencher na planilha."],
          ["Adicionadas por você", "adds", "Lembretes criados neste app. Ficam só neste aparelho."],
          ["A receber", "receber", "Reembolsos que outras pessoas devem. Ficam fora do custo da viagem."],
          ["Sugestões em aberto", "sug", "Coisas comuns em uma viagem que ainda não aparecem nesta. Marque \"Não precisa\" se for o caso."],
          ["Fora do plano", "fora", "Itens tirados por você ou dispensados na planilha. Não entram no total."]];
        dlg.innerHTML = cab("Pendências") + '<p class="sub">"A resolver" soma noites sem hotel, passaportes e vistos, não pagas, adicionadas por você e sugestões em aberto.</p>' + L.map(([n, k, d]) => { const xs = tp.flatMap(x => x[k].map(i => ({ v: x.t.nome, i: i.item || i.c, val: i.receber || i.vR })));
          return `<details class="viagem"><summary><span><b>${n}</b><span class="small muted" style="display:block">${d}</span></span><b>${xs.length}</b></summary>${xs.length ? xs.map(x => `<div class="itv lin small" style="justify-content:space-between"><span>${P.esc(x.i)} <span class="muted">${P.esc(x.v)}</span></span><span>${x.val ? P.brl(x.val, 2) : ""}</span></div>`).join("") : '<p class="empty">Nada aqui.</p>'}</details>`; }).join("");
        dlg.showModal(); dlg.scrollTop = 0;
      };
      const alertasVoo = t => { const tjs = trajetos(t), out = {}, add = (q, s) => (out[s] = out[s] || new Set()).add(q), temEst = M.agenda.some(v => v.tk === norm(t.title) && v.tipo === "estacionamento");
        tjs.forEach(tr => { const v = tr.vs[0], h = v.ini.getHours(), ca = chegarAp(tr, v), w = d => `${DIA[d.getDay()]}, ${dma(d)}`, s = tr.sent || "voo";
          if (h >= 21) add(tr.quem, `🌙 ${s}: voo tarde da noite (${hm(v.ini)}). Tudo acontece ${[0, 6].includes(v.ini.getDay()) ? "no" : "na"} ${w(v.ini)}: ida ao aeroporto, estacionamento e reservas.`);
          else if (h < 5) { const a = mais(v.ini, -1); add(tr.quem, `🌙 ${s}: voo de madrugada (${hm(v.ini)} de ${w(v.ini)}). A ida ao aeroporto, o estacionamento e as reservas começam na noite de ${w(a)}.`); }
          else if (ca.getHours() < 5 || dia0(ca) < dia0(v.ini)) add(tr.quem, `⏰ ${s}: voo cedo (${hm(v.ini)}). Estar no aeroporto às ${hm(ca)} de ${w(ca)}; a saída de casa ou do hotel é de madrugada.`);
          const u = tr.vs[tr.vs.length - 1]; if (u.fim && dia0(u.fim) > dia0(v.ini)) add(tr.quem, `📆 ${s}: sai em ${w(v.ini)} e chega em ${w(u.fim)}.`);
          tr.vs.slice(1).forEach((b, i) => { const a = tr.vs[i]; if (!a.fim) return; if (a.para !== b.de) { add(tr.quem, `🔁 ${s}: troca de aeroporto na conexão, de ${a.para} para ${b.de}.`); return; }
            const m = Math.round((b.ini - a.fim) / 60000), tx = `${Math.floor(m / 60)}h${p2(m % 60)}`; if (m > 360) add(tr.quem, `🛏️ ${s}: conexão longa em ${b.de}, de ${tx}${dia0(b.ini) > dia0(a.fim) ? ", passando a noite. Ver hotel" : ""}.`); else if (m < (ehBR(a.de) !== ehBR(a.para) ? 180 : 60)) add(tr.quem, `⚡ ${s}: conexão curta em ${b.de}, de ${tx}${ehBR(a.de) !== ehBR(a.para) ? ", com imigração e alfândega" : ""}.`); });
          tr.vs.forEach(x => { if (/confirmar|conferir|n[ãa]o aparece/i.test(x.obs)) add(tr.quem, `❓ voo ${x.voo}: ${x.obs}.`); }); });
        Object.entries(agrupa(tjs, x => x.quem)).forEach(([q, xs]) => { const i = xs.find(x => /ida/i.test(x.sent)), v = xs.find(x => /volta/i.test(x.sent)); if (!i || !v) return; const a = i.vs[0].de, b = v.vs[v.vs.length - 1].para; if (a !== b) add(q, `🚗 Aeroportos diferentes: vai por ${a} e volta por ${b}. Cuidado com o carro no estacionamento${temEst ? " reservado" : ""}.`); });
        return Object.entries(out).map(([s, q]) => ({ s, q: [...q] })); };
      const calAb = {};
      const calViagem = (dlg, t) => { if (!dlg.open) delete calAb[t.title]; // ao abrir, tudo recolhido; ao redesenhar, fica como a pessoa deixou
        const ev = M.agenda.filter(v => v.tk === norm(t.title) && v.ini), tjs = trajetos(t);
        if (!ev.length) { dlg.innerHTML = cab("📅 " + P.esc(t.nome)) + '<p class="empty">Sem datas cadastradas. Peça ao Claude para preencher a aba "Agenda_Viagens" da Base Histórica.</p>'; dlg.showModal(); return; }
        const i0 = dia0(new Date(Math.min(...ev.map(v => v.ini)))), f0 = dia0(new Date(Math.max(...ev.map(v => v.fim || v.ini)))), dv = s => new Set(tjs.filter(x => s.test(x.sent)).flatMap(x => x.vs.flatMap(v => [v.ini, v.fim].filter(Boolean).map(ymd)))), ida = dv(/ida/i), vol = dv(/volta/i);
        const ms = []; for (let m = new Date(i0.getFullYear(), i0.getMonth(), 1); m <= f0 && ms.length < 12; m = new Date(m.getFullYear(), m.getMonth() + 1, 1)) ms.push(m);
        const al = alertasVoo(t), nq = new Set(tjs.map(x => x.quem)).size;
        const ab = calAb[t.title] = calAb[t.title] || new Set(), sec = (k, ic, ti, s, corpo) => `<details class="sec" data-k="${k}" ${ab.has(k) ? "open" : ""}><summary>${ic}<span class="res"><b>${ti}</b><span class="small muted">${s}</span></span></summary><div class="cx">${corpo}</div></details>`, emo = e => `<span class="ic" aria-hidden="true">${e}</span>`;
        const meses = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px">${ms.map(m => { const n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(); let c = "<span></span>".repeat(m.getDay());
          for (let d = 1; d <= n; d++) { const x = new Date(m.getFullYear(), m.getMonth(), d), k = ymd(x), bg = ida.has(k) ? "#0d74ce" : vol.has(k) ? "#b45309" : x >= i0 && x <= f0 ? "color-mix(in srgb, var(--accent) 28%, transparent)" : ""; c += `<span class="dc" style="${bg ? `background:${bg};color:${ida.has(k) || vol.has(k) ? "#fff" : "inherit"};font-weight:700` : "opacity:.5"}">${d}</span>`; }
          return `<div><b class="small">${P.MES[m.getMonth()]}/${m.getFullYear()}</b><div class="gcal small muted">${[..."DSTQQSS"].map(x => `<span>${x}</span>`).join("")}</div><div class="gcal">${c}</div></div>`; }).join("")}</div>
          <div class="legend"><span><i style="height:10px;background:#0d74ce"></i>ida</span><span><i style="height:10px;background:#b45309"></i>volta</span><span><i style="height:10px;background:color-mix(in srgb, var(--accent) 28%, transparent)"></i>viagem</span></div>`;
        // Trajetos por terra: um por chegada e por saída de aeroporto
        const LP = pernas(t), pico = (a, b) => { for (let x = +a; x <= +b; x += 600000) { const d = new Date(x), h = d.getHours(); if (d.getDay() % 6 && ((h >= 7 && h < 10) || (h >= 17 && h < 20))) return true; } return false; };
        const gente = g => nq > 1 ? " · " + [...new Set(g.quem)].join("; ") : "", opm = (max, p, at) => [...new Set(Array.from({ length: max / p + 1 }, (_, i) => i * p).concat(at))].sort((a, b) => a - b).map(v => `<option value="${v}" ${v === at ? "selected" : ""}>${v ? dur(v) : "nenhum"}</option>`).join("");
        const boxPerna = (g, n) => { const { ir, ap, o, m, end } = g, X = g.OP[o], rr = rotas[g.rk], L = LL[ap], op = (q, p, at) => Array.from({ length: q }, (_, i) => `<option value="${i * p}" ${i * p === at ? "selected" : ""}>${i * p}</option>`).join("");
          const q = s => encodeURIComponent(s), mapa = "https://www.google.com/maps/dir/?api=1" + (ir ? (end ? "&origin=" + q(end) : "") + "&destination=" + q(nomeAp(ap)) : "&origin=" + q(nomeAp(ap)) + (end ? "&destination=" + q(end) : "")) + "&travelmode=driving", uber = "https://m.uber.com/ul/?action=setPickup&pickup=my_location" + (ir && L ? `&dropoff%5Blatitude%5D=${L[0]}&dropoff%5Blongitude%5D=${L[1]}&dropoff%5Bnickname%5D=${q(L[2])}` : "");
          const tit = ir ? `${g.casa ? "Ir até" : "Voltar para"} ${P.esc(apn(ap))}` : `De ${P.esc(apn(ap))} até ${g.casa ? "em casa" : g.meio ? "a parada" : "a hospedagem"}`.replace("até em casa", "para casa"), res = ir ? g.sai ? `sair ${X[2]} às ${hm(g.sai)} de ${dma(g.sai)}` : "informe o tempo do trajeto" : g.cheg ? `${X[3]} ≈ ${hm(g.cheg)} de ${dma(g.cheg)}` : `livre ≈ ${hm(g.livre)} de ${dma(g.livre)} · informe o trajeto`;
          return sec("tr" + g.dir + ap + +g.dt, emo(ir ? "🚗" : g.casa ? "🏠" : "🏨"), tit, res + P.esc(gente(g)), `<div class="filters" role="group" aria-label="${ir ? "De onde você sai" : "Para onde você vai"}">${Object.entries(g.OP).map(([k, x]) => `<button type="button" class="chip" data-or="${k}" data-n="${n}" aria-pressed="${k === o}">${x[0]} ${x[1]}</button>`).join("")}</div>
            <details class="mais" ${end ? "" : "open"}><summary>${end ? "Endereço: " + P.esc(end) : "Pôr o endereço (opcional)"}</summary><label class="small muted">${g.sug ? "Sugerido pela reserva: confira. " : ""}Fica só neste aparelho. Vai ao Google quando você tocar em Calcular ou no Maps.<input data-end="${n}" maxlength="160" autocomplete="off" placeholder="${g.casa ? "Rua, número e cidade" : "Hotel, Airbnb ou endereço, com a cidade"}" value="${P.esc(end)}"></label></details>
            ${g.carro ? `<p class="small muted" style="margin:6px 0">🚙 Carro alugado (${P.esc(g.carro.op || "reserva")}): ${ir ? "devolver" : "retirar"} no aeroporto.</p>` : ""}${g.meio ? '<p class="small muted" style="margin:6px 0">🛏️ Parada longa entre voos. Vai ficar no aeroporto? Deixe este trajeto sem preencher.</p>' : ""}${g.est ? `<p class="small muted" style="margin:6px 0">🅿️ ${P.esc(g.est.op || "Estacionamento")} reservado. Some o tempo de ${ir ? "estacionar e chegar ao terminal" : "voltar ao carro"} abaixo.</p>` : ""}
            <div class="tmp"><label>${ir ? "Antes do voo: sala VIP, serviços, carro" : "Serviços no aeroporto ou carro"} <select data-x="${n}">${opm(240, 15, g.x)}</select></label></div>
            ${ir ? "" : `<div class="tmp"><label>${ehBR(g.v.de) !== ehBR(g.v.para) ? "Desembarque, imigração e malas" : "Desembarque e malas"} <select data-l="${n}">${opm(240, 15, g.l)}</select></label></div>`}
            ${fam ? "" : `<div class="filters"><button type="button" class="primary" data-rota="${n}">${rr ? "🔄 Atualizar trajeto" : "🚦 Calcular com trânsito"}</button><button type="button" class="small" data-chave>${chaveR() ? "Chave guardada" : "Ligar o cálculo"}</button></div><div data-rres="${n}" aria-live="polite">${rr ? `<div class="saia">${ir ? rr.ja ? "Saia agora" : `Sair às <b>${hd(new Date(+g.ch - rr.m * 60000), g.ch)}</b>` : `Chegar ${X[3]} ≈ <b>${hd(new Date(+g.livre + rr.m * 60000), g.livre)}</b>`}<span class="small muted" style="display:block">${dur(rr.m)} com o trânsito ${rr.agora ? "de agora" : "previsto para o horário"}, ${P.fmt(rr.km, 0)} km. Calculado às ${hm(rr.em)}. Fonte: Google Maps</span></div><p class="small muted" style="margin:6px 0">Não fica gravado. Para pôr na agenda, escolha o tempo abaixo, com folga.</p>` : ""}</div>`}
            <div class="filters"><a class="btnl" href="${P.esc(mapa)}" target="_blank" rel="noopener noreferrer">🗺️ Ver tempo no Maps</a><a class="btnl" href="${P.esc(uber)}" target="_blank" rel="noopener noreferrer">🚕 Ver preços no Uber</a></div>
            <p class="small muted" style="margin:8px 0 0">${ir ? `No Maps, escolha chegar às <b>${hm(g.ch)}</b> de ${dma(g.ch)}${end ? "" : "; sem endereço, ele parte de onde você está"}.` : `No Maps, escolha sair às <b>${hm(g.livre)}</b> de ${dma(g.livre)}.`} O Uber parte de onde você está${ir && L ? "" : "; escolha o destino lá"}. Os preços aparecem no Uber.</p>
            <div class="tmp"><span>⏱️ Trajeto</span><label><select data-th="${n}" aria-label="Horas">${op(13, 1, Math.floor(m / 60))}</select> h</label><label><select data-tm="${n}" aria-label="Minutos">${op(12, 5, Math.round(m % 60 / 5) * 5 % 60)}</select> min</label></div>
            ${ir ? g.sai ? `<div class="saia">Sair ${X[2]} às <b>${hd(g.sai, g.ch)}</b><span class="small muted" style="display:block">${dur(m)} de trajeto, para estar no aeroporto às ${hm(g.ch)}` : "" : `<div class="saia">${g.cheg ? `Chegar ${X[3]} ≈ <b>${hd(g.cheg, g.dt)}</b>` : `Livre no aeroporto ≈ <b>${hd(g.livre, g.dt)}</b>`}<span class="small muted" style="display:block">Pouso às ${hm(g.dt)}, livre ≈ ${hm(g.livre)}${m ? `, ${dur(m)} de trajeto` : ""}`}${ir && !g.sai ? "" : `${g.em ? ", anotado em " + P.dmy(P.date(g.em)) : g.emp ? ", copiado do outro sentido ou de outra viagem: confira" : ""}. Estimativa: veja de novo antes de sair.</span></div>`}
            ${SP.includes(ap) && m && pico(ir ? g.sai : g.livre, ir ? g.ch : g.cheg) ? '<div class="aviso small" style="margin-top:8px">🚦 Esse trajeto passa pelo horário de pico de São Paulo (7h às 10h ou 17h às 20h). Veja no Maps com esse horário e conte com folga.</div>' : ""}`); };
        // Viagem de carro: uma caixa para a ida e outra para a volta
        const E = estrada(t), boxE = x => { const q = s => encodeURIComponent(s), de = x.ida ? E.casa : E.dest, pa = x.ida ? E.dest : E.casa, rk = [E.tk, x.k, de, pa, x.h].join("|"), rr = rotas[rk], op = (n, p, at) => Array.from({ length: n }, (_, i) => `<option value="${i * p}" ${i * p === at ? "selected" : ""}>${i * p}</option>`).join(""); x.rk = rk;
          const c1 = x.ida ? x.sai : x.che && new Date(x.che - 54e5), c2 = x.ida ? x.sai && new Date(+x.sai + 54e5) : x.che;
          return sec(x.k, emo(x.ida ? "🚗" : "🏠"), x.ida ? "Ir de carro até o destino" : "Voltar de carro para casa", x.sai && x.che ? `sair às ${hm(x.sai)} de ${dma(x.sai)} · chegar ≈ ${hd(x.che, x.sai)}` : "informe o tempo do trajeto", `<div class="tmp"><label>${x.ida ? "Quero chegar lá às" : "Quero sair de lá às"} <input type="time" data-eh="${x.k}" value="${x.h}"></label></div>${x.meu ? "" : `<p class="small muted" style="margin:6px 0">Horário sugerido pelo app. Confira o ${x.ida ? "check-in" : "check-out"} na reserva.</p>`}
            <details class="mais" ${E.casa ? "" : "open"}><summary>Endereços (opcional)</summary><label class="small muted" style="display:block;margin-top:8px">Casa<input style="display:block;width:100%;margin-top:4px" data-ee="casa" maxlength="160" autocomplete="off" placeholder="Rua, número e cidade" value="${P.esc(E.casa)}"></label><label class="small muted" style="display:block;margin-top:8px">${E.sug ? "Destino, sugerido pelo nome da viagem: confira" : "Destino"}<input style="display:block;width:100%;margin-top:4px" data-ee="${P.esc(E.ek)}" maxlength="160" autocomplete="off" placeholder="Hotel, casa ou endereço, com a cidade" value="${P.esc(E.dest)}"></label><p class="small muted">Ficam só neste aparelho. Vão ao Google quando você tocar em Calcular ou no Maps.</p></details>
            <div class="tmp"><label>Paradas no caminho <select data-ep="${x.k}">${opm(240, 15, x.p)}</select></label></div>
            ${fam ? "" : `<div class="filters"><button type="button" class="primary" data-er="${x.k}">${rr ? "🔄 Atualizar trajeto" : "🚦 Calcular com trânsito"}</button><button type="button" class="small" data-chave>${chaveR() ? "Chave guardada" : "Ligar o cálculo"}</button></div><div data-eres="${x.k}" aria-live="polite">${rr ? `<div class="saia">${x.ida ? `Sair de casa às <b>${hd(new Date(x.che - (rr.m + x.p) * 6e4), x.che)}</b>` : `Chegar em casa ≈ <b>${hd(new Date(+x.sai + (rr.m + x.p) * 6e4), x.sai)}</b>`}<span class="small muted" style="display:block">${dur(rr.m)} com o trânsito ${rr.agora ? "de agora" : "previsto para o horário"}, ${P.fmt(rr.km, 0)} km. Calculado às ${hm(rr.em)}. Fonte: Google Maps</span></div><p class="small muted" style="margin:6px 0">Não fica gravado. Para pôr na agenda, escolha o tempo abaixo, com folga.</p>` : ""}</div>`}
            <div class="filters"><a class="btnl" href="${P.esc("https://www.google.com/maps/dir/?api=1" + (de ? "&origin=" + q(de) : "") + (pa ? "&destination=" + q(pa) : "") + "&travelmode=driving")}" target="_blank" rel="noopener noreferrer">🗺️ Ver tempo no Maps</a></div>
            <div class="tmp"><span>⏱️ Trajeto</span><label><select data-eth="${x.k}" aria-label="Horas">${op(16, 1, Math.floor(x.m / 60))}</select> h</label><label><select data-etm="${x.k}" aria-label="Minutos">${op(12, 5, Math.round(x.m % 60 / 5) * 5 % 60)}</select> min</label></div>
            ${x.sai && x.che ? `<div class="saia">${x.ida ? `Sair de casa às <b>${hd(x.sai, x.che)}</b>` : `Chegar em casa ≈ <b>${hd(x.che, x.sai)}</b>`}<span class="small muted" style="display:block">${dur(x.m)} de trajeto${x.p ? " e " + dur(x.p) + " de paradas" : ""}${x.cop ? ", copiado da ida: confira" : ""}. Estimativa: veja o trânsito antes de sair.</span></div>` : ""}
            ${c1 && c2 && pico(c1, c2) ? '<div class="aviso small" style="margin-top:8px">🚦 Passa pelo horário de pico de São Paulo (7h às 10h ou 17h às 20h). Conte com folga.</div>' : ""}`); };
        // Linha do tempo de cada grupo, da porta de saída à porta de chegada
        const lt = (ic, h, d, s, n) => `<div class="itv lin small" style="justify-content:space-between"><span><span aria-hidden="true">${ic}</span> ${s}</span>${h ? `<b style="white-space:nowrap">${h}<span class="muted" style="font-weight:400"> ${dma(d)}</span></b>` : `<button type="button" class="small" data-pp="${n}">Informar</button>`}</div>`;
        const linhasP = tr => tr.vs.map(v => { const a = LP.findIndex(g => g.ir && g.vs.includes(v)), b = LP.findIndex(g => !g.ir && g.vs.includes(v)), g = LP[a], k = LP[b]; return (g ? lt(g.OP[g.o][0], g.sai && hm(g.sai), g.sai, "Sair " + g.OP[g.o][2], a) + lt("🏢", hm(g.ch), g.ch, "Estar em " + P.esc(apn(g.ap))) : "") + lt("🛫", hm(v.ini), v.ini, `Voo ${P.esc(v.de)} → ${P.esc(v.para)}`) + (v.fim ? lt("🛬", hm(v.fim), v.fim, "Pouso em " + P.esc(apn(v.para))) : "") + (k ? lt("🧳", "≈ " + hm(k.livre), k.livre, "Livre no aeroporto") + lt(k.OP[k.o][0], k.cheg && "≈ " + hm(k.cheg), k.cheg, "Chegar " + k.OP[k.o][3], b) : ""); }).join("");
        const gpp = new Map(); tjs.forEach(tr => { const h = linhasP(tr); gpp.set(h, (gpp.get(h) || []).concat(tr)); });
        const porta = tjs.length ? sec("pp", emo("🚪"), "Porta a porta", "da saída até a chegada, ida e volta", [...gpp].sort((a, b) => a[1][0].vs[0].ini - b[1][0].vs[0].ini).map(([h, xs]) => `<h3 class="catv">${/volta/i.test(xs[0].sent) ? "↩️ Volta" : /ida/i.test(xs[0].sent) ? "🛫 Ida" : P.esc(xs[0].sent)}${nq > 1 ? " · " + P.esc(xs.map(x => x.quem).join("; ")) : ""}</h3>${h}`).join("") + '<p class="small muted">Horários locais. ≈ é estimativa: 30 minutos para sair do aeroporto em voo nacional e 90 em chegada internacional. Carro alugado soma mais 30. São valores do app, não da companhia: mude em cada trajeto.</p>') : E ? sec("pp", emo("🚪"), "Porta a porta", "de carro, ida e volta", `<h3 class="catv">🚗 Ida</h3>${lt("🏠", E.ida.sai && hm(E.ida.sai), E.ida.sai, "Sair de casa", "eida")}${lt("🏨", hm(E.ida.che), E.ida.che, "Chegar ao destino")}<h3 class="catv">↩️ Volta</h3>${lt("🏨", hm(E.volta.sai), E.volta.sai, "Sair do destino")}${lt("🏠", E.volta.che && "≈ " + hm(E.volta.che), E.volta.che, "Chegar em casa", "evolta")}<p class="small muted">Vai de avião? Os horários do voo aparecem aqui quando ele entrar na agenda.</p>`) : "";
        const voos = tjs.map((tr, k) => { const u = tr.vs[tr.vs.length - 1]; return sec("tj" + k, icone("aviao", /volta/i.test(tr.sent) ? "#b45309" : "#0d74ce", 30), P.esc(tr.sent.charAt(0).toUpperCase() + tr.sent.slice(1) + " · " + tr.quem), `${P.esc(tr.vs[0].de)} → ${P.esc(u.para)} · ${dma(tr.vs[0].ini)} às ${hm(tr.vs[0].ini)}${tr.vs.length > 1 ? ` · ${tr.vs.length - 1} ${tr.vs.length === 2 ? "conexão" : "conexões"}` : ""}`,
          tr.vs.map((v, i) => `<div class="perna"><b>${P.esc(v.de)} → ${P.esc(v.para)}</b> <span class="small muted">voo ${P.esc(v.voo)} ${P.esc(v.op)}</span><div class="small">Reserva <b>${P.esc(v.res)}</b></div><div class="h4t">${i ? "" : `<span>🏢 Estar no aeroporto<b>${hm(chegarAp(tr, v))}</b>${dma(chegarAp(tr, v))}</span>`}<span>🚪 Embarque (estimado)<b>${hm(embarque(tr, v))}</b>${dma(embarque(tr, v))}</span><span>🛫 Decolagem<b>${hm(v.ini)}</b>${dma(v.ini)}</span><span>🛬 Chegada<b>${v.fim ? hm(v.fim) : "—"}</b>${v.fim ? dma(v.fim) : ""}</span></div><div class="filters"><button type="button" data-qr="${ev.indexOf(v)}">🎫 QR</button>${sitVoo(v) ? `<a class="btnl" href="${P.esc(sitVoo(v))}" target="_blank" rel="noopener noreferrer">📡 Situação do voo</a>` : ""}</div></div>`).join("")); }).join("");
        const TP = { hospedagem: ["🏨", "Hospedagem"], carro: ["🚙", "Carro"], estacionamento: ["🅿️", "Estacionamento"], ingresso: ["🎟️", "Ingresso"] };
        const outros = ev.filter(v => v.tipo !== "voo").map((v, k) => { const x = TP[v.tipo] || ["📌", String(v.tipo)]; return sec("ou" + k, emo(x[0]), P.esc(x[1]), P.esc([v.op, v.de].filter(Boolean).join(" · ")) + ` · ${dma(v.ini)}${v.fim ? " a " + dma(v.fim) : ""}`, `<div>${v.res ? `Reserva <b>${P.esc(v.res)}</b>` : "Sem código de reserva"}</div><div class="small muted">${dma(v.ini)}${v.ini.getHours() ? " " + hm(v.ini) : ""} a ${v.fim ? dma(v.fim) + (v.fim.getHours() ? " " + hm(v.fim) : "") : "—"}${v.obs ? " · " + P.esc(v.obs) : ""}</div><div class="filters"><button type="button" data-qr="${ev.indexOf(v)}">🎫 QR</button></div>`); }).join("");
        dlg.innerHTML = cab("📅 " + P.esc(t.nome)) + `<div class="filters" style="margin-top:8px"><button class="primary" data-qr="">🎫 QR e reservas</button><button data-ics>📅 Pôr na agenda</button><button data-tudo></button></div>
          ${porta}${sec("dias", emo("📅"), "Dias da viagem", `${dma(i0)} a ${dma(f0)}`, meses)}
          ${al.length ? sec("al", emo("🔔"), al.length === 1 ? "1 alerta" : al.length + " alertas", "horários, conexões e documentos", al.map(a => `<div class="aviso small" style="margin:6px 0">${P.esc(a.s)}${nq > 1 ? ` <span class="muted">(${P.esc(a.q.join("; "))})</span>` : ""}</div>`).join("")) : ""}
          ${LP.length || E ? '<h3 class="catv">Trajetos por terra</h3>' : ""}${LP.map(boxPerna).join("")}${E ? boxE(E.ida) + boxE(E.volta) : ""}${LP.length || E ? '<h3 class="catv">Voos e reservas</h3>' : ""}${voos || '<p class="empty">Viagem sem voo cadastrado.</p>'}${outros}
          ${sec("info", emo("ℹ️"), "Como os horários são calculados", "toque para ler", '<p class="small muted" style="margin:0">Horários locais, da aba "Agenda_Viagens". Estar no aeroporto: 2h antes (voo nacional) ou 4h (internacional), como pede a Azul. Embarque estimado: 40 ou 60 minutos antes. Confirme no app da companhia na véspera. Depois do pouso, o app soma o tempo de desembarque, os serviços e o trajeto que você escolheu. O botão Calcular mostra a previsão do Google na hora. A situação do voo abre em outro site e só mostra dados perto da data.</p>')}`;
        const secs = [...dlg.querySelectorAll("details.sec")], bt = dlg.querySelector("[data-tudo]"), rot = () => { bt.textContent = secs.every(d => d.open) ? "⊟ Recolher tudo" : "⊞ Abrir tudo"; }, refaz = () => { const y = dlg.scrollTop; calViagem(dlg, t); dlg.scrollTop = y; }, muda = f => { const T = traj(); f(T); gravaLS("paineis_via_traj", T); refaz(); };
        rot(); secs.forEach(d => d.ontoggle = () => { if (!d.isConnected) return; d.open ? ab.add(d.dataset.k) : ab.delete(d.dataset.k); rot(); });
        bt.onclick = () => { const o = !secs.every(d => d.open); secs.forEach(d => d.open = o); };
        dlg.querySelectorAll("[data-qr]").forEach(b => b.onclick = () => abreQR(t, b.dataset.qr === "" ? null : ev[+b.dataset.qr]));
        dlg.querySelector("[data-ics]").onclick = () => P.ics(t.nome, agendaV(t));
        dlg.querySelectorAll("[data-or]").forEach(b => b.onclick = () => muda(T => { T.orig[LP[+b.dataset.n].ok] = b.dataset.or; }));
        dlg.querySelectorAll("[data-pp]").forEach(b => b.onclick = () => { const g = LP[+b.dataset.pp], d = secs.find(x => x.dataset.k === (g ? "tr" + g.dir + g.ap + +g.dt : b.dataset.pp)); d.open = true; d.scrollIntoView({ block: "start" }); });
        dlg.querySelectorAll("[data-x]").forEach(i => i.onchange = () => muda(T => { T.x[LP[+i.dataset.x].id] = +i.value; })); dlg.querySelectorAll("[data-l]").forEach(i => i.onchange = () => muda(T => { T.l[LP[+i.dataset.l].id] = +i.value; }));
        dlg.querySelectorAll("[data-end]").forEach(i => i.onchange = () => muda(T => { T.end[LP[+i.dataset.end].ek] = i.value.trim(); }));
        dlg.querySelectorAll("[data-th],[data-tm]").forEach(i => i.onchange = () => { const n = i.dataset.th || i.dataset.tm, m = 60 * +dlg.querySelector(`[data-th="${n}"]`).value + +dlg.querySelector(`[data-tm="${n}"]`).value; muda(T => { T.t[LP[+n].tc] = { m, em: ymd(new Date()) }; }); });
        const mudaE = f => muda(T => { T.c = T.c || {}; f(T.c[E.tk] = T.c[E.tk] || {}); }), ch = (k, a) => a + (k === "eida" ? "i" : "v");
        dlg.querySelectorAll("[data-eh]").forEach(i => i.onchange = () => { if (/^\d\d:\d\d/.test(i.value)) mudaE(c => { c[ch(i.dataset.eh, "h")] = i.value.slice(0, 5); }); });
        dlg.querySelectorAll("[data-ep]").forEach(i => i.onchange = () => mudaE(c => { c[ch(i.dataset.ep, "p")] = +i.value; }));
        dlg.querySelectorAll("[data-ee]").forEach(i => i.onchange = () => muda(T => { T.end[i.dataset.ee] = i.value.trim(); }));
        dlg.querySelectorAll("[data-eth],[data-etm]").forEach(i => i.onchange = () => { const k = i.dataset.eth || i.dataset.etm; mudaE(c => { c[ch(k, "m")] = 60 * +dlg.querySelector(`[data-eth="${k}"]`).value + +dlg.querySelector(`[data-etm="${k}"]`).value; }); });
        dlg.querySelectorAll("[data-er]").forEach(b => b.onclick = async () => { const x = b.dataset.er === "eida" ? E.ida : E.volta, cx = dlg.querySelector(`[data-eres="${x.k}"]`), diz = s => { cx.innerHTML = `<div class="aviso small">${P.esc(s)}</div>`; };
          if (!chaveR()) return abreChave(refaz); if (!E.casa || !E.dest) return diz("Escreva os dois endereços primeiro."); b.disabled = true; b.textContent = "Calculando…";
          try { rotas[x.rk] = await calcE(E, x); if (b.isConnected) refaz(); } catch (e) { diz(e.message); b.disabled = false; b.textContent = "🔄 Tentar de novo"; } });
        dlg.querySelectorAll("[data-chave]").forEach(b => b.onclick = () => abreChave(refaz));
        dlg.querySelectorAll("[data-rota]").forEach(b => b.onclick = async () => { const n = b.dataset.rota, g = LP[+n], cx = dlg.querySelector(`[data-rres="${n}"]`), diz = s => { cx.innerHTML = `<div class="aviso small">${P.esc(s)}</div>`; };
          if (!chaveR()) return abreChave(refaz); if (!g.end) return diz("Escreva o endereço primeiro."); b.disabled = true; b.textContent = "Calculando…";
          try { rotas[g.rk] = await calcPerna(g); if (b.isConnected) refaz(); } catch (e) { diz(e.message); b.disabled = false; b.textContent = "🔄 Tentar de novo"; } });
        if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
      };
      const vip = (dlg, t) => {
        const tjs = trajetos(t), K = "via_benef", pad = /estacionamento/i;
        // Serviços: o tipo da planilha decide; beleza, massagem e descanso saem também do nome e da regra
        const tx = b => [b.tipo, b.nome, b.regra].join(" ");
        const SV = [["Sala VIP", "🛋️", b => /sala/i.test(b.tipo)], ["Alimentação", "🍔", b => /restaurante/i.test(b.tipo)], ["Beleza", "💇", b => /beleza|cabelo|unha|manicure|barbe/i.test(tx(b))], ["Massagem", "💆", b => /massag/i.test(tx(b))], ["Descanso", "🛏️", b => /dormir|descanso/i.test(tx(b))], ["Trabalho", "💻", b => /trabalho|cowork/i.test(tx(b))], ["Fila rápida", "⚡", b => /fast pass|fila r[áa]pida/i.test(tx(b))], ["Estacionar", "🅿️", b => pad.test(b.tipo)]];
        SV.push(["Outros", "✨", b => !SV.slice(0, 8).some(s => s[2](b))]); let sv = null, sn = null, uu = null;
        // Cada passagem por um aeroporto: quando, em que sentido e se é embarque ou chegada
        const usos = []; tjs.forEach(tr => tr.vs.forEach((v, i) => { const add = (ap, mom, d) => { const id = ap + "|" + tr.sent + "|" + mom, u = usos.find(x => x.id === id); u ? u.quem.add(tr.quem) : usos.push({ id, ap, sent: tr.sent, mom, d, quem: new Set([tr.quem]) }); };
          add(v.de, "embarque", v.ini); if (i === tr.vs.length - 1 && v.fim) add(v.para, "desembarque", v.fim); }));
        usos.sort((a, b) => a.d - b.d);
        const go = () => { const st = lerLS(K, {}), mk = new Set(st[t.title] || []), aps = [...new Set(usos.map(u => u.ap))], rot = [], serve = (b, ap) => usos.some(u => u.ap === ap && b.quando.split(" ").includes(u.mom));
          usos.forEach(u => M.benef.filter(b => b.aps.includes(u.ap)).forEach(b => b.progs.forEach(pg => { if (mk.has([u.id, pg, b.nome].join("|")) && b.quando.split(" ").includes(u.mom)) rot.push({ u, b, pg }); })));
          // Passos depois do serviço: ida ou volta e, em seguida, embarque ou desembarque
          const sents = [...new Set(usos.map(u => u.sent))], usoAt = usos.find(u => u.id === uu) || null, conta = u => M.benef.filter(b => b.aps.includes(u.ap) && SV[sv][2](b) && b.quando.split(" ").includes(u.mom)).length, ops = n => n ? n + (n === 1 ? " opção" : " opções") : "nenhuma opção", mai = s => s.charAt(0).toUpperCase() + s.slice(1);
          const cart = (at, ic, ti, s, n) => `<button type="button" ${at} ${n ? "" : "disabled"}><span aria-hidden="true">${ic}</span><div style="min-width:0"><b>${ti}</b><div class="small muted">${s}</div><div class="small">${ops(n)}</div></div></button>`;
          const passo = sv === null || sv < 0 || usoAt ? "" : !sn ? `<h3 class="catv"><span>É na ida ou na volta?</span></h3><div class="escolhas">${sents.map(s => { const us = usos.filter(u => u.sent === s); return cart(`data-sn="${P.esc(s)}"`, /volta/i.test(s) ? "↩️" : "✈️", P.esc(mai(s)), `${dma(us[0].d)} · ${[...new Set(us.map(u => P.esc(apn(u.ap))))].join(", ")}`, us.reduce((a, u) => a + conta(u), 0)); }).join("")}</div>`
            : `<h3 class="catv"><span>Embarque ou desembarque?</span></h3><div class="escolhas">${usos.filter(u => u.sent === sn).map(u => cart(`data-uu="${P.esc(u.id)}"`, u.mom === "embarque" ? "🛫" : "🛬", `${mai(u.mom)} em ${P.esc(apn(u.ap))}`, `${u.mom === "embarque" ? "antes do voo das" : "depois da chegada às"} ${hm(u.d)} de ${dma(u.d)}`, conta(u))).join("")}</div>`;
          const corpo = sv === null || passo ? "" : (usoAt ? [usoAt.ap] : aps).map(ap => { const us = usoAt ? [usoAt] : usos.filter(u => u.ap === ap), bs = M.benef.filter(b => b.aps.includes(ap) && (sv < 0 || (SV[sv][2](b) && us.some(u => b.quando.split(" ").includes(u.mom))))), progs = [...new Set(bs.flatMap(b => b.progs))].sort((a, b) => (a < b ? 1 : -1));
            return `<h3 class="catv">${icone("aviao", "#0d74ce", 26)}<span>${P.esc(ap)} <span class="small muted">${us.map(u => `${P.esc(u.sent)}: ${u.mom} ${dma(u.d)} ${hm(u.d)}`).join(" · ")}</span></span></h3>${progs.map(pg => { const cs = M.cartoes.filter(c => c.prog === pg), pc = agrupa(cs, c => c.cartao), op = bs.filter(b => b.progs.includes(pg));
              return `<details class="viagem"><summary><span><b>${P.esc(pg)}</b></span><span class="small muted">${op.length} ${op.length === 1 ? "opção" : "opções"}</span></summary><div class="dentro">${cs.length ? `<div class="aviso small" style="border-color:var(--good)">${Object.entries(pc).map(([c, xs]) => `<div><b>${P.esc(c)}</b>: ${xs.map(x => P.esc(x.pessoa) + (/ativo/i.test(x.sit) ? "" : ` (${P.esc(x.sit.toLowerCase())})`)).join(", ")}</div>`).join("")}</div><details class="mais"><summary>Regras de acesso dos cartões</summary>${[...new Set(cs.map(c => c.regra && c.cartao + ": " + c.regra).filter(Boolean))].map(r => `<div class="m">${P.esc(r)}</div>`).join("")}</details>` : pad.test(pg) ? "" : '<p class="small muted">Nenhum cartão cadastrado para este programa.</p>'}
                ${op.map(b => { const vale = us.filter(u => b.quando.split(" ").includes(u.mom)); const ok = vale.some(u => mk.has([u.id, pg, b.nome].join("|"))); return `<details class="sala"><summary><span class="ic" aria-hidden="true">${(SV.find(s => s[2](b)) || ["", "✨"])[1]}</span><span class="res"><b>${P.esc(b.nome)}</b><span class="small muted">${P.esc([b.tipo, b.hora].filter(Boolean).join(" · "))}</span></span>${ok ? '<span class="pill good">✓ vou usar</span>' : ""}</summary><div class="small cx"><div>📍 ${P.esc(b.onde || "local a conferir")}</div><div class="muted">${[b.hora && "🕐 " + b.hora, b.regra].filter(Boolean).map(P.esc).join(" · ")}</div>${b.sit ? `<div class="muted">⚠ ${P.esc(b.sit)}</div>` : ""}<div class="muted">Fonte de ${b.data ? P.dmy(b.data) : "data não informada"} ${link(b.fonte, "ver")} ${P.safeUrl(b.link) ? link(b.link, "reservar") : ""}</div>
                  ${vale.length ? vale.map(u => { const id = [u.id, pg, b.nome].join("|"); return `<label class="ck"><input type="checkbox" data-mk="${P.esc(id)}" ${mk.has(id) ? "checked" : ""}> Usar na ${P.esc(u.sent)} (${u.mom === "embarque" ? "antes de embarcar" : "ao chegar"})</label>`; }).join("") : '<div class="muted">Não serve nesta viagem: só vale antes de embarcar.</div>'}</div></details>`; }).join("")}</div></details>`; }).join("") || `<p class="small muted">${sv < 0 ? "Nada cadastrado" : P.esc(SV[sv][0]) + ": nada cadastrado"} para este aeroporto nesta viagem. Veja no app Visa Airport Companion ou no LoungeKey.</p>`}`; }).join("");
          const qs = SV.map((s, i) => { const l = aps.map(ap => [ap, M.benef.filter(b => b.aps.includes(ap) && s[2](b) && serve(b, ap)).length]).filter(x => x[1]); return { i, s, l }; }), tem = qs.filter(q => q.l.length), sem = qs.filter(q => !q.l.length && q.i < 8);
          const menu = sv === null ? `<h3 class="catv"><span>O que você procura?</span></h3><div class="escolhas duas">${tem.map(q => `<button type="button" data-sv="${q.i}"><span aria-hidden="true">${q.s[1]}</span><div style="min-width:0"><b>${q.s[0]}</b><div class="small muted">${q.l.map(x => `${P.esc(x[0])} ${x[1]}`).join(" · ")}</div></div></button>`).join("")}<button type="button" data-sv="-1"><span aria-hidden="true">📋</span><b>Ver tudo</b></button></div><p class="small muted">O número é a quantidade de opções que servem nos horários desta viagem.${sem.length ? ` Sem opção cadastrada: ${sem.map(q => q.s[0].toLowerCase()).join(", ")}.` : ""}</p>`
            : `<div class="lin" style="justify-content:space-between;margin:12px 0"><b>${sv < 0 ? "📋 Todos os serviços" : [SV[sv][1] + " " + SV[sv][0], sn && P.esc(mai(sn)), usoAt && mai(usoAt.mom)].filter(Boolean).join(" › ")}</b><button type="button" class="small" data-vt>← Voltar</button></div>`;
          rot.sort((a, b) => a.u.d - b.u.d); const y = dlg.scrollTop, ab = new Set([...dlg.querySelectorAll("details")].map((d, i) => d.open ? i : -1));
          dlg.innerHTML = cab("⭐ Benefícios VIP · " + P.esc(t.nome)) + (usos.length ? `<div class="roteiro" ${sv === null || rot.length ? "" : "hidden"}><b>Roteiro de benefícios</b>${rot.map(r => `<div class="small" style="margin-top:6px">✅ ${dma(r.u.d)} · ${P.esc(r.u.sent)} · ${P.esc(r.u.ap)}: <b>${P.esc(r.b.nome)}</b> ${r.u.mom === "embarque" ? `antes do voo das ${hm(r.u.d)}` : `depois da chegada às ${hm(r.u.d)}`}<div class="muted">${P.esc(r.pg)}${r.b.onde ? " · " + P.esc(r.b.onde) : ""}</div></div>`).join("") || '<p class="small muted" style="margin:4px 0 0">Escolha um serviço e marque o que pretende usar.</p>'}</div>
            <div class="aviso small" style="margin:10px 0" ${sv === null || usoAt || sv < 0 ? "" : "hidden"}>💡 Dá para trocar o cartão no app Visa Airport Companion e usar o benefício de novo. Cadastre os cartões no app antes da viagem e confira a cota de cada um.</div>${menu}${passo}${corpo ? '<button type="button" class="small" data-salas></button>' : ""}${corpo}` : '<p class="empty">Viagem sem voo cadastrado, então não há aeroporto para mostrar.</p>') + '<p class="small muted">As marcações ficam neste aparelho. Salas e regras vêm de sites de viagem e mudam: confira no app antes de ir.</p>';
          dlg.querySelectorAll("details").forEach((d, i) => { if (ab.has(i)) d.open = true; }); dlg.scrollTop = y;
          const vai = () => { dlg.querySelectorAll("details").forEach(d => d.remove()); go(); const l = dlg.querySelector("[data-vt]") || dlg.querySelector("[data-sv]"); if (l) l.focus({ preventScroll: true }); if (sv === null || !l) dlg.scrollTop = 0; else l.scrollIntoView({ block: "center" }); };
          dlg.querySelectorAll("[data-sv]").forEach(b => b.onclick = () => { sv = +b.dataset.sv; uu = null; sn = sv >= 0 && sents.length === 1 ? sents[0] : null; vai(); });
          dlg.querySelectorAll("[data-sn]").forEach(b => b.onclick = () => { sn = b.dataset.sn; vai(); });
          dlg.querySelectorAll("[data-uu]").forEach(b => b.onclick = () => { uu = b.dataset.uu; vai(); });
          dlg.querySelectorAll("[data-vt]").forEach(b => b.onclick = () => { if (uu) uu = null; else if (sn && sents.length > 1) sn = null; else { sn = null; sv = null; } vai(); });
          const sl = [...dlg.querySelectorAll("details.sala")], bs = dlg.querySelector("[data-salas]"), rs = () => { if (bs) bs.textContent = sl.every(d => d.open) ? "⊟ Recolher todas" : "⊞ Abrir todas"; };
          if (bs) { bs.hidden = sl.length < 2; rs(); sl.forEach(d => d.ontoggle = rs); bs.onclick = () => { const o = !sl.every(d => d.open); sl.forEach(d => d.open = o); if (o) dlg.querySelectorAll("details.viagem").forEach(d => d.open = true); }; }
          dlg.querySelectorAll("[data-mk]").forEach(c => c.onchange = () => { const s = lerLS(K, {}), m = new Set(s[t.title] || []); c.checked ? m.add(c.dataset.mk) : m.delete(c.dataset.mk); s[t.title] = [...m]; gravaLS(K, s); go(); }); };
        dlg.innerHTML = ""; go(); dlg.showModal(); dlg.scrollTop = 0;
      };
      if (X) { Object.assign(X, { vip, cal: calViagem, calc, alertasVoo }); return; }
      el.addEventListener("click", ev => {
        const b = ev.target.closest("[data-a]"); if (!b) return;
        ev.preventDefault();
        const t = M.trips[+b.dataset.t]; if (!t) return;
        const a = b.dataset.a, dlg = el.querySelector("dialog");
        if (a === "cal") return calViagem(dlg, t);
        if (a === "vip") return vip(dlg, t);
        if (a === "moe") return abreMoedas(t); if (a === "pag") return abrePagar(t); if (a === "calc") return abreCalc(t);
        if (a === "lista") return abreLista(t);
        if (a === "docs") return abreLinks(t);
        if (a === "div") return abreDiv(t);
        if (a === "pass") return abreDocs();
        if (a === "gasto") return P.mais("gasto", { viagem: viagemN(t) });
        if (a === "semfoto") { localStorage.removeItem(FK(t)); return draw(); }
        const st = ld(), s = st[t.title] = st[t.title] || {};
        s.off = s.off || []; s.add = s.add || []; s.skip = s.skip || [];
        const hoje = new Date().toLocaleDateString("pt-BR");
        if (a === "hide" || a === "show") { const o = new Set(st._ocultas || []); a === "hide" ? o.add(t.title) : o.delete(t.title); st._ocultas = [...o]; sv(st); draw(); return; }
        if (a === "off") s.off.push(b.dataset.k);
        if (a === "on") s.off = s.off.filter(k => k !== b.dataset.k);
        if (a === "rm") s.add.splice(+b.dataset.j, 1);
        if (a === "skip") s.skip.push(b.dataset.c);
        if (a === "unskip") s.skip = s.skip.filter(c => c !== b.dataset.c);
        if (a === "sugadd") s.add.push({ item: b.dataset.c, d: hoje });
        if (a === "add") { const inp = el.querySelector(`[data-in="${b.dataset.t}"]`); const v = (inp && inp.value || "").trim(); if (!v) return; s.add.push({ item: v, d: hoje }); }
        sv(st); draw();
      });
      el.addEventListener("keydown", ev => { if (ev.key === "Enter" && ev.target.matches("[data-in]")) el.querySelector(`[data-a="add"][data-t="${ev.target.dataset.in}"]`)?.click(); });
      // Foto: reduzida e guardada só neste aparelho (apagada ao sair da conta)
      el.addEventListener("change", ev => { const i = ev.target.closest("[data-foto]"); if (!i || !i.files[0]) return; const t = M.trips[+i.dataset.foto], r = new FileReader();
        r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 480 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
          try { localStorage.setItem(FK(t), c.toDataURL("image/jpeg", 0.75)); draw(); } catch (e) { alert("Não coube na memória do aparelho."); } }; im.onerror = () => alert("Não consegui abrir essa imagem."); im.src = r.result; }; r.readAsDataURL(i.files[0]); });
      draw();
    }

    function oportunidades(el) {
      const T = [["pass", "Passagens", passagens, "✈️"], ["promo", "Promoções de pontos", promocoes, "🏷️"], ["hist", "Histórico de preços", historico, "📈"]];
      let sub = sessionStorage.getItem("via_opp"); if (!T.some(t => t[0] === sub)) sub = "pass";
      el.innerHTML = `<div class="subtabs tres" role="group" aria-label="Tópicos">${T.map(t => `<button data-s="${t[0]}"><span aria-hidden="true">${t[3]}</span>${t[1]}</button>`).join("")}</div><div id="opBody"></div>`;
      const body = el.querySelector("#opBody");
      const go = s => { sub = s; sessionStorage.setItem("via_opp", s); el.querySelectorAll("[data-s]").forEach(b => b.setAttribute("aria-pressed", b.dataset.s === s)); body.innerHTML = ""; T.find(t => t[0] === s)[2](body); };
      el.querySelectorAll("[data-s]").forEach(b => b.onclick = () => go(b.dataset.s));
      go(sub);
    }

    // Custo pelo milheiro de hoje; sem milhas no alerta, vale o custo gravado
    function cpmFam(f) { const x = M.saldos.find(s => famDe(s.prog) === f && s.cpm !== null); return x ? x.cpm : null; }
    function custoDe(a) { const c = cpmFam(famDe(a.prog)) ?? a.cpm; return a.milhas && c ? { v: a.milhas / 1000 * c + (a.taxas || 0), cpm: c, semTaxa: a.taxas === null } : { v: a.custo, cpm: null }; }
    function trechoK(a) { return destK(a.dest) + (soIda(a) ? "|ida" : "") + (exec(a) ? "|exec" : "|eco"); }

    // Moedas do destino do alerta, com a calculadora já montada
    function botL(dest) { const l = lugarA(dest); return l.cods.length && M.moedas.length ? `<div class="m">💱 ${P.esc(nomesM(l))}${M.formas.length ? ` <button type="button" class="small" data-lu="${P.esc(dest)}">🧮 Calculadora</button>` : ""}</div>` : ""; };
    function ligaL(el) { el.querySelectorAll("[data-lu]").forEach(b => b.onclick = () => { const l = lugarA(b.dataset.lu); abreCalc(viagemL((l.p.length ? l.p : l.f).map(x => x.n).join(", "), l)); }); }

    function passagens(el) {
      let soEmitir = sessionStorage.getItem("via_emit") === "1", dias = +sessionStorage.getItem("via_dias") || 15; const abertos = new Set();
      const porT = agrupa(M.alertas.filter(a => a.pag), trechoK), med = {}; Object.entries(porT).forEach(([k, xs]) => med[k] = { m: mediana(xs.map(a => a.pag)), n: xs.length });
      const hoje = dia0(new Date());
      const draw = () => {
        const al = M.alertas.filter(a => a.d && days(a.d) >= -dias && !/expirad|encerrad/i.test(a.rec) && (!soEmitir || /EMITIR/i.test(a.rec)) && !(janela(a.per) && janela(a.per).fim < hoje)).map(a => {
          const c = custoDe(a), m = med[trechoK(a)]; return { a, c, m, ec: m && m.m && c.v ? (m.m - c.v) / m.m : null }; });
        const gs = Object.entries(agrupa(al, x => famDe(x.a.prog))).map(([f, xs]) => ({ f, xs: xs.sort((p, q) => !!p.c.semTaxa - !!q.c.semTaxa || (q.ec ?? -9) - (p.ec ?? -9)) })).sort((p, q) => (q.xs[0].ec ?? -9) - (p.xs[0].ec ?? -9));
        el.innerHTML = `<section class="card topo"><h2>${al.length} ${al.length === 1 ? "passagem" : "passagens"} saindo de SP</h2><p class="sub">Toque no programa. Da maior para a menor economia sobre o preço mediano do trecho.</p>
          <div class="filters"><label><input type="checkbox" id="emit" ${soEmitir ? "checked" : ""} style="min-height:auto"> Só "emitir milhas"</label>
            <label>Alertas dos últimos <select id="dd">${[7, 15, 30, 90].map(n => `<option value="${n}" ${n === dias ? "selected" : ""}>${n} dias</option>`).join("")}</select></label></div></section><div class="grade">
          ${gs.map(g => `<details class="card recolhe lc" style="--c1:${corF(g.f)}" data-g="${P.esc(g.f)}" ${abertos.has(g.f) ? "open" : ""}><summary>${lcT(badge(g.f, 44), P.esc(g.f), `${g.xs.length} ${g.xs.length === 1 ? "oferta" : "ofertas"}`, g.xs[0].ec !== null ? `<span class="${g.xs[0].ec > 0 ? "up" : "down"}">${P.pct(g.xs[0].ec, 0)}</span><small>${g.xs[0].ec > 0 ? "melhor economia" : "mais caro"}</small>` : "")}</summary><div class="list lcx">${g.xs.map(({ a, c, m, ec }, i) => { const ix = M.alertas.indexOf(a);
            return `<div class="item"><div class="t lin" style="flex-wrap:wrap"><span class="muted">${i + 1}º</span><span>${P.esc(a.orig)} → ${P.esc(a.dest)}</span>${ec !== null ? `<span class="pill ${ec > 0 ? "good" : "bad"}">${ec > 0 ? P.pct(ec, 0) + " de economia" : P.pct(-ec, 0) + " mais caro"}</span>` : '<span class="pill">sem mediana</span>'}</div>
            <div class="m">${P.dm(a.d)} · ${P.esc(a.prog)} · ${P.esc(a.cab || "")}${a.milhas ? " · " + P.fmt(a.milhas) + " milhas " + (soIda(a) ? "só ida" : "ida e volta") : ""}${a.per ? " · " + P.esc(a.per) : ""}</div>
            <p>Emissão <b>${P.brl(c.v)}</b> × mediana <b>${m ? P.brl(m.m) : "—"}</b> ${link(a.link, "ver oferta")}</p>
            <div class="m">${c.cpm ? `${P.fmt(a.milhas)} × ${P.brl(c.cpm, 2)}/mil${c.semTaxa ? "" : " + " + P.brl(a.taxas, 2) + " de taxas"}` : "custo gravado no alerta"}${c.semTaxa ? ' <span class="pill warn">taxas não informadas: a economia real é menor</span>' : ""} · mediana de ${m ? m.n : 0} ${m && m.n === 1 ? "preço" : "preços"}${m && m.n < 5 ? ' <span class="pill warn">histórico curto</span>' : ""}${a.pag ? " · pagante no dia " + P.brl(a.pag) : ""}</div>
            <div class="m">${recPill(a.rec)}</div>${saiba(a.det)}${botL(a.dest)}
            ${janelaCal(a) ? `<button class="btn small" data-cal="${ix}" style="margin-top:6px">📅 Ver no calendário</button><div class="cal" data-calbox="${ix}"></div>` : ""}</div>`; }).join("")}</div></details>`).join("") || '<p class="empty">Nenhum alerta neste período.</p>'}</div>
          <details class="mais"><summary>Saiba mais: como a economia é calculada</summary><div class="m">Custo da emissão = pontos × meu milheiro de hoje + taxas. Economia = (mediana − custo) ÷ mediana. A mediana usa os preços pagantes de todos os alertas do mesmo destino saindo de SP, separando econômica de executiva e só ida de ida e volta. As emissões sem as taxas informadas ficam no fim da lista. Quando o programa não está nos saldos, vale o milheiro gravado no alerta. Confira a disponibilidade no site antes de transferir pontos.</div></details>`;
        ligaL(el); el.querySelectorAll("details[data-g]").forEach(d => d.ontoggle = () => d.open ? abertos.add(d.dataset.g) : abertos.delete(d.dataset.g));
        el.querySelectorAll("[data-cal]").forEach(b => b.onclick = () => {
          const box = el.querySelector(`[data-calbox="${b.dataset.cal}"]`);
          if (box.innerHTML) { box.innerHTML = ""; b.textContent = "📅 Ver no calendário"; return; }
          b.textContent = "Fechar calendário"; calendario(box, M.alertas[+b.dataset.cal]);
        });
        el.querySelector("#emit").onchange = e => { soEmitir = e.target.checked; sessionStorage.setItem("via_emit", soEmitir ? "1" : "0"); draw(); };
        el.querySelector("#dd").onchange = e => { dias = +e.target.value; sessionStorage.setItem("via_dias", dias); draw(); };
      };
      draw();
    }

    // Limites de compra, próximas datas e dicas: tudo vem da aba Dicas_Milhas
    function dicasHtml() {
      const G = agrupa(M.dicas || [], d => d.tipo), hoje = dia0(new Date()), nota = d => [d.obs, d.pag && "apostila " + d.pag].filter(Boolean).join(" · ");
      if (!(M.dicas || []).length) return "";
      const datas = (G["Data de promoção"] || []).map(d => { const m = d.dia.match(/^(\d{1,2})\/(\d{1,2})$/), fixo = d.txt.match(/data de (\d{4})/); if (!m) return null; let x = new Date(fixo ? +fixo[1] : hoje.getFullYear(), m[2] - 1, +m[1]); if (x < hoje) { if (fixo) return null; x = new Date(hoje.getFullYear() + 1, m[2] - 1, +m[1]); } return { ...d, x }; }).filter(Boolean).sort((a, b) => a.x - b.x);
      const bloco = (tit, n, corpo) => n ? lc(/^Alertas/.test(tit) ? "⚠️" : /^Limite/.test(tit) ? "🛑" : /^Próximas/.test(tit) ? "🗓️" : /^Regras/.test(tit) ? "📘" : "💡", "#6e56cf", tit, typeof n === "number" ? n + (n === 1 ? " item" : " itens") : n, corpo) : "";
      const linha = (d, dir) => `<div class="itv"><div class="lin"><b style="flex:1">${P.esc(d.prog)}</b>${dir || ""}</div><div class="small">${P.esc(d.txt)}</div>${nota(d) ? `<div class="small muted">${P.esc(nota(d))}</div>` : ""}</div>`;
      const lim = (G["Limite de compra"] || []).map(d => { const c = cpmFam(famDe(d.prog));
        return `<div class="itv"><div class="lin" style="flex-wrap:wrap"><b style="flex:1">${P.esc(d.prog)}</b><span>até <b>${P.brl(d.lim, 2)}</b>/mil</span></div><div class="small muted">${d.merc ? "Mercado " + P.brl(d.merc, 2) + " · " : ""}${c ? "nosso milheiro " + P.brl(c, 2) + ` <span class="pill ${c <= d.lim ? "good" : "warn"}">${c <= d.lim ? "dentro do limite" : "acima do limite"}</span>` : "sem milheiro nosso registrado"}</div>${nota(d) ? `<div class="small muted">${P.esc(nota(d))}</div>` : ""}</div>`; }).join("");
      const prox = datas.filter(d => days(d.x) <= 60), depois = datas.filter(d => days(d.x) > 60), dl = d => linha(d, `<span class="pill ${days(d.x) <= 15 ? "warn" : ""}">${p2(d.x.getDate())}/${p2(d.x.getMonth() + 1)}${days(d.x) === 0 ? " · hoje" : " · em " + days(d.x) + " dias"}</span>`);
      const outros = Object.keys(G).filter(k => !["Data de promoção", "Limite de compra", "Alerta"].includes(k));
      return `<h3 class="tit">Antes de comprar pontos</h3><p class="small muted" style="margin:0 2px">Limites, datas e cuidados da nossa aba Dicas_Milhas. São referências de um livro: o preço e a regra do dia valem mais.</p><div class="grade">
        ${bloco("Alertas", (G["Alerta"] || []).length, (G["Alerta"] || []).map(d => linha(d)).join(""))}
        ${bloco("Limite de compra por programa", (G["Limite de compra"] || []).length, lim)}
        ${bloco("Próximas datas de promoção", prox.length ? prox.length + " em 60 dias" : datas.length ? "nenhuma em 60 dias" : 0, '<p class="small muted">Datas comemorativas costumam ter promoção, sem garantia.</p>' + prox.map(dl).join("") + (depois.length ? `<details class="mais"><summary>Ver as outras (${depois.length})</summary>${depois.map(dl).join("")}</details>` : ""))}
        ${outros.map(k => bloco(k === "Regra" ? "Regras dos programas" : k === "Viagem" ? "Dicas para a viagem" : P.esc(k), G[k].length, G[k].map(d => linha(d)).join(""))).join("")}</div>`;
    }

    function promocoes(el) {
      const fim = p => { const f = fimPromo(p); return f ? +f : Infinity; };
      const gs = Object.entries(agrupa(M.promos, p => famDe(p.prog))).map(([f, xs]) => ({ f, at: xs.filter(p => !acabou(p)).sort((a, b) => fim(a) - fim(b) || (b.d || 0) - (a.d || 0)), old: xs.filter(acabou) }))
        .sort((a, b) => (b.at.length > 0) - (a.at.length > 0) || Math.min(...a.at.map(fim), Infinity) - Math.min(...b.at.map(fim), Infinity) || b.at.length - a.at.length);
      const prazo = p => { const f = fimPromo(p); if (!f) return `<span class="pill">sem data de fim${p.d && days(p.d) <= -7 ? `, vista há ${-days(p.d)} dias` : ""}</span>`; const n = days(f); return n < 0 ? `<span class="pill">acabou ${P.dm(f)}</span>` : `<span class="pill ${n <= 2 ? "bad" : n <= 7 ? "warn" : "good"}">${n === 0 ? "acaba hoje" : n === 1 ? "acaba amanhã" : "acaba em " + n + " dias"} (${P.dm(f)})</span>`; };
      const item = p => `<details class="viagem"><summary><span><b>${P.esc(p.prog)}</b><span class="small muted" style="display:block">${P.esc(p.tipo)}</span></span><span style="text-align:right">${prazo(p)}</span></summary>
        <div style="padding-bottom:10px"><p style="margin:0 0 6px;font-size:13px">${P.esc(p.oferta)} ${link(p.link)}</p><div class="small muted">Registrada em ${P.dm(p.d)} · validade: ${P.esc(p.val instanceof Date || typeof p.val === "number" ? P.dmy(P.date(p.val)) : p.val || "—")}${p.cpm && p.cpm !== "-" ? " · milheiro estimado " + P.esc(typeof p.cpm === "number" ? P.brl(p.cpm, 2) : p.cpm) : ""}</div>
        <div style="margin:6px 0">${recPill(p.rec)}</div>${p.det ? `<div class="small muted">${P.esc(p.det)}</div>` : ""}${daSimular(p) && !acabou(p) ? `<button class="btn small" data-sim="${M.promos.indexOf(p)}" style="margin-top:8px">🧮 Simular na calculadora</button>` : ""}</div></details>`;
      el.innerHTML = `<section class="card topo"><h2>${gs.reduce((a, g) => a + g.at.length, 0)} promoções de pontos</h2><p class="sub">Ativas ou a conferir. Toque no programa e depois na promoção. As que acabam primeiro vêm antes.</p></section><div class="grade">${gs.map(g => `<details class="card recolhe lc" style="--c1:${corF(g.f)}"><summary>${lcT(badge(g.f, 44), P.esc(g.f), g.at.length ? g.at.length + (g.at.length === 1 ? " ativa ou a conferir" : " ativas ou a conferir") : "nenhuma ativa")}</summary>
        <div class="lcx">${g.at.map(item).join("")}${g.old.length ? `<details class="mais"><summary>Encerradas (${g.old.length})</summary>${g.old.map(item).join("")}</details>` : ""}</div></details>`).join("") || '<p class="empty">Nenhuma promoção.</p>'}</div>${dicasHtml()}<dialog class="modalEmp" aria-label="Quem vai transferir"></dialog>`;
      const dlg = el.querySelector("dialog"), tits = [...new Set(M.clubes.map(c => c.tit))];
      el.querySelectorAll("[data-sim]").forEach(b => b.onclick = () => { const p = M.promos[+b.dataset.sim];
        dlg.innerHTML = `<div class="cab"><h2>Quem vai transferir?</h2><button data-fecha aria-label="Fechar">✕</button></div><div style="display:flex;gap:10px;margin-top:14px">${tits.map(t => `<button class="primary" data-q="${P.esc(t)}" style="flex:1">${P.esc(t)}</button>`).join("")}</div>`;
        dlg.querySelector("[data-fecha]").onclick = () => dlg.close();
        dlg.querySelectorAll("[data-q]").forEach(x => x.onclick = () => { dlg.close(); sessionStorage.setItem("via_sim", JSON.stringify({ ...simDaPromo(p), quem: x.dataset.q, prog: p.prog, oferta: p.oferta, val: typeof p.val === "number" ? P.dmy(P.date(p.val)) : p.val, det: p.det, link: p.link })); calculadora(P.janela("✈️ Calculadora de milhas", "<div data-mil></div>").querySelector("[data-mil]")); });
        dlg.showModal(); });
      dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
    }

    // Um painel só: filtros em cima; cada destino abre com o melhor preço, o gráfico e os alertas
    function historico(el) {
      const menor = a => Math.min(a.v || 1e12, a.pag || 1e12);
      const AL = M.alertas.filter(a => a.d).map(a => ({ ...a, v: (c => c.semTaxa ? null : c.v)(custoDe(a)), k: trechoK(a), ors: codigos(a.orig) })).filter(a => menor(a) < 1e12);
      const G = agrupa(AL, a => a.k), nome = k => { const c = {}; G[k].forEach(a => c[a.dest] = (c[a.dest] || 0) + 1); return Object.entries(c).sort((a, b) => b[1] - a[1])[0][0] + (k.includes("|ida") ? " · só ida" : "") + (k.endsWith("|exec") ? " · executiva" : ""); };
      if (!AL.length) { el.innerHTML = '<section class="card"><p class="empty">Nenhum preço registrado.</p></section>'; return; }
      const diario = xs => Object.entries(agrupa(xs, a => ymd(a.d))).sort((a, b) => a[0] < b[0] ? -1 : 1).map(([d, v]) => ({ d: P.date(d), xs: v })), mn = xs => { const f = xs.filter(Boolean); return f.length ? Math.min(...f) : null; };
      const st = lerSS("via_mp", { area: "br", reg: "", or: [] }), abertos = new Set(); if (!st.area) st.area = "br";
      const ORS = [...new Set(AL.flatMap(a => a.ors.length ? a.ors : [a.orig]))].sort(), NOMO = { GRU: "Guarulhos", CGH: "Congonhas", VCP: "Campinas", SAO: "São Paulo, sem aeroporto definido" };
      const draw = () => { sessionStorage.setItem("via_mp", JSON.stringify(st));
        const F = AL.filter(a => !st.or.length || (a.ors.length ? a.ors : [a.orig]).some(o => st.or.includes(o))), ch = (on, at, t) => `<button class="chip small" ${at} aria-pressed="${on}">${t}</button>`;
        // Alerta com destinos de várias regiões do Brasil aparece em cada uma delas
        const br = st.area === "br", A = F.filter(a => (regiao(a.dest) === "Brasil") === br), rs = a => br ? regioesBR(a.dest) : [regiao(a.dest)];
        const regs = (br ? Object.keys(REGBR) : Object.keys(REG).filter(r => r !== "Brasil")).concat("Outros").map(r => [r, new Set(A.filter(a => rs(a).includes(r)).map(a => a.k)).size]).filter(x => x[1]);
        const ls = Object.entries(agrupa(st.reg ? A.filter(a => rs(a).includes(st.reg)) : [], a => a.k)).map(([k, xs]) => { const dd = diario(xs), b = xs.reduce((m, a) => !m || menor(a) < menor(m) ? a : m, null), tod = xs.map(menor); return { k, xs, dd, b, v: menor(b), me: media(dd.map(x => media(x.xs.map(menor)))), md: mediana(tod), mx: Math.max(...tod), n: dd.length }; }).sort((a, b) => nome(a.k).localeCompare(nome(b.k), "pt-BR"));
        el.innerHTML = `<section class="card"><h2>Histórico de preços</h2><p class="sub">Escolha a região e toque no destino. O valor ao lado é o melhor já visto, para 1 pessoa.</p>
          <div class="filters" role="group" aria-label="Área">${ch(br, 'data-ar="br"', "Brasil")}${ch(!br, 'data-ar="int"', "Internacionais")}</div>
          <div class="filters" role="group" aria-label="Região">${regs.map(([r, n]) => ch(st.reg === r, `data-rg="${P.esc(r)}"`, `${P.esc(r)} (${n})`)).join("")}</div>
          <details class="mais" data-orig ${st.or.length ? "open" : ""}><summary>Filtrar por origem${st.or.length ? ": " + st.or.map(P.esc).join(", ") : " (todas)"}</summary><div class="filters">${ORS.map(o => ch(st.or.includes(o), `data-or="${P.esc(o)}"`, P.esc(NOMO[o] || o))).join("")}</div></details>
          ${!st.reg ? '<p class="empty">Escolha a região.</p>' : ls.map(x => `<details class="viagem" data-k="${P.esc(x.k)}" ${abertos.has(x.k) ? "open" : ""}><summary><span>${P.esc(nome(x.k))}<span class="small muted" style="display:block">de ${P.esc(x.b.orig)}</span></span><b>${P.brl(x.v)}</b></summary><div class="dentro" data-corpo></div></details>`).join("") || '<p class="empty">Nada com esse filtro.</p>'}
          <details class="mais"><summary>Saiba mais</summary><div class="m">Cada preço é o menor entre emitir com milhas, pelo meu milheiro de hoje, e pagar. Emissões sem as taxas informadas ficam de fora. A média dá o mesmo peso a cada dia observado. Alertas marcados só como "SAO" não dizem o aeroporto. Alertas com vários destinos juntos ficam em linha própria.</div></details></section>`;
        const corpo = d => { const x = ls.find(y => y.k === d.dataset.k), c = d.querySelector("[data-corpo]"); if (!x || c.innerHTML) return; const vis = x.dd.slice(-20), ref = mediana(x.xs.filter(a => a.pag).map(a => a.pag));
          c.innerHTML = `<p class="small muted" style="margin:0 0 8px">Melhor em ${P.dmy(x.b.d)}: ${x.b.v && x.v === x.b.v ? "com milhas, " + P.esc(x.b.prog) : "pagante"}, saindo de ${P.esc(x.b.orig)}.</p>
            <div class="tiles" style="padding-bottom:10px;grid-template-columns:repeat(auto-fill,minmax(120px,1fr))">${[["Média", P.brl(x.me), "pelos dias observados"], ["Mediana", P.brl(x.md), ""], ["Máximo", P.brl(x.mx), ""], ["Dias observados", x.n, x.n < 5 ? "histórico curto" : ""]].map(t => `<div class="tile"><div class="k">${t[0]}</div><div class="v" style="font-size:17px">${t[1]}</div><div class="d">${t[2]}</div></div>`).join("")}</div>
            <p class="small muted" style="margin:0">Menor preço de cada dia, ${x.k.includes("|ida") ? "só ida" : "ida e volta"}, em R$.${x.n > 20 ? ` Últimos 20 de ${x.n} dias.` : ""}</p><div data-hc></div>
            <details class="tbl"><summary>Ver alertas (${x.xs.length})</summary>${P.table(x.xs.slice().sort((a, b) => b.d - a.d), [{ h: "Data", f: a => P.dm(a.d) }, { h: "Origem", f: a => P.esc(a.orig) }, { h: "Programa", f: a => P.esc(a.prog) }, { h: "Milhas", n: 1, f: a => P.brl(a.v) }, { h: "Pagante", n: 1, f: a => P.brl(a.pag) }])}</details>`;
          c.insertAdjacentHTML("beforeend", botL(x.b.dest)); ligaL(c);
          barrasG(c.querySelector("[data-hc]"), vis.map(y => ({ label: P.dm(y.d), vals: [mn(y.xs.map(a => a.v)), mn(y.xs.map(a => a.pag))] })), [{ name: "Com milhas", color: "var(--series-1)" }, { name: "Pagante", color: "var(--series-2)" }], { ref, refNome: "Mediana pagante do trecho", label: "Preços por dia" }); };
        el.querySelectorAll("[data-ar]").forEach(b => b.onclick = () => { if (st.area !== b.dataset.ar) { st.area = b.dataset.ar; st.reg = ""; } draw(); });
        el.querySelectorAll("[data-rg]").forEach(b => b.onclick = () => { st.reg = b.dataset.rg; draw(); });
        el.querySelectorAll("[data-or]").forEach(b => b.onclick = () => { const o = b.dataset.or; st.or = st.or.includes(o) ? st.or.filter(x => x !== o) : st.or.concat(o); draw(); });
        el.querySelectorAll("details[data-k]").forEach(d => { if (d.open) corpo(d); d.ontoggle = () => { if (d.open) { abertos.add(d.dataset.k); corpo(d); } else abertos.delete(d.dataset.k); }; });
      };
      draw();
    }

    function historicoViagens(el) {
      const T = [["v", "Viagens", viagensFeitas], ["b", "Benefícios e economia", beneficios], ["r", "Retrospectiva", retro], ["m", "Mapa", mapa]];
      let sub = sessionStorage.getItem("via_hv"); if (!T.some(t => t[0] === sub)) sub = "v";
      el.innerHTML = `<div class="subtabs" role="group" aria-label="Tópicos">${T.map(t => `<button data-s="${t[0]}">${t[1]}</button>`).join("")}</div><div id="hvBody"></div>`;
      const body = el.querySelector("#hvBody"), go = s => { sessionStorage.setItem("via_hv", s); el.querySelectorAll("[data-s]").forEach(b => b.setAttribute("aria-pressed", b.dataset.s === s)); body.innerHTML = ""; T.find(t => t[0] === s)[2](body); };
      el.querySelectorAll("[data-s]").forEach(b => b.onclick = () => go(b.dataset.s)); go(sub);
    }

    // Benefícios usados: o que está na planilha + o que foi registrado neste aparelho
    function beneficios(el) {
      const uid = u => [u.d && ymd(u.d), norm(u.viagem), norm(u.ap), norm(u.sent), norm(u.ben), norm(u.quem), norm(u.cartao)].join("|");
      const eco = u => u.econ !== null && u.econ !== undefined ? u.econ : u.tipo === "dólar" ? (() => { const c = u.cambio || (u.d && (cambio(u.d) || {}).v); return c && u.usd ? u.usd * c : null; })() : u.conta ?? null;
      let ano = new Date().getFullYear(), so = []; const filtro = { tit: "", tipo: "", sit: "" };
      const draw = () => {
        const loc = CX.espera("beneficio").map(o => ({ d: P.date(o.data), viagem: o.viagem, ap: o.extra.ap || "", sent: o.extra.sent || "", ben: o.desc, quem: o.quem, cartao: o.cartao, tipo: o.extra.modo === "dólar" ? "dólar" : "conta", conta: o.valor, usd: o.usd, cambio: o.cambio, o })), nuv = new Set(M.usados.map(uid)); so = loc.filter(u => !nuv.has(uid(u))); const todos = M.usados.concat(so), anos = [...new Set([ano, new Date().getFullYear(), ...todos.filter(u => u.d).map(u => u.d.getFullYear()), ...M.anuid.map(a => a.ano)])].sort((a, b) => b - a);
        const us = todos.filter(u => u.d && u.d.getFullYear() === ano), soma = xs => xs.reduce((a, u) => a + (eco(u) || 0), 0), sem = us.filter(u => eco(u) === null).length, tot = soma(us);
        const an = M.anuid.filter(a => a.ano === ano), linhas = an.map(a => ({ ...a, ec: soma(us.filter(u => norm(u.cartao) === norm(a.nome))) }));
        [...new Set(us.map(u => u.cartao))].filter(c => !an.some(a => norm(a.nome) === norm(c))).forEach(c => linhas.push({ nome: c || "Sem cartão informado", tipo: "", custo: null, sit: "Sem dado", ec: soma(us.filter(u => u.cartao === c)) }));
        const custo = linhas.reduce((a, l) => a + (l.custo || 0), 0), falta = linhas.some(l => l.custo === null), est = linhas.some(l => /estimad|parcial/i.test(l.sit));
        const conf = linhas.reduce((a, l) => a + (l.conf ?? 0), 0), estV = linhas.reduce((a, l) => a + (l.est ?? 0), 0);
        el.innerHTML = `<section class="card"><div class="filters"><label>Ano <select id="ba">${anos.map(a => `<option ${a === ano ? "selected" : ""}>${a}</option>`).join("")}</select></label></div><div class="tiles">
            <div class="tile"><div class="k">Economia em ${ano}</div><div class="v">${P.brl(tot, 2)}</div><div class="d">${us.length} ${us.length === 1 ? "benefício usado" : "benefícios usados"}${sem ? `, ${sem} sem valor*` : ""}</div></div>
            <div class="tile"><div class="k">Anuidades e clubes</div><div class="v">${P.brl(custo, 2)}${falta || est ? "*" : ""}</div><div class="d"><span class="pill good">✓ Real ${P.brl(conf, 2)}</span> <span class="pill warn">≈ Estimativa ${P.brl(estV, 2)}</span></div></div>
            <div class="tile"><div class="k">Saldo líquido</div><div class="v ${tot - custo >= 0 ? "up" : "down"}">${P.brl(tot - custo, 2)}${falta || est || sem ? "*" : ""}</div><div class="d">economia − custos</div></div></div></section>
          <section class="card"><button class="primary" data-novo style="width:100%">＋ Registrar benefício usado</button></section>
          <section class="card"><h2>Economia por viagem em ${ano}</h2>${Object.entries(agrupa(us, u => u.viagem || "Sem viagem")).map(([v, xs]) => `<details class="viagem"><summary><span>${P.esc(v)}</span><b>${P.brl(soma(xs), 2)}</b></summary>${xs.sort((a, b) => a.d - b.d).map(u => `<div class="itv small"><div class="lin" style="justify-content:space-between"><b>${P.esc(u.ben)}</b><b>${eco(u) === null ? "sem valor*" : P.brl(eco(u), 2)}</b></div><div class="muted">${P.dmy(u.d)} · ${P.esc(u.ap)} · ${P.esc(u.sent)} · ${P.esc(u.quem)} · ${P.esc(u.cartao)}${u.tipo === "dólar" && u.usd ? ` · US$ ${P.fmt(u.usd, 2)}${u.cambio || cambio(u.d) ? " × " + P.fmt(u.cambio || cambio(u.d).v, 4) : " (sem câmbio do dia)"}` : ""}</div>${u.o ? `<button class="btn small" data-del="${P.esc(u.o.id)}">Apagar</button> <span class="pill warn">${u.o.local ? "só neste aparelho" : "aguardando a rotina"}</span>` : ""}</div>`).join("")}</details>`).join("") || '<p class="empty">Nenhum benefício registrado neste ano.</p>'}
</section>
          <section class="card" id="ecx"></section>`;
        // Filtros só deste quadro: redesenha a tabela sem mexer no formulário acima
        const NI = "Não informado", VAL = { tit: l => l.tit || NI, tipo: l => l.tipo || NI, sit: l => l.sit || NI };
        const eco2 = () => {
          const ch = Object.keys(VAL), ops = k => [...new Set(linhas.map(VAL[k]))].sort((a, b) => (a === NI) - (b === NI) || a.localeCompare(b, "pt-BR"));
          ch.forEach(k => { if (filtro[k] && !ops(k).includes(filtro[k])) filtro[k] = ""; });
          const vis = linhas.filter(l => ch.every(k => !filtro[k] || VAL[k](l) === filtro[k])), tem = ch.some(k => filtro[k]), ec = vis.reduce((a, l) => a + l.ec, 0), cu = vis.reduce((a, l) => a + (l.custo || 0), 0), ast = vis.some(l => l.custo === null || /estimad|parcial/i.test(l.sit)) || sem ? "*" : "";
          const sel = (k, nome, todos) => `<label>${nome} <select data-fil="${k}"><option value="">${todos}</option>${ops(k).map(o => `<option ${o === filtro[k] ? "selected" : ""}>${P.esc(o)}</option>`).join("")}</select></label>`, box = el.querySelector("#ecx");
          box.innerHTML = `<h2>Economia × custos em ${ano}</h2><p class="sub">Por cartão e por clube.</p>${linhas.length ? `<div class="filters">${sel("tit", "Titular", "Todos")}${sel("tipo", "Tipo", "Cartão e clube")}${sel("sit", "Situação", "Todas")}${tem ? '<button class="btn small" data-limpafil>Limpar filtros</button>' : ""}<button class="btn small" data-abre>Abrir todos os detalhes</button></div>` : ""}${P.table(vis, [{ h: "Cartão ou clube", f: l => `${P.esc(l.nome)}<div>${selo(l.sit)}</div>${l.obs || l.regra ? `<details class="mais"><summary>De onde vem</summary>${l.obs ? `<div class="m">${P.esc(l.obs)}</div>` : ""}${l.regra ? `<div class="m"><b>Regra</b>: ${P.esc(l.regra)}</div>` : ""}${l.quando ? `<div class="m">Conferido em ${P.esc(l.quando)}</div>` : ""}</details>` : ""}${(ps => ps.length ? `<div class="small">📥 ${ps.length} ${ps.length === 1 ? "pagamento aguardando" : "pagamentos aguardando"}: ${P.brl(ps.reduce((a, o) => a + (o.valor || 0), 0), 2)}</div>` : "")(CX.espera("anuidade").filter(o => norm(o.cartao) === norm(l.nome) && String(o.data).startsWith(ano)))}` }, { h: "Economia", n: 1, f: l => P.brl(l.ec, 2) }, { h: "Custo", n: 1, f: l => l.custo === null ? "sem dado*" : `${P.brl(l.custo, 2)}${/estimad|parcial/i.test(l.sit) ? "*" : ""}${l.conf && l.est ? `<div class="small muted">real ${P.brl(l.conf, 2)}</div><div class="small muted">est. ${P.brl(l.est, 2)}</div>` : ""}` }, { h: "Saldo", n: 1, f: l => l.custo === null ? "—" : `<span class="${l.ec - l.custo >= 0 ? "up" : "down"}">${P.brl(l.ec - l.custo, 2)}</span>` }], { empty: linhas.length ? "Nada com esses filtros." : "Nenhum custo cadastrado na aba Anuidades_Clubes." })}
            ${vis.length ? `<p class="lin small muted" style="justify-content:space-between"><span>Economia ${P.brl(ec, 2)} − custo ${P.brl(cu, 2)}</span><span>${vis.length} de ${linhas.length}</span></p><p class="lin" style="justify-content:space-between"><b>${tem ? "Total do filtro" : "Total"}</b><b>${P.brl(ec - cu, 2)}${ast}</b></p>` : ""}<p class="small muted">* Valor estimado, parcial ou sem dado. Os pontos que os clubes creditam não entram como economia aqui, só os benefícios registrados.</p>`;
          box.querySelectorAll("[data-fil]").forEach(s => s.onchange = () => { filtro[s.dataset.fil] = s.value; eco2(); });
          const ab = box.querySelector("[data-abre]"), ds = [...box.querySelectorAll("details.mais")], rot = () => { if (ab) ab.textContent = ds.length && ds.every(d => d.open) ? "Recolher todos os detalhes" : "Abrir todos os detalhes"; }; if (ab) { ab.hidden = !ds.length; ab.onclick = () => { const a = !ds.every(d => d.open); ds.forEach(d => d.open = a); rot(); }; ds.forEach(d => d.ontoggle = rot); }
          const lf = box.querySelector("[data-limpafil]"); if (lf) lf.onclick = () => { ch.forEach(k => filtro[k] = ""); eco2(); };
        };
        eco2();
        el.querySelector("[data-novo]").onclick = () => P.mais("beneficio");
        el.querySelector("#ba").onchange = e => { ano = +e.target.value; draw(); };
        el.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { const u = so.find(x => x.o.id === b.dataset.del); if (!u || !confirm("Apagar este registro?")) return; CX.apagar(u.o); draw(); });
      };
      draw();
    }

    function viagensFeitas(el) {
      if (!raw.viagens) { el.innerHTML = '<section class="card"><p class="empty">Sem dados. Toque em ↻ para atualizar; se continuar assim, esta conta Google não tem acesso à planilha do Painel Financeiro.</p></section>'; return; }
      const F = M.feitas, anos = [...new Set(F.map(v => v.ano))].sort((a, b) => b - a);
      if (!anos.length) { el.innerHTML = '<section class="card"><p class="empty">Nenhuma viagem concluída.</p></section>'; return; }
      let ano = +sessionStorage.getItem("via_ano"); if (!anos.includes(ano)) ano = anos[0];
      const soma = xs => xs.reduce((a, x) => a + x.valor, 0);
      const draw = () => {
        const vy = F.filter(v => v.ano === ano), g = {}; vy.forEach(v => (g[v.viagem] = g[v.viagem] || []).push(v));
        const vs = Object.entries(g).map(([k, xs]) => ({ k, xs, mes: xs[0].mes, tot: soma(xs) })).sort((a, b) => b.mes - a.mes);
        const tot = soma(vy), com = vs.filter(v => v.tot > 0), sem = vs.length - com.length, maior = com.slice().sort((a, b) => b.tot - a.tot)[0];
        const E = somaEc(vy), DE = duasEc(vy);
        el.innerHTML = `<section class="card"><div class="filters"><label>Ano <select id="fa">${anos.map(a => `<option ${a === ano ? "selected" : ""}>${a}</option>`).join("")}</select></label></div>
          <div class="tiles"><div class="tile"><div class="k">Viagens em ${ano}</div><div class="v">${vs.length}</div><div class="d">${sem ? sem + " sem gasto lançado" : "todas com gasto lançado"}</div></div>
            <div class="tile"><div class="k">Total gasto</div><div class="v">${P.brlK(tot)}</div><div class="d">${P.brl(tot, 2)}</div></div>
            <div class="tile"><div class="k">Média por viagem</div><div class="v">${com.length ? P.brlK(tot / com.length) : "—"}</div><div class="d">só as com gasto</div></div>
            <div class="tile"><div class="k">Maior gasto</div><div class="v">${maior ? P.brlK(maior.tot) : "—"}</div><div class="d">${maior ? P.esc(maior.k) : ""}</div></div></div>
          <div class="econ"><div class="lin" style="justify-content:space-between"><b>💰 Economia em ${ano}</b></div>${E.n ? `<div class="ecduo">${DE.map(([n, s]) => `<div>${n ? `<div class="small"><b>${n}</b></div>` : ""}<div class="econv ${corEc(s.ec)}">${P.brl(s.ec, 2)} <span>${P.pct(s.p, 0)}</span></div><div class="small"><b>✓ Real</b>: ${s.nr ? `${P.brl(s.real, 2)} em ${s.nr} ${s.nr === 1 ? "item" : "itens"}` : "nenhum item"}<br><b>≈ Estimativa</b>: ${s.ne ? `${P.brl(s.est, 2)} em ${s.ne} ${s.ne === 1 ? "item" : "itens"}` : "nenhum item"}</div></div>`).join("")}</div>
            <div class="small muted" style="margin-top:8px">Comparado: ${P.brl(E.comp, 2)} de ${P.brl(E.gasto, 2)} gastos. O resto está sem dado e não entra na conta. As duas contas não se somam.</div>
            <details class="mais"><summary>Como é calculado</summary><div class="m">Economia = preço de referência − valor lançado no Planejamento. O % é a economia ÷ preço de referência, só dos itens comparados.</div><div class="m"><b>Menor preço</b>: a opção mais barata encontrada em dinheiro para as mesmas pessoas. <b>Mesmo voo</b>: o preço em dinheiro do voo que vocês pegaram. Se faltar um dos dois em um item, a soma usa o que existe.</div><div class="m"><b>✓ Real</b>: preço da época, de e-mail, reserva ou print. <b>≈ Estimativa</b>: preço pesquisado depois, para período parecido.</div><div class="m">Referências: aba "Economia_Viagens" da Base Histórica. Os benefícios de aeroporto não entram aqui.</div></details>` : `<p class="small muted">Sem preços de comparação para ${ano} na aba "Economia_Viagens".</p>`}</div></section>
          <div class="duo"><section class="card"><h2>Viagens de ${ano}</h2><p class="sub">Toque na viagem para ver os gastos e a economia de cada item.</p>${vs.map(v => { const s = somaEc(v.xs), ds = duasEc(v.xs); return `<details class="viagem comIcone"><summary><span class="lin">${(c => `<span class="minicapa" aria-hidden="true" style="background:linear-gradient(135deg,${c[2]},${c[3]})">${c[1]}</span>`)(cena({ nome: v.k }))}<span>${P.esc(v.k)}${s.n ? `${ds.map(([n, q]) => `<span class="small ${corEc(q.ec)}" style="display:block">${n ? n + ": " : ""}${frase(q.ec, q.p)}</span>`).join("")}${ds.length > 1 && seloEc(ds[0][1]) !== seloEc(ds[1][1]) ? '<span class="pill warn">◐ Real + estimativa</span>' : seloEc(s)}` : v.tot ? '<span class="small muted" style="display:block">economia sem dado</span>' : ""}</span></span>${v.tot ? `<b>${P.brl(v.tot)}</b>` : '<span class="pill warn">sem gasto lançado</span>'}</summary>${s.n ? `<p class="small muted">Comparado: ${P.brl(s.comp, 2)} de ${P.brl(s.gasto, 2)}. ${ds.map(([n, q]) => `<br>${n ? `<b>${n}</b>: ` : ""}✓ Real ${q.nr ? P.brl(q.real, 2) : "—"} · ≈ Estimativa ${q.ne ? P.brl(q.est, 2) : "—"}`).join("")}</p>` : ""}${P.table(v.xs.filter(x => x.valor).sort((a, b) => b.valor - a.valor), [
            { h: "Item", f: x => { const r = refDe(x); return `${P.esc(x.det)}<div class="small muted">${P.esc(x.tipo)}</div>${r ? `<details class="mais"><summary>De onde vem</summary>${refsDe(x).map(q => `<div class="m"><b>Referência</b> (${tipoRef(q.qual)}, ${q.real ? "real" : "estimativa"}): ${P.brl(q.v, 2)}</div>`).join("")}<div class="m">${P.esc(x.e.como)}</div><div class="m"><b>Fonte</b>: ${P.esc(x.e.fonte)}${x.e.quando ? ` · conferido em ${P.esc(x.e.quando)}` : ""}</div></details>` : ""}`; } },
            { h: "Valor", n: 1, f: x => P.brl(x.valor, 2) },
            { h: "Economia", n: 1, f: x => { const rs = refsDe(x); return rs.map(r => `<div class="ecl">${rs.length > 1 ? `<div class="small muted">${r.qual === "menor" ? "menor preço" : "mesmo voo"}</div>` : ""}<span class="${corEc(r.ec)}">${P.brl(r.ec, 2)}<br>${P.pct(r.ec / r.v, 0)}</span>${r.ec < 0 ? '<div class="small muted">pagou a mais</div>' : ""}<div>${selo(r.real ? "Real" : "Estimado")}</div></div>`).join("") || '<span class="small muted">sem dado</span>'; } }], { empty: "Nenhum gasto lançado na planilha." })}</details>`; }).join("")}</section>
          <section class="card"><h2>Gasto por ano</h2><p class="sub">Só viagens concluídas.</p><div id="fg"></div></section></div>`;
        el.querySelector("#fa").onchange = e => { ano = +e.target.value; sessionStorage.setItem("via_ano", ano); draw(); };
        const asc = anos.slice().reverse();
        P.barChart(el.querySelector("#fg"), asc.map(a => ({ label: String(a), value: soma(F.filter(v => v.ano === a)) })), { tipFmt: v => P.brl(v), color: "var(--series-2)", highlight: asc.indexOf(ano) });
      };
      draw();
    }

  }

  P.start({ id: "viagens", title: "Viagens & Milhas", load, render });
})();
