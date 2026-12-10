/* Módulo Painel Financeiro — lê a planilha "Painel Financeiro - Gastos, Patrimônio e Viagens". */
(function () {
  const ID = PAINEIS_CONFIG.sheets.financeiro;
  // Categorias que não são gasto de consumo (mesma regra da aba Celular da planilha).
  const EXCL = ["Transferências internas", "Investimentos e reservas"];

  // Carreira: uma leitura por planilha; aba que falta ou sem acesso só some do app, o resto continua
  async function loadCarreira() {
    const C = PAINEIS_CONFIG.carreira; if (!C) return null;
    const itens = C.perfis.map(p => ({ k: "p:" + p.id, sheet: p.sheet, r: "'" + p.aba + "'!A1:BH200" })).concat(C.mercado ? [{ k: "mercado", sheet: C.mercado.sheet, r: "'" + C.mercado.aba + "'!A1:J200" }] : []);
    const out = {}, grupos = {};
    itens.forEach(x => (grupos[x.sheet] = grupos[x.sheet] || []).push(x));
    const fatal = e => e instanceof P.AuthError || e.status === 429;
    await Promise.all(Object.entries(grupos).map(async ([sheet, xs]) => {
      try { const v = await P.batchGet(sheet, xs.map(x => x.r)); xs.forEach((x, i) => out[x.k] = v[i] || []); }
      catch (e) {
        if (fatal(e)) throw e;
        // Uma aba com problema derruba a leitura junta: tenta cada uma sozinha
        await Promise.all(xs.map(async x => { try { out[x.k] = (await P.batchGet(sheet, [x.r]))[0] || []; } catch (e2) { if (fatal(e2)) throw e2; out[x.k] = null; } }));
      }
    }));
    return { perfis: C.perfis.map(p => ({ id: p.id, nome: p.nome, rows: out["p:" + p.id] })), mercado: out.mercado || [] };
  }

  // v107: aba do mês na "Planilha de Gastos Mensais v02" e situação de cada cartão (fatura real × estimativa).
  // O app só lê; a aba nova é criada pela rotina "Caixa do app" a partir de um pedido tipo aba_mes.
  const GM = "1l3gZtVS0CrTcWvTr1HrUrVOsb-MDQRobSaDLakbXt1Y", AUX = "1s_g5UMCRhm6Icq26HKGyeWDBYAOj0w5glmnMPVZNHiY";
  const MPT = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"], MEN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const abaKey = t => { if (t === "Ju19") return 2019 * 12 + 6; const m = String(t).match(/^(\w{3})(\d{2})$/); if (!m) return null; const i = MPT.indexOf(m[1]); return i < 0 ? null : (2000 + +m[2]) * 12 + i; };
  const abaNome = k => MPT[k % 12] + String(Math.floor(k / 12)).slice(2);
  async function loadGastos() {
    try {
      const abas = (await P.sheetTitles(GM)).map(t => ({ t, k: abaKey(t) })).filter(x => x.k !== null).sort((a, b) => a.k - b.k).slice(-2);
      if (!abas.length) return null;
      const [tabs, [sub]] = await Promise.all([P.batchGet(GM, abas.map(a => "'" + a.t + "'!A1:I80")), P.batchGet(AUX, ["'Substituições'!A2:C3000"])]);
      return { abas: abas.map((a, i) => ({ ...a, rows: tabs[i] || [] })), sub };
    } catch (e) { if (e instanceof P.AuthError || e.status === 429) throw e; return { erro: e.message }; }
  }
  function modelGastos(g) {
    if (!g) return null; if (g.erro) return { erro: g.erro };
    const mesSub = v => { if (typeof v === "number") { const d = P.date(v); return d ? d.getFullYear() * 12 + d.getMonth() : null; } const m = String(v || "").trim().match(/^(\w{3})\/(\d{2})$/); if (!m) return null; const i = MEN.indexOf(m[1]); return i < 0 ? null : (2000 + +m[2]) * 12 + i; };
    const subs = (g.sub || []).map(r => ({ k: mesSub(r[0]), re: String(r[1] || ""), v: P.num(r[2]) })).filter(s => s.k !== null && s.re && s.v !== null);
    const reOf = s => { try { return new RegExp(s.replace(/^\(\?i\)/, ""), "i"); } catch (e) { return null; } };
    const abas = g.abas.map(a => {
      const k = a.k, linhas = a.rows.slice(1).filter(r => r[1]);
      // Cartões com fatura nos 3 meses anteriores ou no próprio mês (os que a Base troca pela fatura real)
      const cartoes = [...new Set(subs.filter(s => s.k >= k - 3 && s.k <= k).map(s => s.re))].map(rs => {
        const re = reOf(rs), ln = re && linhas.find(r => re.test(String(r[1]).trim())); if (!ln) return null;
        const v = P.num(ln[2]), f = subs.find(s => s.k === k && s.re === rs);
        if (!f && !v) return null; // sem gasto e sem fatura (ex.: cartão cancelado): fora da conta
        return { nome: String(ln[1]).trim().replace(/^cart[aã]o\s+/i, ""), v, fat: f ? f.v : null, st: !f ? "est" : Math.abs((v || 0) - f.v) <= 0.05 ? "ok" : "dif" };
      }).filter(Boolean);
      return { aba: a.t, k, cartoes, ok: cartoes.every(c => c.st === "ok") };
    });
    const ult = abas[abas.length - 1], h = new Date(), prox = ult.k + 1;
    return { abas, ult, prox: prox <= h.getFullYear() * 12 + h.getMonth() ? abaNome(prox) : null };
  }

  async function load() {
    const [[[resumo, renda, patAnual, metas, viagPainel, reservas, bench, posm, venc, cart], direto, falta], carreira, gastos] = await Promise.all([Promise.all([P.batchGet(ID, [
      "'Resumo Mensal'!A1:Z400", "Renda!A1:K400", "'Patrimônio Anual'!A1:I60",
      "'Metas 2027'!A1:F20", "Viagens!A1:F3000", "Patrimônio!A1:D300", "Benchmarks!A1:J40", "'Posição Mensal'!A1:T300", "Vencimentos!A1:J200", "'Cartões App'!A1:P8000"
    ]), P.tripRows(), P.batchGet(ID, ["'Dados Faltando'!A1:C60"]).then(v => v[0]).catch(e => { if (e.status === 429) throw e; return null; })]), loadCarreira(), loadGastos()]);
    // Viagens direto do Planejamento, igual ao app de Viagens; a aba importada só entra se a leitura direta falhar
    return { resumo, renda, patAnual, metas, viagens: direto || viagPainel, viagDireto: !!direto, reservas, bench, posm, venc, cart, falta, carreira, gastos };
  }

  // Carreira de cada perfil. Colunas da aba: A:F salário · H:R bônus e PLR · T:W remuneração atual · Y:AE benefícios · AG:AL líquido por mês
  // AN:AU IR do salário por ano · AX:BC IR do bônus+PLR por ciclo · BF:BH parâmetros da projeção
  // Projeção do próximo bônus+PLR: bônus = alvo × cenário; PLR = salário atual × (PLR ÷ salário de dezembro nos últimos anos);
  // IR pela tabela exclusiva da PLR (alíquota máxima − parcela a deduzir); em fevereiro cai o líquido menos o adiantamento de setembro.
  function projetaRv(sal, rv, alvo, par) {
    const pick = re => { const x = par.find(q => re.test(q.nome)); return x ? x.v : null; };
    const aliq = pick(/al[ií]quota m[aá]xima/i), ded = pick(/parcela a deduzir/i), ciclo = pick(/ciclo projetado/i);
    const cen = [pick(/conservador/i), pick(/cen[aá]rio base/i), pick(/otimista/i)];
    if (!alvo || aliq === null || ded === null || !ciclo || cen.some(c => c === null) || !sal.length) return null;
    const vigEm = d => { let s = null; sal.forEach(x => { if (x.x <= d) s = x; }); return s; };
    const raz = rv.filter(r => r.plr && r.ano < ciclo).slice(-3).map(r => { const s = vigEm(new Date(r.ano, 11, 31)); return s ? r.plr / s.v : null; }).filter(x => x);
    const salHoje = vigEm(new Date(ciclo, 11, 31)) || sal[sal.length - 1];
    if (!raz.length) return null;
    const plr = [Math.min(...raz), raz[raz.length - 1], Math.max(...raz)].map(r => r * salHoje.v);
    const adiant = pick(/adiantamento/i) || 0, diss = pick(/diss[ií]dio esperado/i);
    const cenarios = ["Conservador", "Base", "Otimista"].map((nome, i) => { const bonus = alvo * cen[i], bruto = bonus + plr[i], ir = Math.max(0, bruto * aliq - ded), liq = bruto - ir;
      return { nome, pct: cen[i], bonus, plr: plr[i], bruto, ir, liq, fev: liq - adiant }; });
    return { ciclo, cenarios, adiant, salHoje: salHoje.v, diss, salProx: diss !== null ? salHoje.v * (1 + diss) : null, raz };
  }

  function modelCarreira(c) {
    if (!c) return { perfis: [], mercado: [] };
    const txt = v => v === null || v === undefined ? "" : String(v).trim();
    const vig = v => { if (typeof v === "number") { if (v > 1900 && v < 2200) return null; const d = P.date(v); return d && new Date(d.getFullYear(), d.getMonth(), 1); }
      const m = txt(v).match(/^(\d{4})-(\d{2})/) || txt(v).match(/^(\d{1,2})\/(\d{4})$/); if (!m) { const d = P.date(v); return d && new Date(d.getFullYear(), d.getMonth(), 1); }
      return m[0].includes("/") ? new Date(+m[2], +m[1] - 1, 1) : new Date(+m[1], +m[2] - 1, 1); };
    const perfis = c.perfis.map(p => {
      const rows = p.rows === null ? null : (p.rows || []).slice(1);
      if (!rows) return { id: p.id, nome: p.nome, erro: true };
      const sal = rows.map(r => ({ x: vig(r[0]), v: P.num(r[1]), comp: txt(r[3]), cargo: txt(r[4]), fonte: txt(r[5]) })).filter(s => s.x && s.v).sort((a, b) => a.x - b.x);
      const rv = rows.map(r => { const ano = P.num(r[7]), b = P.num(r[8]), l = P.num(r[9]); const tot = P.num(r[10]) ?? (b !== null || l !== null ? (b || 0) + (l || 0) : null);
        return { ano, bonus: b, plr: l, total: tot, email: P.num(r[11]), cargo: txt(r[13]), pago: r[14], liq: P.num(r[15]), fonte: txt(r[17]) }; })
        .filter(x => x.ano >= 1990 && x.ano <= 2100 && Number.isInteger(x.ano) && (x.total !== null || x.email !== null)).sort((a, b) => a.ano - b.ano);
      const atual = rows.map(r => ({ item: txt(r[19]), valor: r[20], desde: r[21], obs: txt(r[22]) })).filter(x => x.item);
      const benef = rows.map(r => ({ nome: txt(r[24]), plano: txt(r[25]), dep: txt(r[26]), cp: P.num(r[27]), ce: P.num(r[28]), desde: r[29] }))
        .filter(x => x.nome && !/^total/i.test(x.nome) && (x.cp !== null || x.ce !== null || x.plano));
      const liq = rows.map(r => { const m = txt(r[32]).match(/^(\d{4})-(\d{2})$/); return m && { y: +m[1], m: +m[2] - 1, sal: P.num(r[33]) || 0, fer: P.num(r[34]) || 0, d13: P.num(r[35]) || 0, rv: P.num(r[36]) || 0 }; })
        .filter(x => x && x.sal + x.fer + x.d13 + x.rv > 0);
      const achaAt = re => atual.find(a => re.test(a.item));
      const mensal = P.num((achaAt(/sal[aá]rio mensal/i) || {}).valor) ?? (sal.length ? sal[sal.length - 1].v : null);
      const anoOk = a => Number.isInteger(a) && a >= 1990 && a <= 2100;
      const irSal = rows.map(r => ({ ano: P.num(r[39]), trib: P.num(r[40]), ir: P.num(r[41]), inss: P.num(r[42]), d13: P.num(r[44]), ir13: P.num(r[45]), base: txt(r[46]) }))
        .filter(x => anoOk(x.ano) && x.trib && x.ir !== null).sort((a, b) => a.ano - b.ano);
      const irRv = rows.map(r => ({ ano: P.num(r[49]), bruto: P.num(r[50]), ir: P.num(r[51]), liq: P.num(r[52]), pago: txt(r[54]) }))
        .filter(x => anoOk(x.ano) && x.bruto && x.ir !== null).sort((a, b) => a.ano - b.ano);
      const par = rows.map(r => ({ nome: txt(r[57]), v: P.num(r[58]), obs: txt(r[59]) })).filter(x => x.nome && x.v !== null);
      const alvo = P.num((achaAt(/alvo de b[oô]nus/i) || {}).valor);
      return { id: p.id, nome: p.nome, sal, rv, atual, benef, liq, mensal, cargo: txt((achaAt(/^cargo/i) || {}).valor), pacote: P.num((achaAt(/pacote total/i) || {}).valor), alvo,
        irSal, irRv, par, proj: projetaRv(sal, rv, alvo, par),
        vazio: !sal.length && !rv.length && !atual.length && !benef.length && !liq.length && !irSal.length && !irRv.length };
    });
    const mercado = (c.mercado || []).slice(1).map(r => ({ pessoa: txt(r[0]), cargo: txt(r[1]), fonte: txt(r[2]), ano: P.num(r[3]), min: P.num(r[4]), med: P.num(r[5]), max: P.num(r[6]), qual: txt(r[7]), obs: txt(r[8]), link: P.safeUrl(r[9]) }))
      .filter(x => x.pessoa && (x.min !== null || x.med !== null || x.max !== null));
    return { perfis, mercado };
  }

  function model(raw) {
    const hdr = raw.resumo[0] || [];
    const months = [];
    raw.resumo.slice(1).forEach(r => {
      const mm = P.month(r[0]); if (!mm) return;
      const cats = {}; let total = 0, any = false;
      hdr.forEach((h, i) => {
        if (!i || !h) return;
        const v = P.num(r[i]); if (v === null) return;
        cats[h] = v;
        if (!EXCL.includes(h)) { total += v; any = true; }
      });
      months.push({ ...mm, key: mm.y * 12 + mm.m, cats, total: any ? total : null });
    });
    const renda = [];
    raw.renda.slice(1).forEach(r => {
      const mm = P.month(r[0]); if (!mm) return;
      renda.push({ ...mm, key: mm.y * 12 + mm.m, renda: P.num(r[1]), salario: P.num(r[2]), resgates: P.num(r[3]), despesas: P.num(r[10]) });
    });
    const patHdr = raw.patAnual[0] || [];
    const pat = raw.patAnual.slice(1).filter(r => P.num(r[0])).map(r => ({
      ano: P.num(r[0]), parts: patHdr.slice(1, 7).map((h, i) => ({ h, v: P.num(r[i + 1]) })), total: P.num(r[7]), obs: r[8] || ""
    }));
    // v106: só as categorias. A aba também tem a linha "Total" e a linha de Viagens (fora da soma, já vem na fatura); somá-las dava R$ 63,4 mil em vez de R$ 26,9 mil
    const metas = raw.metas.slice(1).filter(r => r[0] && P.num(r[3]) !== null && !/^\s*total\b/i.test(r[0]) && !/planilha de viagens/i.test(r[0])).map(r => ({ cat: r[0], base: P.num(r[1]), corte: P.num(r[2]), meta: P.num(r[3]) }));
    const viag = raw.viagens.slice(1).filter(r => r[0] && P.num(r[4]) !== null).map(r => ({ viagem: r[0], ano: P.num(r[1]), mes: P.num(r[2]), det: r[3], valor: P.num(r[4]), tipo: r[5] || "Outros" }));
    const resHdr = raw.reservas[0] || [];
    const reservas = raw.reservas.slice(1).map(r => { const mm = P.month(r[0]); return mm && { ...mm, a: P.num(r[1]), b: P.num(r[2]), t: P.num(r[3]) }; }).filter(Boolean);
    const bench = (raw.bench || []).slice(1).filter(r => P.num(r[0])).map(r => ({
      ano: P.num(r[0]), per: r[1] || "", cdi: P.num(r[2]), ipca: P.num(r[3]), ibov: P.num(r[7]), spxUsd: P.num(r[8]), spxBrl: P.num(r[9])
    })).filter(b => b.per !== "base");
    // Posição mensal: rentabilidade da carteira descontando aportes (Dietz modificado), vs CDI e IPCA
    const pmHdr = (raw.posm || [])[0] || [];
    const posm = (raw.posm || []).slice(1).map(r => ({ x: P.date(r[0]), parts: pmHdr.slice(1, 9).map((h, i) => ({ h, v: P.num(r[i + 1]) })), total: P.num(r[9]), aporte: P.num(r[10]),
      rm: P.num(r[11]), ra: P.num(r[12]), cdiA: P.num(r[15]), ipcaA: P.num(r[16]), real: P.num(r[17]), pcdi: P.num(r[18]), obs: r[19] || "" })).filter(r => r.x && r.total !== null);
    const venc = (raw.venc || []).slice(1).filter(r => r[0]).map(r => ({ ativo: r[0], tipo: r[1] || "", inst: r[2] || "", qt: P.num(r[3]), venc: P.date(r[4]), cupom: P.date(r[6]), fonte: r[8] || "", obs: r[9] || "" }));
    // Cartões (aba "Cartões App"): A:C categoria por mês · E:H ranking por ano · J:P parcelas a vencer
    const cr = (raw.cart || []).slice(1);
    const cartCat = cr.map(r => ({ x: P.date(r[0]), cat: r[1] || "Outros", v: P.num(r[2]) })).filter(r => r.x && r.v !== null);
    const cartRank = cr.map(r => ({ ano: P.num(r[4]), est: r[5] || "", v: P.num(r[6]), n: P.num(r[7]) })).filter(r => r.ano && r.est && r.v !== null);
    const cartParc = cr.map(r => ({ cartao: r[9] || "", x: P.date(r[10]), est: r[11] || "", parc: r[12] || "", v: P.num(r[13]), rest: P.num(r[14]), tot: P.num(r[15]) })).filter(r => r.cartao && r.x && r.rest > 0);
    // Dados faltando: lista da aba "Dados Faltando" + meses fechados sem aba de gastos ou sem saldo
    const hoje = new Date(), fechado = hoje.getFullYear() * 12 + hoje.getMonth() - 1;
    const nome = k => P.MES[k % 12] + "/" + String(Math.floor(k / 12)).slice(2);
    const falta = (raw.falta || []).slice(1).map(r => ({ x: P.date(r[0]), dado: r[1] || "", obs: r[2] || "" })).filter(r => r.x && r.dado)
      .map(r => ({ key: r.x.getFullYear() * 12 + r.x.getMonth(), dado: r.dado, obs: r.obs, cartao: true }));
    const ultG = Math.max(...months.filter(m => m.total).map(m => m.key));
    if (isFinite(ultG)) for (let k = ultG + 1; k <= fechado; k++) falta.push({ key: k, dado: "Aba de gastos de " + nome(k), obs: "Sem lançamentos" });
    const ultP = posm.length ? posm[posm.length - 1].x : null, faltaPat = [];
    if (ultP) for (let k = ultP.getFullYear() * 12 + ultP.getMonth() + 1; k <= fechado; k++) faltaPat.push({ key: k, dado: "Saldos de " + nome(k), obs: "" });
    return { falta, faltaPat, faltaErro: raw.falta === null || raw.falta === undefined, months, renda, pat, metas, viag, reservas, resHdr, bench, posm, venc, cartCat, cartRank, cartParc, car: modelCarreira(raw.carreira) };
  }

  const sum = a => a.reduce((s, v) => s + (v || 0), 0);
  const d = (y, m) => new Date(y, m, 1);

  function render(raw, root) {
    const M = model(raw), G = modelGastos(raw.gastos);
    const ST = { ok: ["🟢", "fatura real"], est: ["🟡", "estimativa: valor do mês anterior, a fatura ainda não chegou"], dif: ["🟡", "a fatura chegou; a rotina troca o valor na próxima passada (8h, 14h ou 22h)"] };
    const ast = (y, m, so) => M.falta.some(f => f.key === y * 12 + m && (!so || f.cartao)) ? "*" : "";
    const astAno = (y, so) => M.falta.some(f => Math.floor(f.key / 12) === y && (!so || f.cartao)) ? "*" : "";
    const rodape = l => (l.length ? `<section class="card"><p class="small"><b>* Dado zerado: precisamos verificar estas informações.</b></p>${l.slice().sort((a, b) => a.key - b.key).map(f => `<p class="muted small">* ${P.MES[f.key % 12]}/${Math.floor(f.key / 12)}: ${P.esc(f.dado)}${f.obs ? ". " + P.esc(f.obs) : ""}.</p>`).join("")}</section>` : "")
      + (M.faltaErro ? '<p class="muted small">Não consegui ler a aba "Dados Faltando": pode haver dado faltando sem asterisco.</p>' : "");
    const faltaAno = (y, so) => M.falta.filter(f => Math.floor(f.key / 12) === y && (!so || f.cartao));
    const years = [...new Set(M.months.filter(m => m.total).map(m => m.y))].sort((a, b) => b - a);
    let year = +(sessionStorage.getItem("fin_year") || years[0]);
    if (!years.includes(year)) year = years[0];

    const av = [], h0 = new Date(new Date().toDateString()), mU = M.months.filter(m => m.total).sort((a, b) => b.key - a.key)[0], dK = d => d && Math.round((d - h0) / 864e5);
    if (mU) { const ac = M.metas.filter(t => (mU.cats[t.cat] || 0) > t.meta); if (ac.length) av.push({ ic: "🎯", tab: "mes", nivel: "warn", t: `${ac.length} ${ac.length === 1 ? "categoria acima" : "categorias acima"} da meta em ${P.MES[mU.m]}/${mU.y}`, s: ac.slice(0, 3).map(x => x.cat).join(", ") }); }
    M.venc.forEach(v => { if (v.venc && dK(v.venc) >= 0 && dK(v.venc) <= 90) av.push({ ic: "🏦", tab: "pat", d: P.ymd(v.venc), t: "Vence " + v.ativo, s: v.inst }); if (v.cupom && dK(v.cupom) >= 0 && dK(v.cupom) <= 30) av.push({ ic: "💰", tab: "pat", d: P.ymd(v.cupom), t: "Juros de " + v.ativo, s: v.inst }); });
    const nF = M.falta.length + M.faltaPat.length; if (nF) av.push({ ic: "❓", tab: "hist", nivel: "warn", t: `${nF} ${nF === 1 ? "dado faltando" : "dados faltando"}`, s: M.falta.concat(M.faltaPat).sort((a, b) => b.key - a.key).slice(0, 2).map(f => f.dado).join(", ") });
    // Carreira: perfil escolhido neste aparelho (só muda a visão; quem lê a planilha vê todas as abas)
    const carOk = M.car.perfis.filter(p => !p.erro);
    const carSel = () => { const s = localStorage.getItem("paineis_fin_perfil"); return carOk.find(p => p.id === s) || carOk[0] || null; };
    const cp0 = carSel();
    if (cp0 && !cp0.vazio) {
      const mes = h0.getMonth(), ano = h0.getFullYear(), temRv = cp0.rv.some(r => r.ano >= ano - 3), adiant = cp0.liq.some(l => l.m === 8 && l.rv > 0), dissidio = cp0.sal.some(s => s.x.getMonth() === 8);
      if (temRv && (mes === 11 || mes <= 1)) av.push({ ic: "💼", tab: "carr", d: P.ymd(new Date(mes === 11 ? ano + 1 : ano, 1, 28)), t: `Bônus + PLR de ${mes === 11 ? ano : ano - 1} costuma cair em fevereiro`, s: cp0.nome + (cp0.proj && cp0.proj.ciclo === (mes === 11 ? ano : ano - 1) ? ` · previsão de ${P.brlK(cp0.proj.cenarios[0].fev)} a ${P.brlK(cp0.proj.cenarios[2].fev)} líquidos` : cp0.alvo ? " · alvo de bônus " + P.brlK(cp0.alvo) : "") });
      if (adiant && (mes === 7 || mes === 8)) av.push({ ic: "💼", tab: "carr", d: P.ymd(new Date(ano, 8, 30)), t: "Adiantamento da PLR costuma cair no fim de setembro", s: cp0.nome });
      if (dissidio && (mes === 7 || mes === 8)) av.push({ ic: "💼", tab: "carr", d: P.ymd(new Date(ano, 8, 1)), t: "Dissídio: o salário costuma mudar em setembro", s: cp0.nome + " · confira o reajuste no holerite" });
    }
    P.avisos("financeiro", av);
    P.indice("financeiro", [...M.cartRank.slice().sort((a, b) => b.ano - a.ano || b.v - a.v).slice(0, 500).map(r => ({ t: r.est, s: `${r.ano} · ${r.n} compras · ${P.brl(r.v)}`, tab: "cart" })), ...M.cartParc.map(p => ({ t: p.est, s: `parcela ${p.parc} · ${p.cartao} · ${P.brl(p.v, 2)}`, tab: "cart" })), ...M.metas.map(m => ({ t: m.cat, s: "meta mensal " + P.brl(m.meta), tab: "mes" })), ...M.venc.map(v => ({ t: v.ativo, s: [v.inst, v.venc && "vence " + P.dmy(v.venc)].filter(Boolean).join(" · "), tab: "pat" })), ...[...new Set(M.viag.map(v => v.viagem))].map(v => ({ t: v, s: "viagem", tab: "viag" }))]);
    // v104: 5 telas, Hoje no meio (como o app de Viagens). Cada tela abre em tópicos; o conteúdo e as contas são os mesmos do app atual.
    // Tópicos: renderiza a tela inteira (gráficos já com a largura certa) e esconde as seções dos outros tópicos.
    const topicos = (key, T) => el => {
      let sub = sessionStorage.getItem("fin2_" + key); if (!T.some(t => t[0] === sub)) sub = T[0][0];
      el.innerHTML = `<div class="subtabs" role="group" aria-label="Tópicos">${T.map(t => `<button data-s="${t[0]}"><span aria-hidden="true">${t[2]}</span> ${t[1]}</button>`).join("")}</div><div class="topBody"></div>`;
      const body = el.querySelector(".topBody");
      let filtro = null;
      const aplica = () => { if (!filtro) return; body.querySelectorAll(":scope > section.card, :scope > details.card").forEach(s => { const h = (s.querySelector("h2") || {}).textContent || ""; s.hidden = !!h && !filtro.test(h); }); };
      new MutationObserver(aplica).observe(body, { childList: true });
      const go = s => { sub = s; sessionStorage.setItem("fin2_" + key, s); el.querySelectorAll("[data-s]").forEach(b => b.setAttribute("aria-pressed", b.dataset.s === s)); const t = T.find(x => x[0] === s); filtro = t[4] || null; body.innerHTML = ""; t[3](body); aplica(); window.scrollTo({ top: 0 }); };
      el.querySelectorAll("[data-s]").forEach(b => b.onclick = () => go(b.dataset.s));
      go(sub);
    };
    const abre = (tab, key, sub) => { if (key) sessionStorage.setItem("fin2_" + key, sub); P.irPara(tab); };

    P.tabs(root, [
      { id: "mes", label: "Mês e metas", curto: "Mês", ic: "🎯", render: topicos("mes", [
        ["agora", "Este mês", "🎯", el => metaMes(el)],
        ["ano", "No ano", "📅", el => geral(el)],
        ["cat", "Categorias", "🧾", el => categorias(el)]]) },
      { id: "cart", label: "Cartões", ic: "💳", render: topicos("cart", [
        ["res", "Resumo", "💳", el => cartoes(el), /^(Cartões em|Por categoria)/],
        ["onde", "Onde gastamos", "🏪", el => cartoes(el), /^Onde mais gastamos/],
        ["parc", "Parcelas", "🧾", el => cartoes(el), /^Parcelas/]]) },
      { id: "hoje", label: "Hoje", ic: "☀️", ini: true, render: el => hojeF(el) },
      { id: "pat", label: "Patrimônio", ic: "🏦", render: topicos("pat", [
        ["rent", "Rendimento", "📈", el => patrimonio(el), /^(Rentabilidade|Vencimentos)/],
        ["evol", "Evolução", "🏦", el => patrimonio(el), /^(Patrimônio financeiro|Composição)/],
        ["cmp", "Comparar", "⚖️", el => patrimonio(el), /×/],
        ...(M.reservas.some(r => r.t) ? [["filhos", "Filhos", "👧", el => patrimonio(el), /^Reservas/]] : []),
        ["hist", "Desde 2018", "🗓️", el => historico(el)]]) },
      ...(carOk.length ? [{ id: "carr", label: "Carreira", ic: "💼", render: topicos("carr", [
        ["res", "Resumo", "💼", el => carreira(el), /^(Carreira de|Próximo bônus)/],
        ["sal", "Salário", "📈", el => carreira(el), /^(Salário ao longo|Aumento real)/],
        ["rv", "Bônus e PLR", "🎁", el => carreira(el), /^(Bônus e PLR|Próximo bônus)/],
        ["ir", "Impostos e líquido", "🧮", el => carreira(el), /^(Imposto|O que caiu)/],
        ["merc", "Mercado e benefícios", "📊", el => carreira(el), /^(Comparação|Remuneração atual|Benefícios)/],
        // v111: o simulador CLT × CNPJ (MEI, Simples, Lucro Presumido) tinha ficado sem botão desde a v104
        ["cltpj", "CLT × CNPJ", "⚖️", el => {
          if (!P.cltPj) { el.innerHTML = '<section class="card"><p class="empty">A calculadora não carregou. Atualize a página.</p></section>'; return; }
          P.cltPj(el, { perfis: carOk, sel: carSel, volta: () => { const b = el.parentElement && el.parentElement.querySelector('[data-s="res"]'); if (b) b.click(); } });
        }]]) }] : []),
      { id: "viag", label: "Viagens", ic: "🧳", em: "hoje", render: el => { el.innerHTML = '<button type="button" data-volta style="margin:12px 0">‹ Voltar para Hoje</button><div></div>'; el.firstChild.onclick = () => P.irPara("hoje"); viagens(el.lastChild); } }
    ], "fin2");

    // Hoje: o mês até agora contra a meta, avisos e um cartão por assunto (toque abre o tópico certo)
    function hojeF(el) {
      const now = new Date(), ms = M.months.filter(m => m.total).sort((a, b) => b.key - a.key), m = ms[0];
      const isCur = m && m.y === now.getFullYear() && m.m === now.getMonth(), diasMes = m ? new Date(m.y, m.m + 1, 0).getDate() : 30, frac = isCur ? now.getDate() / diasMes : 1;
      const rows = m ? M.metas.map(t => ({ cat: t.cat, meta: t.meta, gasto: m.cats[t.cat] || 0 })) : [];
      const totMeta = sum(rows.map(r => r.meta)), totGasto = sum(rows.map(r => r.gasto)), acima = rows.filter(r => r.gasto > r.meta * frac).sort((a, b) => b.gasto / b.meta - a.gasto / a.meta);
      const pct = totMeta ? totGasto / totMeta : 0, cor = pct > frac ? "var(--critical)" : pct > frac * 0.85 ? "var(--warning)" : "var(--good)";
      const s = yearStats(now.getFullYear()).n ? yearStats(now.getFullYear()) : yearStats(years[0]), anoS = s.ms.length ? s.ms[0].y : years[0], poup = s.sal - s.gasto;
      const pmR = M.posm.filter(r => r.rm !== null), pmL = M.posm[M.posm.length - 1], patL = M.pat[M.pat.length - 1];
      const totParc = sum(M.cartParc.map(p => p.tot)), nParc = M.cartParc.length;
      const p = carSel(), viagAno = sum(M.viag.filter(v => v.ano === now.getFullYear()).map(v => v.valor));
      const lb = (em, cor, tit, sub, vr, at) => `<button type="button" class="lc" style="--c1:${cor}" ${at}>${`<span class="em" aria-hidden="true">${em}</span><span class="tx"><b>${tit}</b>${sub ? `<small>${sub}</small>` : ""}</span>${vr ? `<span class="vr">${vr}</span>` : ""}`}</button>`;
      el.innerHTML = `${m ? `<section class="card topo"><p class="sub">${isCur ? "Este mês até agora" : "Último mês com lançamentos"}</p><h2>${P.MES[m.m]}/${m.y}${ast(m.y, m.m)}</h2>
          <div class="totR"><span aria-hidden="true">🎯</span><div><h2 class="${pct > frac ? "down" : "up"}">${P.brlK(totGasto)}</h2><div class="small muted">de ${P.brlK(totMeta)} da meta · ${P.pct(pct, 0)}</div></div></div>
          <div style="position:relative;height:12px;background:var(--surface-2);border-radius:6px;margin:12px 0 6px" aria-hidden="true"><div style="width:${Math.min(100, pct * 100).toFixed(1)}%;height:100%;background:${cor};border-radius:6px"></div>${isCur ? `<div style="position:absolute;left:${(frac * 100).toFixed(1)}%;top:-3px;bottom:-3px;border-left:2px dashed var(--text-secondary)"></div>` : ""}</div>
          <p class="small" style="margin:0">${acima.length ? `<b class="down">${acima.length} ${acima.length === 1 ? "categoria acima" : "categorias acima"}</b>${isCur ? " do ritmo" : " da meta"}: ${acima.slice(0, 3).map(r => P.esc(r.cat)).join(", ")}` : '<b class="up">Tudo dentro da meta</b>'}${isCur ? ` · dia ${now.getDate()} de ${diasMes}` : ""}</p>
          <div style="margin-top:10px"><button class="btn small" data-ir="mes|mes|agora">Ver por categoria</button></div></section>` : ""}
        ${blocoGastos(lb)}
        ${av.length ? `<h3 class="tit">Avisos</h3><div class="grade">${av.map(a => lb(a.ic, a.nivel === "warn" ? "#c98a00" : "#2f7de1", P.esc(a.t), P.esc(a.s || ""), a.d ? P.dm(P.date(a.d)) : "", `data-ir="${{ mes: "mes|mes|agora", pat: "pat|pat|rent", hist: "pat|pat|hist", carr: "carr|carr|res" }[a.tab] || a.tab}"`)).join("")}</div>` : ""}
        <h3 class="tit">Resumo</h3><div class="grade">
          ${lb("📅", "#2f7de1", `${anoS} até agora`, `média ${P.brlK(s.media)}/mês · salários − gastos ${P.brlK(poup)}`, P.brlK(s.gasto), 'data-ir="mes|mes|ano"')}
          ${lb("💳", "#6e56cf", "Cartões", nParc ? `${nParc} ${nParc === 1 ? "compra parcelada" : "compras parceladas"} em aberto` : "sem parcelas em aberto", totParc ? P.brl(totParc) : "", 'data-ir="cart|cart|res"')}
          ${lb("🏦", "#1f9d6b", "Patrimônio", pmR.length ? `${P.fmt(pmR[pmR.length - 1].pcdi * 100, 0)}% do CDI desde ${P.MES[M.posm[0].x.getMonth()]}/${String(M.posm[0].x.getFullYear()).slice(2)}` : pmL ? `posição de ${P.MES[pmL.x.getMonth()]}/${String(pmL.x.getFullYear()).slice(2)}` : patL ? "fim de " + patL.ano : "", P.brlK(pmL ? pmL.total : patL && patL.total), 'data-ir="pat|pat|rent"')}
          ${p && !p.vazio ? lb("💼", "#b4632a", "Carreira de " + P.esc(p.nome), p.proj ? `próximo bônus + PLR: ${P.brlK(p.proj.cenarios[0].fev)} a ${P.brlK(p.proj.cenarios[2].fev)} em fev` : P.esc(p.cargo || ""), P.brlK(p.mensal), 'data-ir="carr|carr|res"') : ""}
          ${lb("🧳", "#0f8fb3", `Viagens em ${now.getFullYear()}`, "custo total lançado no Planejamento", P.brlK(viagAno), 'data-ir="viag"')}
        </div>`;
      el.querySelectorAll("[data-ir]").forEach(b => b.onclick = () => { const [tab, key, sub] = b.dataset.ir.split("|"); abre(tab, key, sub); });
      ligaGastos(el);
    }

    // v107: Planilha de Gastos Mensais. 🟢 = cartões da aba iguais às faturas; 🟡 = algum cartão ainda pela fatura anterior (estimativa).
    // (funções, e não const: a tela Hoje é desenhada por P.tabs antes destas linhas)
    function pedidos() { return P.caixa ? P.caixa.espera("aba_mes") : []; }
    function blocoGastos(lb) {
      if (!G) return "";
      if (G.erro) return `<h3 class="tit">Planilha de gastos</h3><p class="muted small">Não consegui ler a Planilha de Gastos Mensais: ${P.esc(G.erro)}</p>`;
      const u = G.ult, est = u.cartoes.filter(c => c.st !== "ok"), ped = pedidos(), pp = G.prox && ped.find(o => o.extra && o.extra.aba === G.prox);
      const sitPed = o => o.local ? "guardado só neste aparelho: toque em Enviar no aviso do topo" : /^precisa decidir/i.test(o.sit) ? o.sit : "pedido enviado; a rotina cria a aba às 8h, 14h ou 22h";
      return `<h3 class="tit">Planilha de gastos</h3><div class="grade">
        ${lb(u.ok ? "🟢" : "🟡", u.ok ? "#1f9d6b" : "#c98a00", `Aba ${P.esc(u.aba)}: ${u.ok ? "tudo atualizado" : est.length === 1 ? "1 cartão estimado" : est.length + " cartões estimados"}`,
          u.ok ? (u.cartoes.length ? "cartões iguais às faturas" : "sem cartão para conferir") : P.esc(est.map(c => c.nome).join(", ")) + (est.some(c => c.st === "est") ? " pela fatura do mês anterior" : " a atualizar"), "", "data-gm-ver")}
        ${pp ? lb("⏳", "#2f7de1", `Aba ${P.esc(G.prox)} pedida`, P.esc(sitPed(pp)), "", "data-gm-ver") : G.prox ? lb("➕", "#2f7de1", `Criar aba ${P.esc(G.prox)}`, `copia a ${P.esc(u.aba)} e usa as faturas que já chegaram`, "", "data-gm-novo") : ""}
      </div>`;
    }
    function ligaGastos(el) {
      el.querySelectorAll("[data-gm-ver]").forEach(b => b.onclick = verGastos);
      const n = el.querySelector("[data-gm-novo]"); if (n) n.onclick = pedeAba;
    }
    function verGastos() {
      // v110: mês em que vencem as contas da aba, no mesmo formato do nome da aba (Out26 → venc. Nov26)
      const vencA = a => { const MS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"], m = /^([a-zç]{3})\s*(\d{2})$/i.exec(String(a || "").trim()), i = m ? MS.findIndex(x => x.toLowerCase() === m[1].toLowerCase()) : -1; if (i < 0) return ""; const ano = +m[2] + (i === 11 ? 1 : 0); return `venc. ${MS[(i + 1) % 12]}${String(ano % 100).padStart(2, "0")}`; };
      const tab = a => `<h3 class="tit">Aba ${P.esc(a.aba)}${vencA(a.aba) ? ` <span class="muted" style="font-weight:normal">(${vencA(a.aba)})</span>` : ""} ${a.ok ? "🟢" : "🟡"}</h3>${a.cartoes.length ? `<table class="tbl"><thead><tr><th>Cartão</th><th class="num">Na aba</th><th class="num">Fatura</th><th></th></tr></thead><tbody>${a.cartoes.map(c => `<tr><td>${P.esc(c.nome)}</td><td class="num" style="white-space:nowrap">${P.brl(c.v, 2)}</td><td class="num" style="white-space:nowrap">${c.fat === null ? "—" : P.brl(c.fat, 2)}</td><td title="${ST[c.st][1]}">${ST[c.st][0]}</td></tr>`).join("")}</tbody></table>` : '<p class="muted small">Nenhum cartão com fatura para conferir.</p>'}`;
      const ped = pedidos();
      P.janela("Planilha de gastos", `${G.abas.slice().reverse().map(tab).join("")}
        <p class="small">🟢 fatura real · 🟡 ${ST.est[1]}, ou fatura já chegou e a troca está na fila.</p>
        ${ped.length ? `<p class="small">⏳ ${ped.map(o => `Aba ${P.esc(o.extra.aba || "")}: ${o.local ? "pedido só neste aparelho" : P.esc(o.sit || "pedido enviado, aguardando a rotina")}`).join("<br>")}</p>` : ""}
        <p class="muted small">A Base do Painel já usa a fatura real assim que ela é lançada. A aba do mês é atualizada pela rotina da caixa (8h, 14h e 22h) e pela rotina das faturas do dia 7.</p>`);
    }
    function pedeAba() {
      const d = P.janela("Criar aba " + G.prox, `<p>A rotina vai criar a aba <b>${P.esc(G.prox)}</b> na Planilha de Gastos Mensais, copiando a <b>${P.esc(G.ult.aba)}</b>:</p>
        <ul class="small"><li>todas as linhas, com valores, vencimentos e observações;</li><li>"Pago" apagado da coluna Situação; parcelas avançam (1/2 → 2/2);</li><li>cartão com fatura já lançada → valor da fatura 🟢;</li><li>cartão sem fatura → valor do mês anterior, marcado "Estimativa" 🟡, trocado sozinho quando a fatura chegar.</li></ul>
        <p class="muted small">Antes de mexer, a rotina faz uma cópia da planilha. O app continua sem poder alterar suas planilhas: o pedido vai pela caixa de entrada.</p>
        <div class="filters"><button class="primary" data-sim>Pedir a aba ${P.esc(G.prox)}</button><button data-fecha>Agora não</button></div>`);
      d.querySelector("[data-sim]").onclick = async () => {
        const e = P.caixa && P.caixa.add("aba_mes", { data: P.ymd(new Date()), desc: `Criar aba ${G.prox} na Planilha de Gastos Mensais (cópia da ${G.ult.aba})`, extra: { aba: G.prox, base: G.ult.aba, planilha: GM } });
        d.close(); if (!e) return;
        try { await P.caixa.enviar({ gesto: true }); } catch (err) { P.caixa.erro = err.message; P.caixa.selo(); }
        P.redesenha();
      };
    }

    function yearSel(el, cb) {
      const s = document.createElement("div"); s.className = "filters";
      s.innerHTML = `<label>Ano <select>${years.map(y => `<option ${y === year ? "selected" : ""}>${y}</option>`).join("")}</select></label>`;
      s.querySelector("select").onchange = e => { year = +e.target.value; sessionStorage.setItem("fin_year", year); cb(); };
      el.prepend(s);
    }
    function yearStats(y) {
      const ms = M.months.filter(m => m.y === y && m.total);
      const gasto = sum(ms.map(m => m.total));
      const sal = sum(M.renda.filter(r => r.y === y && ms.some(m => m.m === r.m)).map(r => r.salario));
      const rendaTot = sum(M.renda.filter(r => r.y === y && ms.some(m => m.m === r.m)).map(r => r.renda));
      return { ms, gasto, n: ms.length, media: ms.length ? gasto / ms.length : null, sal, rendaTot };
    }

    function geral(el) {
      const s = yearStats(year), p = yearStats(year - 1);
      const varMedia = p.media ? s.media / p.media - 1 : null;
      const poup = s.sal - s.gasto;
      const patLast = M.pat[M.pat.length - 1], patPrev = M.pat[M.pat.length - 2];
      const viagAno = sum(M.viag.filter(v => v.ano === year).map(v => v.valor));
      el.innerHTML = `
        <section class="card"><h2>${year}</h2><p class="sub">Gastos de consumo, sem transferências internas e aplicações. ${s.n} ${s.n === 1 ? "mês" : "meses"} com lançamentos.</p>
          <div class="tiles">
            <div class="tile"><div class="k">Gasto no ano${astAno(year)}</div><div class="v">${P.brlK(s.gasto)}</div></div>
            <div class="tile"><div class="k">Média mensal</div><div class="v">${P.brlK(s.media)}</div>
              <div class="d ${varMedia > 0 ? "down" : "up"}">${varMedia === null ? "" : P.arrow(varMedia) + " " + P.pct(Math.abs(varMedia)) + " vs " + (year - 1)}</div></div>
            <div class="tile"><div class="k">Salários no período</div><div class="v">${P.brlK(s.sal)}</div><div class="d">Renda total ${P.brlK(s.rendaTot)}</div></div>
            <div class="tile"><div class="k">Salários − gastos</div><div class="v ${poup < 0 ? "down" : "up"}">${P.brlK(poup)}</div><div class="d">Taxa ${s.sal ? P.pct(poup / s.sal, 0) : "—"}</div></div>
            <div class="tile"><div class="k">Viagens no ano</div><div class="v">${P.brlK(viagAno)}</div><div class="d">aba Viagens</div></div>
            <div class="tile"><div class="k">Patrimônio fim ${patLast ? patLast.ano : ""}</div><div class="v">${P.brlK(patLast && patLast.total)}</div>
              <div class="d">${patPrev ? P.pct(patLast.total / patPrev.total - 1, 0, true) + " no ano" : ""}</div></div>
          </div></section>
        <section class="card"><h2>Gastos por mês</h2><p class="sub">Linha tracejada: média mensal de ${year - 1}${p.media ? " (" + P.brlK(p.media) + ")" : ""}.</p><div id="c1"></div></section>
        <section class="card"><h2>Salários × gastos no ano</h2><p class="sub">Por mês.</p><div id="c2"></div></section>${rodape(faltaAno(year))}`;
      yearSel(el, () => geral(el));
      const bars = P.MES.map((lab, m) => { const x = s.ms.find(q => q.m === m); return { label: lab + ast(year, m), value: x ? x.total : null, tip: lab + "/" + year + (ast(year, m) ? "* (dado a verificar)" : "") }; });
      P.barChart(el.querySelector("#c1"), bars, { tipFmt: v => P.brl(v), label: "Gastos por mês", ref: p.media || undefined });
      const r = M.renda.filter(x => x.y === year);
      P.lineChart(el.querySelector("#c2"), [
        { name: "Salários", color: "var(--series-1)", points: r.map(x => ({ x: d(x.y, x.m), y: x.salario })) },
        { name: "Gastos", color: "var(--series-2)", points: s.ms.map(x => ({ x: d(x.y, x.m), y: x.total })) }
      ], { xFmt: v => P.MES[new Date(v).getMonth()], tipFmt: v => P.brl(v), zero: true, label: "Salários e gastos" });
    }

    function metaMes(el) {
      const ms = M.months.filter(m => m.total).sort((a, b) => b.key - a.key);
      if (!ms.length || !M.metas.length) { el.innerHTML = '<p class="empty">Sem lançamentos ou metas.</p>'; return; }
      let key = +(sessionStorage.getItem("fin_mes") || ms[0].key);
      if (!ms.find(m => m.key === key)) key = ms[0].key;
      const m = ms.find(x => x.key === key);
      const now = new Date(), isCur = m.y === now.getFullYear() && m.m === now.getMonth();
      const diasMes = new Date(m.y, m.m + 1, 0).getDate(), frac = isCur ? now.getDate() / diasMes : 1;
      const rows = M.metas.map(t => ({ cat: t.cat, meta: t.meta, gasto: m.cats[t.cat] || 0 }));
      const totMeta = rows.reduce((a, r) => a + r.meta, 0), totGasto = rows.reduce((a, r) => a + r.gasto, 0);
      const outros = (m.total || 0) - totGasto;
      const acima = rows.filter(r => r.gasto > r.meta * frac);
      const bar = (g, meta) => {
        const pct = meta ? g / meta : 0, w = Math.min(pct, 1.5) / 1.5 * 100, mk = 1 / 1.5 * 100, ft = frac / 1.5 * 100;
        const col = pct > frac ? "var(--critical)" : pct > frac * 0.85 ? "var(--warning)" : "var(--good)";
        return `<div style="position:relative;height:10px;background:var(--surface-2);border-radius:4px;margin-top:4px">
          <div style="width:${w.toFixed(1)}%;height:100%;background:${col};border-radius:0 4px 4px 0"></div>
          <div title="meta" style="position:absolute;left:${mk}%;top:-3px;bottom:-3px;width:2px;background:var(--text-primary)"></div>
          ${isCur ? `<div title="ritmo do mês" style="position:absolute;left:${ft}%;top:-3px;bottom:-3px;width:0;border-left:2px dashed var(--text-secondary)"></div>` : ""}</div>`;
      };
      el.innerHTML = `<div class="filters"><label>Mês <select id="ms">${ms.map(x => `<option value="${x.key}" ${x.key === key ? "selected" : ""}>${P.MES[x.m]}/${x.y}${ast(x.y, x.m)}</option>`).join("")}</select></label></div>
        <section class="card"><h2>${P.MES[m.m]}/${m.y}${ast(m.y, m.m)} × meta mensal 2027</h2>
          <p class="sub">${isCur ? `Mês em andamento: dia ${now.getDate()} de ${diasMes}. A linha tracejada é onde o gasto deveria estar hoje.` : "Mês fechado. Último mês com lançamentos na planilha: " + P.MES[ms[0].m] + "/" + ms[0].y + "."}</p>
          <div class="tiles">
            <div class="tile"><div class="k">Gasto nas categorias com meta</div><div class="v ${totGasto > totMeta * frac ? "down" : "up"}">${P.brlK(totGasto)}</div><div class="d">meta ${P.brlK(totMeta)} · ${P.pct(totMeta ? totGasto / totMeta : 0, 0)}</div></div>
            <div class="tile"><div class="k">Categorias acima</div><div class="v ${acima.length ? "down" : "up"}">${acima.length} de ${rows.length}</div><div class="d">${isCur ? "no ritmo do mês" : "no mês"}</div></div>
            <div class="tile"><div class="k">Fora das metas</div><div class="v">${P.brlK(outros)}</div><div class="d">categorias sem meta (ex.: sem categoria)</div></div></div></section>
        <section class="card"><h2>Por categoria</h2><p class="sub">Barra: gasto ÷ meta. Traço cheio: 100% da meta. Verde dentro, amarelo perto, vermelho acima.</p>
          ${rows.sort((a, b) => b.gasto / (b.meta || 1) - a.gasto / (a.meta || 1)).map(r => `<div style="margin:10px 0">
            <div style="display:flex;justify-content:space-between;gap:8px;font-size:13px"><span>${P.esc(r.cat)}</span>
            <span style="font-variant-numeric:tabular-nums">${P.brl(r.gasto)} <span class="muted">/ ${P.brl(r.meta)}</span> · <b class="${r.gasto > r.meta * frac ? "down" : "up"}">${P.pct(r.meta ? r.gasto / r.meta : 0, 0)}</b></span></div>${bar(r.gasto, r.meta)}</div>`).join("")}
        </section><p class="muted small">Metas da aba "Metas 2027". O mês só aparece quando a planilha de gastos tem lançamentos dele.</p>${rodape(M.falta.filter(f => f.key === m.key || f.key > ms[0].key))}`;
      el.querySelector("#ms").onchange = e => { sessionStorage.setItem("fin_mes", e.target.value); metaMes(el); };
    }

    function categorias(el) {
      const s = yearStats(year);
      const cats = {};
      s.ms.forEach(m => Object.entries(m.cats).forEach(([k, v]) => { if (!EXCL.includes(k)) cats[k] = (cats[k] || 0) + v; }));
      const rows = Object.entries(cats).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
      const metaMap = Object.fromEntries(M.metas.map(m => [m.cat, m]));
      el.innerHTML = `
        <section class="card"><h2>Onde foi o dinheiro em ${year}${astAno(year)}</h2><p class="sub">Total do ano por categoria.</p><div id="hb"></div></section>
        <section class="card"><h2>Média mensal × meta 2027</h2><p class="sub">Metas da aba "Metas 2027" (corte definido por você na coluna C).</p>
          ${P.table(rows.filter(([k]) => metaMap[k]), [
            { h: "Categoria", f: ([k]) => P.esc(k) },
            { h: "Média/mês", n: 1, f: ([, v]) => P.brl(v / s.n) },
            { h: "Meta/mês", n: 1, f: ([k]) => P.brl(metaMap[k].meta) },
            { h: "Status", f: ([k, v]) => { const ok = v / s.n <= metaMap[k].meta; return `<span class="pill ${ok ? "good" : "bad"}">${ok ? "● dentro" : "▲ acima"}</span>`; } }
          ])}
        </section>${rodape(faltaAno(year))}`;
      yearSel(el, () => categorias(el));
      P.hbars(el.querySelector("#hb"), rows.map(([k, v]) => ({ label: k, value: v, note: P.pct(v / s.gasto, 0) })));
    }

    function patrimonio(el) {
      const last = M.pat[M.pat.length - 1];
      const rl = M.reservas.filter(r => r.t);
      const PM = M.posm, pmL = PM[PM.length - 1], pmR = PM.filter(r => r.rm !== null);
      const rentCard = `<section class="card"><h2>Rentabilidade da carteira (mês a mês)${M.faltaPat.length ? "*" : ""}</h2>
        <p class="sub">Aba "Posição Mensal": saldo de cada aplicação no fim do mês e aportes/resgates. Retorno pelo método de Dietz (desconta o dinheiro que entrou e saiu), comparado com CDI e IPCA.</p>
        ${pmR.length ? `<div class="tiles">
          <div class="tile"><div class="k">Rentab. acumulada</div><div class="v">${P.pct(pmR[pmR.length - 1].ra, 2, true)}</div><div class="d">desde ${P.MES[PM[0].x.getMonth()]}/${String(PM[0].x.getFullYear()).slice(2)}</div></div>
          <div class="tile"><div class="k">% do CDI</div><div class="v ${pmR[pmR.length - 1].pcdi >= 1 ? "up" : "down"}">${pmR[pmR.length - 1].pcdi === null ? "—" : P.fmt(pmR[pmR.length - 1].pcdi * 100, 0) + "%"}</div><div class="d">CDI ${P.pct(pmR[pmR.length - 1].cdiA, 2, true)}</div></div>
          <div class="tile"><div class="k">Retorno real</div><div class="v ${pmR[pmR.length - 1].real >= 0 ? "up" : "down"}">${P.pct(pmR[pmR.length - 1].real, 2, true)}</div><div class="d">acima do IPCA</div></div></div>
          <div id="rx"></div>
          <details class="tbl"><summary>Ver meses</summary>${P.table(pmR.slice().reverse(), [
            { h: "Mês", f: r => P.MES[r.x.getMonth()] + "/" + String(r.x.getFullYear()).slice(2) },
            { h: "Total", n: 1, f: r => P.brlK(r.total) }, { h: "Aportes", n: 1, f: r => r.aporte ? P.brlK(r.aporte) : "—" },
            { h: "Mês", n: 1, f: r => P.pct(r.rm, 2, true) }, { h: "Acum.", n: 1, f: r => P.pct(r.ra, 2, true) },
            { h: "CDI acum.", n: 1, f: r => r.cdiA === null ? "—" : P.pct(r.cdiA, 2, true) }])}</details>`
          : `<p class="empty">${pmL ? "Base lançada em " + P.MES[pmL.x.getMonth()] + "/" + pmL.x.getFullYear() + " (" + P.brlK(pmL.total) + "). " : ""}A rentabilidade aparece a partir do primeiro mês preenchido depois da base: lance o saldo de cada aplicação no fim do mês (e os aportes/resgates do mês) na aba "Posição Mensal".</p>`}</section>`;
      const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
      const dd = x => x ? Math.round((x - hoje) / 864e5) : null;
      const pill = (n, txt) => n === null ? "" : `<span class="pill ${n <= 30 ? "bad" : n <= 90 ? "warn" : "good"}">${txt} ${n <= 365 ? "em " + n + " dias" : "em ~" + P.fmt(n / 365.25, 1) + " anos"}</span>`;
      const V = M.venc.slice().sort((a, b) => (a.venc || 9e15) - (b.venc || 9e15));
      const vencCard = V.length ? `<section class="card"><h2>Vencimentos e cupons</h2><p class="sub">Aba "Vencimentos": títulos e CDBs com data de vencimento e próximo pagamento de juros. Aviso com 90 e 30 dias.</p>
        <div class="list">${V.map(v => `<div class="item"><div class="t">${P.esc(v.ativo)}</div>
          <div class="m">${v.venc ? "Vence " + P.dmy(v.venc) + " " + pill(dd(v.venc), "vence") : '<span class="pill warn">vencimento a informar</span>'}${v.cupom ? " · próximo cupom " + P.dmy(v.cupom) + (dd(v.cupom) <= 30 ? " " + pill(dd(v.cupom), "cupom") : "") : ""}</div>
          <div class="m">${P.esc(v.inst)}${v.qt !== null ? " · " + P.fmt(v.qt, 2) + " título(s)" : ""}${v.obs ? " · " + P.esc(v.obs) : ""}</div></div>`).join("")}</div></section>` : "";
      el.innerHTML = rentCard + vencCard + `
        <section class="card"><h2>Patrimônio financeiro (fim de ano)</h2><p class="sub">Aba "Patrimônio Anual", a partir de informes e IRPF.</p><div id="pb"></div>
          <details class="tbl"><summary>Ver tabela</summary>${P.table(M.pat.slice().reverse(), [
            { h: "Ano", f: r => r.ano }, { h: "Total", n: 1, f: r => P.brl(r.total) },
            { h: "Var.", n: 1, f: (r) => { const i = M.pat.indexOf(r); return i > 0 ? P.pct(r.total / M.pat[i - 1].total - 1, 0, true) : "—"; } },
            { h: "Obs.", f: r => `<span class="muted small">${P.esc(r.obs)}</span>` }])}</details></section>
        <section class="card"><h2>Composição no fim de ${last ? last.ano : ""}</h2><div id="comp"></div></section>
        ${M.bench.length ? `<section class="card"><h2>Patrimônio × CDI, IPCA, Ibovespa e S&P 500</h2>
          <div class="filters"><label>Base (índice 100 no fim de) <select id="bb">${M.pat.slice(0, -1).map(p => `<option>${p.ano}</option>`).join("")}</select></label></div>
          <p class="sub">S&P 500 convertido para reais (inclui o câmbio). Atenção: a linha do patrimônio inclui aportes e resgates, então mede crescimento do patrimônio, não rentabilidade da carteira.</p>
          <div id="bx"></div><div id="btab"></div></section>` : ""}
        ${rl.length ? `<section class="card"><h2>Reservas dos filhos</h2><p class="sub">${P.esc(M.resHdr[1] || "")} e ${P.esc(M.resHdr[2] || "")}, mês a mês.</p><div id="res"></div></section>` : ""}${rodape(M.faltaPat)}`;
      if (pmR.length) {
        const base = PM.indexOf(pmR[0]) > 0 ? PM[PM.indexOf(pmR[0]) - 1].x : pmR[0].x;
        const ser = (f) => [{ x: base, y: 100 }].concat(pmR.filter(r => f(r) !== null).map(r => ({ x: r.x, y: 100 * (1 + f(r)) })));
        P.lineChart(el.querySelector("#rx"), [
          { name: "Carteira", color: "var(--text-primary)", points: ser(r => r.ra) },
          { name: "CDI", color: "var(--series-1)", points: ser(r => r.cdiA) },
          { name: "IPCA", color: "var(--text-secondary)", dash: true, points: ser(r => r.ipcaA) }
        ], { xFmt: v => { const x = new Date(v); return P.MES[x.getMonth()] + "/" + String(x.getFullYear()).slice(2); }, tipFmt: v => P.fmt(v, 2), label: "Carteira x CDI x IPCA (base 100)" });
      }
      P.barChart(el.querySelector("#pb"), M.pat.map(r => ({ label: String(r.ano), value: r.total })), { tipFmt: v => P.brl(v), color: "var(--series-3)", label: "Patrimônio por ano" });
      if (last) P.hbars(el.querySelector("#comp"), last.parts.filter(p => p.v).sort((a, b) => b.v - a.v).map(p => ({ label: p.h, value: p.v, note: P.pct(p.v / last.total, 0) })), { color: "var(--series-3)" });
      const drawBench = () => {
        const y0 = +(sessionStorage.getItem("fin_base") || M.pat[0].ano);
        const sel = el.querySelector("#bb"); if (sel) sel.value = String(y0);
        const PB = M.pat.filter(p => p.ano >= y0), base = PB[0];
        const anos = PB.map(p => p.ano);
        const idx = f => { let v = 100; return anos.map((a, i) => { if (i > 0) { const b = M.bench.find(x => x.ano === a); const r = b ? f(b) : null; v = r === null ? null : (v === null ? null : v * (1 + r)); } return { x: new Date(a, 11, 31), y: v }; }); };
        const patIdx = PB.map(p => ({ x: new Date(p.ano, 11, 31), y: p.total / base.total * 100 }));
        P.lineChart(el.querySelector("#bx"), [
          { name: "Patrimônio", color: "var(--text-primary)", points: patIdx },
          { name: "CDI", color: "var(--series-1)", points: idx(b => b.cdi) },
          { name: "IPCA", color: "var(--text-secondary)", dash: true, points: idx(b => b.ipca) },
          { name: "Ibovespa", color: "var(--series-2)", points: idx(b => b.ibov) },
          { name: "S&P 500 (R$)", color: "var(--series-3)", points: idx(b => b.spxBrl) }
        ], { xFmt: v => String(new Date(v).getFullYear()), tipFmt: v => P.fmt(v, 0), label: "Patrimônio contra benchmarks" });
        const pv = a => { const i = M.pat.findIndex(p => p.ano === a); return i > 0 ? M.pat[i].total / M.pat[i - 1].total - 1 : null; };
        const cell = (v, ref) => v === null || v === undefined ? "—" : `<span class="${ref !== undefined && ref !== null ? (v >= ref ? "up" : "down") : ""}">${P.pct(v, 1, true)}</span>`;
        const linhas = M.bench.filter(b => b.ano > y0);
        const acum = f => linhas.filter(b => PB.some(p => p.ano === b.ano)).reduce((a, b) => a * (1 + (f(b) || 0)), 1) - 1;
        const last = PB[PB.length - 1];
        el.querySelector("#btab").innerHTML = P.table([...linhas.slice().reverse(), { ano: `Acum. ${y0}–${last.ano}`, acum: true }], [
          { h: "Ano", f: b => b.acum ? `<b>${b.ano}</b>` : `${b.ano}${b.per && b.per !== "ano" ? '<div class="muted small">parcial</div>' : ""}` },
          { h: "Patrimônio", n: 1, f: b => b.acum ? `<b>${P.pct(last.total / base.total - 1, 0, true)}</b>` : cell(pv(b.ano)) },
          { h: "CDI", n: 1, f: b => b.acum ? P.pct(acum(x => x.cdi), 0, true) : cell(b.cdi) },
          { h: "IPCA", n: 1, f: b => b.acum ? P.pct(acum(x => x.ipca), 0, true) : cell(b.ipca) },
          { h: "Ibovespa", n: 1, f: b => b.acum ? P.pct(acum(x => x.ibov), 0, true) : cell(b.ibov) },
          { h: "S&P (R$)", n: 1, f: b => b.acum ? P.pct(acum(x => x.spxBrl), 0, true) : cell(b.spxBrl) },
          { h: "S&P (US$)", n: 1, f: b => b.acum ? P.pct(acum(x => x.spxUsd), 0, true) : cell(b.spxUsd) }
        ]) + '<p class="muted small">Fonte: aba "Benchmarks". CDI e IPCA oficiais (BCB/B3 e IBGE); Ibovespa, S&P 500 e dólar pelo Google Finance (fechamento de dezembro; ano corrente até hoje). Índices sem dividendos.</p>';
      };
      if (M.bench.length && M.pat.length > 1) {
        drawBench();
        el.querySelector("#bb").onchange = e => { sessionStorage.setItem("fin_base", e.target.value); drawBench(); };
      }
      if (rl.length) P.lineChart(el.querySelector("#res"), [
        { name: M.resHdr[1] || "A", color: "var(--series-1)", points: rl.map(r => ({ x: d(r.y, r.m), y: r.a })) },
        { name: M.resHdr[2] || "B", color: "var(--series-2)", points: rl.map(r => ({ x: d(r.y, r.m), y: r.b })) }
      ], { xFmt: v => { const x = new Date(v); return P.MES[x.getMonth()] + "/" + String(x.getFullYear()).slice(2); }, tipFmt: v => P.brl(v), zero: true });
    }

    function cartoes(el) {
      const anosC = [...new Set(M.cartCat.map(r => r.x.getFullYear()))].sort((a, b) => b - a);
      if (!anosC.length) { el.innerHTML = '<section class="card"><p class="empty">Sem faturas detalhadas na aba "Cartões App".</p></section>'; return; }
      const yc = anosC.includes(year) ? year : anosC[0];
      const cy = M.cartCat.filter(r => r.x.getFullYear() === yc);
      const tot = sum(cy.map(r => r.v));
      const porCat = {}; cy.forEach(r => porCat[r.cat] = (porCat[r.cat] || 0) + r.v);
      const meses = [...new Set(cy.map(r => r.x.getMonth()))].sort((a, b) => a - b);
      const cats = Object.entries(porCat).sort((a, b) => b[1] - a[1]).map(([k]) => k);
      const cel = (m, c) => sum(cy.filter(r => r.x.getMonth() === m && r.cat === c).map(r => r.v));
      const rank = M.cartRank.filter(r => r.ano === yc).sort((a, b) => b.v - a.v).slice(0, 15);
      // parcelas a vencer: cada linha da última fatura gera 1 parcela por mês seguinte
      const proj = {};
      M.cartParc.forEach(p => { for (let k = 1; k <= p.rest; k++) { const x = new Date(p.x.getFullYear(), p.x.getMonth() + k, 1); const key = x.getTime(); proj[key] = (proj[key] || 0) + p.v; } });
      const projArr = Object.keys(proj).map(Number).sort((a, b) => a - b).map(t => ({ x: new Date(t), v: proj[t] }));
      const totParc = sum(M.cartParc.map(p => p.tot));
      const ultFat = M.cartParc.length ? M.cartParc[0].x : null;
      el.innerHTML = `
        <section class="card"><h2>Cartões em ${yc}${astAno(yc, 1)}</h2><p class="sub">${P.brl(tot)} em faturas detalhadas · ${meses.length} ${meses.length === 1 ? "mês" : "meses"} · fatura entra no mês anterior ao vencimento</p>
          <div id="cm"></div></section>
        <section class="card"><h2>Por categoria (${yc})</h2><div id="cc"></div>
          <details class="tbl"><summary>Ver mês a mês</summary>${P.table(cats, [
            { h: "Categoria", f: c => P.esc(c) },
            ...meses.map(m => ({ h: P.MES[m] + ast(yc, m, 1), n: 1, f: c => { const v = cel(m, c); return v ? P.brlK(v) : "—"; } })),
            { h: "Total", n: 1, f: c => P.brlK(porCat[c]) }
          ])}</details></section>
        <section class="card"><h2>Onde mais gastamos (${yc})</h2><p class="sub">Top 15 estabelecimentos, sem tarifas e ajustes.</p>
          ${P.table(rank, [
            { h: "#", f: (r, i) => i + 1 },
            { h: "Estabelecimento", f: r => P.esc(r.est) },
            { h: "Compras", n: 1, f: r => r.n },
            { h: "Total", n: 1, f: r => P.brl(r.v) },
            { h: "% do ano", n: 1, f: r => tot ? P.pct(r.v / tot, 1) : "—" }
          ], { empty: "Sem lançamentos no ano." })}</section>
        <section class="card"><h2>Parcelas a vencer</h2><p class="sub">${ultFat ? "A partir da fatura de " + P.MES[ultFat.getMonth()] + "/" + ultFat.getFullYear() + " · " : ""}${P.brl(totParc)} já comprometidos</p>
          <div id="cp"></div>
          ${P.table(M.cartParc, [
            { h: "Cartão", f: p => P.esc(p.cartao) },
            { h: "Estabelecimento", f: p => P.esc(p.est) },
            { h: "Parcela", f: p => P.esc(p.parc) },
            { h: "Valor", n: 1, f: p => P.brl(p.v, 2) },
            { h: "Faltam", n: 1, f: p => p.rest },
            { h: "Restante", n: 1, f: p => P.brl(p.tot, 2) }
          ], { empty: "Nenhuma compra parcelada em aberto." })}</section>${rodape(faltaAno(yc, 1))}`;
      yearSel(el, () => cartoes(el));
      P.barChart(el.querySelector("#cm"), meses.map(m => ({ label: P.MES[m] + ast(yc, m, 1), value: sum(cy.filter(r => r.x.getMonth() === m).map(r => r.v)) })), { tipFmt: v => P.brl(v), color: "var(--series-1)" });
      P.hbars(el.querySelector("#cc"), cats.map(c => ({ label: c, value: porCat[c], note: tot ? P.pct(porCat[c] / tot, 0) : "" })), { color: "var(--series-1)" });
      if (projArr.length) P.barChart(el.querySelector("#cp"), projArr.map(p => ({ label: P.MES[p.x.getMonth()] + "/" + String(p.x.getFullYear()).slice(2), value: p.v })), { tipFmt: v => P.brl(v), color: "var(--series-2)", height: 160 });
    }

    function viagens(el) {
      const anos = [...new Set(M.viag.map(v => v.ano))].sort();
      const vy = M.viag.filter(v => v.ano === year);
      const porViagem = {}; vy.forEach(v => porViagem[v.viagem] = (porViagem[v.viagem] || 0) + v.valor);
      const porTipo = {}; vy.forEach(v => porTipo[v.tipo] = (porTipo[v.tipo] || 0) + v.valor);
      const tot = sum(vy.map(v => v.valor));
      el.innerHTML = `
        <section class="card"><h2>Custo das viagens por ano</h2><p class="sub">${raw.viagDireto ? 'Direto da planilha "Planejamento de Viagem".' : 'Aba "Viagens" do Painel: pode estar atrasada em relação ao Planejamento.'}</p><div id="va"></div></section>
        <section class="card"><h2>Viagens de ${year}</h2><p class="sub">${Object.keys(porViagem).length} viagens · ${P.brl(tot)}</p>
          ${Object.keys(porViagem).length ? Object.entries(porViagem).sort((a, b) => b[1] - a[1]).map(([k, v]) => {
            return `<div style="display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--border)"><span>${P.esc(k)}</span><b style="font-variant-numeric:tabular-nums">${P.brl(v)}</b></div>`;
          }).join("") : '<p class="empty">Sem viagens lançadas no ano.</p>'}
          <p class="muted small">Detalhe dos gastos: <a href="../viagens/">Viagens &amp; Milhas</a>. Viagens concluídas em "Histórico de viagens", futuras em "Próximas viagens".</p></section>
        <section class="card"><h2>Por tipo de gasto (${year})</h2><div id="vt"></div></section>`;
      yearSel(el, () => viagens(el));
      P.barChart(el.querySelector("#va"), anos.map(a => ({ label: String(a), value: sum(M.viag.filter(v => v.ano === a).map(v => v.valor)) })), { tipFmt: v => P.brl(v), color: "var(--series-2)", highlight: anos.indexOf(year) >= 0 ? anos.indexOf(year) : undefined });
      P.hbars(el.querySelector("#vt"), Object.entries(porTipo).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: k, value: v, note: tot ? P.pct(v / tot, 0) : "" })), { color: "var(--series-2)" });
    }

    function carreira(el) {
      const p = carSel(); if (!p) { el.innerHTML = '<section class="card"><p class="empty">Sem acesso às abas de carreira.</p></section>'; return; }
      const dv = v => { if (typeof v === "number" && v > 20000) return P.dmy(P.date(v)); return P.esc(v === null || v === undefined ? "" : v); };
      const vv = v => typeof v === "number" ? P.brl(v, 2) : P.esc(v || "");
      const seletor = carOk.length > 1 ? `<div class="filters" role="group" aria-label="Ver carreira de">${carOk.map(x => `<button class="btn small${x.id === p.id ? " primary" : ""}" data-pf="${P.esc(x.id)}" aria-pressed="${x.id === p.id}">${P.esc(x.nome)}</button>`).join("")}</div>
        <p class="muted small">O perfil escolhido fica guardado neste aparelho e só muda o que aparece aqui. Quem tem acesso à planilha consegue abrir todas as abas.</p>` : "";
      const liga = () => el.querySelectorAll("[data-pf]").forEach(b => b.onclick = () => { localStorage.setItem("paineis_fin_perfil", b.dataset.pf); carreira(el); });
      if (p.vazio) {
        el.innerHTML = `<section class="card"><h2>Carreira de ${P.esc(p.nome)}</h2>${seletor}<p class="empty">Ainda sem dados. Preencha a aba "Carreira_${P.esc(p.nome)}" do Painel Financeiro: salário (A:F), bônus e PLR (H:R), remuneração atual (T:W), benefícios (Y:AE), líquido por mês (AG:AL) e impostos (AN:BH). Em breve dá para mandar prints e PDFs por aqui.</p></section>`;
        liga(); return;
      }
      // Salário vigente no fim de cada ano (ano corrente: hoje) e aumento real contra o IPCA da aba Benchmarks
      const vigEm = d => { let s = null; p.sal.forEach(x => { if (x.x <= d) s = x; }); return s; };
      const anoAt = h0.getFullYear(), anos = [];
      if (p.sal.length) for (let y = p.sal[0].x.getFullYear(); y <= anoAt; y++) { const s = vigEm(y === anoAt ? h0 : new Date(y, 11, 31)); if (s) anos.push({ y, v: s.v, cargo: s.cargo }); }
      const ipca = y => { const b = M.bench.find(q => q.ano === y); return b ? b.ipca : null; };
      anos.forEach((a, i) => { const ant = anos[i - 1]; a.nom = ant ? a.v / ant.v - 1 : null; a.ip = ipca(a.y); a.real = a.nom !== null && a.ip !== null ? (1 + a.nom) / (1 + a.ip) - 1 : null; a.parcial = a.y === anoAt; });
      const comI = anos.slice(1).filter(a => a.ip !== null), base = anos[0], ult = anos[anos.length - 1];
      const nomAc = base && ult && ult !== base ? ult.v / base.v - 1 : null;
      const ipAc = comI.length === anos.length - 1 && comI.length ? comI.reduce((s, a) => s * (1 + a.ip), 1) - 1 : null;
      const realAc = nomAc !== null && ipAc !== null ? (1 + nomAc) / (1 + ipAc) - 1 : null;
      const ultRv = p.rv.filter(r => r.total).slice(-1)[0], pj = p.proj;
      // Mercado: só fontes do perfil; posição do salário mensal na faixa
      const merc = M.car.mercado.filter(m => m.pessoa.toLowerCase() === p.nome.toLowerCase());
      const pos = m => { const v = p.mensal; if (v === null) return "—"; if (m.min !== null && v < m.min) return '<span class="down">abaixo da faixa</span>'; if (m.max !== null && v > m.max) return '<span class="up">acima da faixa</span>';
        if (m.med !== null) return v >= m.med ? '<span class="up">acima da mediana</span>' : "dentro, abaixo da mediana"; if (m.min === null) return "abaixo do teto"; if (m.max === null) return "acima do piso"; return "dentro da faixa"; };
      const faixa = m => { const lo = Math.min(...[m.min, m.med, m.max, p.mensal].filter(v => v !== null)) * 0.9, hi = Math.max(...[m.min, m.med, m.max, p.mensal].filter(v => v !== null)) * 1.05, x = v => ((v - lo) / (hi - lo) * 100).toFixed(1);
        const a = m.min ?? m.med ?? m.max, b = m.max ?? m.med ?? m.min;
        return `<div style="position:relative;height:14px;background:var(--surface-2);border-radius:7px;margin:4px 0 2px" aria-hidden="true"><span style="position:absolute;left:${x(a)}%;width:${Math.max(1, x(b) - x(a))}%;top:0;bottom:0;background:var(--series-3);opacity:.5;border-radius:7px"></span>${m.med !== null ? `<span style="position:absolute;left:${x(m.med)}%;top:0;bottom:0;width:2px;background:var(--series-3)"></span>` : ""}${p.mensal !== null ? `<span title="Você" style="position:absolute;left:calc(${x(p.mensal)}% - 6px);top:1px;width:12px;height:12px;border-radius:6px;background:var(--series-1);border:2px solid var(--surface-1)"></span>` : ""}</div>`; };
      const liqAnos = [...new Set(p.liq.map(l => l.y))].sort((a, b) => b - a).map(y => { const ls = p.liq.filter(l => l.y === y); return { y, n: ls.length, sal: sum(ls.map(l => l.sal)), fer: sum(ls.map(l => l.fer)), d13: sum(ls.map(l => l.d13)), rv: sum(ls.map(l => l.rv)) }; });
      el.innerHTML = `
        <section class="card"><h2>Carreira de ${P.esc(p.nome)}</h2>${seletor}${p.cargo ? `<p class="sub">${P.esc(p.cargo)}</p>` : ""}
          <div class="tiles">
            <div class="tile"><div class="k">Salário mensal</div><div class="v">${P.brlK(p.mensal)}</div><div class="d">${ult && ult.nom !== null ? P.arrow(ult.nom) + " " + P.pct(ult.nom, 1, true) + " no ano" : ""}</div></div>
            <div class="tile"><div class="k">Aumento real desde ${base ? base.y : "—"}</div><div class="v ${realAc < 0 ? "down" : "up"}">${P.pct(realAc, 0, true)}</div><div class="d">Nominal ${P.pct(nomAc, 0, true)} · IPCA ${P.pct(ipAc, 0, true)}</div></div>
            <div class="tile"><div class="k">Bônus + PLR ${ultRv ? ultRv.ano : ""}</div><div class="v">${P.brlK(ultRv && ultRv.total)}</div><div class="d">${p.alvo ? "Alvo de bônus " + P.brlK(p.alvo) : "bruto"}</div></div>
            <div class="tile"><div class="k">Pacote total no ano</div><div class="v">${P.brlK(p.pacote)}</div><div class="d">salário, PLR, bônus e benefícios</div></div>
          </div></section>
        ${p.sal.length ? `<section class="card"><h2>Salário ao longo do tempo</h2><p class="sub">Salário mensal bruto em cada mudança.</p><div id="cs1"></div>
          ${P.table(p.sal.slice().reverse(), [
            { h: "Desde", f: s => P.MES[s.x.getMonth()] + "/" + s.x.getFullYear() },
            { h: "Salário", n: 1, f: s => P.brl(s.v, 2) },
            { h: "Mudança", n: 1, f: s => { const i = p.sal.indexOf(s); return i ? `<span class="${s.v < p.sal[i - 1].v ? "down" : "up"}">${P.pct(s.v / p.sal[i - 1].v - 1, 1, true)}</span>` : "—"; } },
            { h: "Cargo / evento", f: s => P.esc([s.cargo, s.comp].filter(Boolean).join(" · ")) }
          ])}</section>` : ""}
        ${anos.length > 1 ? `<section class="card"><h2>Aumento real × IPCA</h2><p class="sub">Salário vigente no fim de cada ano, contra a inflação do ano (aba Benchmarks). Aumento real = quanto o salário cresceu acima da inflação.</p><div id="cs2"></div>
          ${P.table(anos.slice(1).reverse(), [
            { h: "Ano", f: a => a.y + (a.parcial ? "*" : "") },
            { h: "Salário", n: 1, f: a => P.brlK(a.v) },
            { h: "Nominal", n: 1, f: a => P.pct(a.nom, 1, true) },
            { h: "IPCA", n: 1, f: a => P.pct(a.ip, 1) },
            { h: "Real", n: 1, f: a => a.real === null ? "—" : `<b class="${a.real < 0 ? "down" : "up"}">${P.pct(a.real, 1, true)}</b>` }
          ])}<p class="muted small">* Ano corrente: salário de hoje e IPCA acumulado até o último mês divulgado.</p></section>` : ""}
        ${p.rv.length ? `<section class="card"><h2>Bônus e PLR por ano</h2><p class="sub">Valores brutos, pelo ano de referência (pagos no começo do ano seguinte).</p><div id="cs3"></div>
          ${P.table(p.rv.slice().reverse(), [
            { h: "Ano", f: r => r.ano },
            { h: "Bônus", n: 1, f: r => P.brlK(r.bonus) },
            { h: "PLR", n: 1, f: r => P.brlK(r.plr) },
            { h: "Total", n: 1, f: r => `<b>${P.brlK(r.total ?? r.email)}</b>${r.total === null && r.email !== null ? ' <span class="muted small">(anotação)</span>' : ""}` },
            { h: "Líquido", n: 1, f: r => r.liq !== null && r.total ? P.brlK(r.liq) + ` <span class="muted small">${P.pct(r.liq / r.total, 0)}</span>` : "—" },
            { h: "Cargo", f: r => P.esc(r.cargo) }
          ])}</section>` : ""}
        ${pj ? `<section class="card"><h2>Próximo bônus + PLR (${pj.ciclo}, pago em fev/${pj.ciclo + 1})</h2><p class="sub">Estimativa pelo seu histórico, não é promessa. Bônus = alvo de ${P.brlK(p.alvo)} × cenário. PLR = salário atual × a proporção PLR ÷ salário dos últimos anos (${pj.raz.map(r => P.fmt(r, 2)).join(", ")} salários). IR pela tabela da PLR.</p>
          <div class="tiles">${pj.cenarios.map(c => `<div class="tile"><div class="k">${c.nome} · cai em fevereiro</div><div class="v">${P.brlK(c.fev)}</div><div class="d">bruto ${P.brlK(c.bruto)} · IR ${P.brlK(c.ir)}</div></div>`).join("")}</div>
          ${P.table([
            { k: "Bônus", f: c => P.brlK(c.bonus) + ` <span class="muted small">${P.pct(c.pct, 0)}</span>` },
            { k: "PLR", f: c => P.brlK(c.plr) },
            { k: "Bruto", f: c => `<b>${P.brlK(c.bruto)}</b>` },
            { k: "IR", f: c => `<span class="down">−${P.brlK(c.ir)}</span> <span class="muted small">${P.pct(c.ir / c.bruto, 0)}</span>` },
            { k: "Líquido do ciclo", f: c => P.brlK(c.liq) },
            ...(pj.adiant ? [{ k: "Já recebido em setembro", f: () => "−" + P.brlK(pj.adiant) }] : []),
            { k: "Cai em fevereiro", f: c => `<b class="up">${P.brlK(c.fev)}</b>` }
          ], [{ h: "", f: r => P.esc(r.k) }, ...pj.cenarios.map(c => ({ h: c.nome, n: 1, f: r => r.f(c) }))])}
          ${pj.salProx !== null ? `<p class="small">Salário depois do dissídio de set/${pj.ciclo + 1}: ≈ <b>${P.brl(pj.salProx, 0)}</b> por mês (${P.pct(pj.diss, 1, true)}), sem contar mérito ou promoção.</p>` : ""}
          <p class="muted small">Para planejar gastos, use o conservador. Os percentuais e a tabela do IR ficam na aba Impostos da planilha de salários.</p></section>` : ""}
        ${p.irSal.length || p.irRv.length ? `<section class="card"><h2>Imposto de renda: bruto × líquido</h2>
          ${p.irSal.length ? `<p class="sub">Salário no ano (informe de rendimentos do RH). O bônus e a PLR pagam IR à parte, na tabela abaixo.</p><div id="cs4"></div>
          ${P.table(p.irSal.slice().reverse(), [
            { h: "Ano", f: a => a.ano + (/devido/i.test(a.base) ? "*" : "") },
            { h: "Salário bruto", n: 1, f: a => P.brlK(a.trib) },
            { h: "IR", n: 1, f: a => `<span class="down">${P.brlK(a.ir)}</span>` },
            { h: "% IR", n: 1, f: a => `<b>${P.pct(a.ir / a.trib, 1)}</b>` },
            { h: "INSS", n: 1, f: a => P.brlK(a.inss) },
            { h: "Líquido", n: 1, f: a => P.brlK(a.trib - a.ir - (a.inss || 0)) },
            { h: "IR do 13º", n: 1, f: a => a.ir13 !== null && a.d13 ? P.brlK(a.ir13) + ` <span class="muted small">${P.pct(a.ir13 / a.d13, 0)}</span>` : "—" }
          ])}${p.irSal.some(a => /devido/i.test(a.base)) ? '<p class="muted small">* IR devido depois da declaração (com a restituição). Nos outros anos, o retido na fonte.</p>' : ""}` : ""}
          ${p.irRv.length ? `<h3>Bônus + PLR por ciclo</h3>${P.table(p.irRv.slice().reverse(), [
            { h: "Ciclo", f: r => r.ano }, { h: "Bruto", n: 1, f: r => P.brlK(r.bruto) }, { h: "IR", n: 1, f: r => `<span class="down">${P.brlK(r.ir)}</span>` },
            { h: "% IR", n: 1, f: r => `<b>${P.pct(r.ir / r.bruto, 1)}</b>` }, { h: "Líquido", n: 1, f: r => P.brlK(r.liq ?? r.bruto - r.ir) }, { h: "Pago em", f: r => P.esc(r.pago) }
          ])}<p class="muted small">Bônus e PLR têm tabela de IR própria. Quanto maior o valor, mais perto de 27,5%.</p>` : ""}</section>` : ""}
        ${liqAnos.length ? `<section class="card"><h2>O que caiu na conta</h2><p class="sub">Depósitos líquidos (depois de impostos e descontos), lidos dos extratos.</p>
          ${P.table(liqAnos, [
            { h: "Ano", f: a => a.y + (a.n < 12 ? ` <span class="muted small">(${a.n} meses)</span>` : "") },
            { h: "Salário", n: 1, f: a => P.brlK(a.sal) }, { h: "Férias", n: 1, f: a => P.brlK(a.fer) }, { h: "13º", n: 1, f: a => P.brlK(a.d13) },
            { h: "Bônus/PLR", n: 1, f: a => P.brlK(a.rv) }, { h: "Total", n: 1, f: a => `<b>${P.brlK(a.sal + a.fer + a.d13 + a.rv)}</b>` }
          ])}</section>` : ""}
        ${merc.length ? `<section class="card"><h2>Comparação com o mercado</h2><p class="sub">Salário mensal fixo (sem bônus) contra pesquisas salariais. Faixa na barra colorida, mediana no traço, você na bolinha.</p>
          ${merc.map(m => `<div style="margin:12px 0"><div><b>${P.esc(m.cargo)}</b> <span class="muted small">${P.esc(m.fonte)}${m.ano ? " " + m.ano : ""}${m.qual ? " · confiabilidade " + P.esc(m.qual.toLowerCase()) : ""}</span></div>${faixa(m)}
            <div class="small">${[m.min !== null ? "de " + P.brlK(m.min) : "", m.med !== null ? "mediana " + P.brlK(m.med) : "", m.max !== null ? "até " + P.brlK(m.max) : ""].filter(Boolean).join(" · ")} → ${pos(m)}${m.link ? ` · <a href="${P.esc(m.link)}" target="_blank" rel="noopener noreferrer">fonte</a>` : ""}</div>${m.obs ? `<p class="muted small">${P.esc(m.obs)}</p>` : ""}</div>`).join("")}
          <p class="muted small">Pesquisas de mercado são referência, não regra: os cargos raramente batem 100% e não incluem bônus nem PLR.</p></section>` : ""}
        ${p.atual.length ? `<section class="card"><h2>Remuneração atual</h2>${P.table(p.atual, [
            { h: "Item", f: a => P.esc(a.item) }, { h: "Valor", n: 1, f: a => vv(a.valor) }, { h: "Desde", f: a => dv(a.desde) }, { h: "Observação", f: a => P.esc(a.obs) }
          ])}</section>` : ""}
        ${p.benef.length ? `<section class="card"><h2>Benefícios</h2>${P.table(p.benef, [
            { h: "Benefício", f: b => `<b>${P.esc(b.nome)}</b>${b.plano ? `<br><span class="muted small">${P.esc(b.plano)}</span>` : ""}` },
            { h: "Quem", f: b => P.esc(b.dep) }, { h: "Você paga/mês", n: 1, f: b => P.brl(b.cp, 2) }, { h: "Empresa paga/mês", n: 1, f: b => P.brl(b.ce, 2) }, { h: "Desde", f: b => dv(b.desde) }
          ])}<p class="small">Total por mês: você ${P.brl(sum(p.benef.map(b => b.cp)), 2)} · empresa ${P.brl(sum(p.benef.map(b => b.ce)), 2)}</p></section>` : ""}`;
      liga();
      const cs1 = el.querySelector("#cs1");
      if (cs1) { const pts = []; p.sal.forEach((s, i) => { if (i) pts.push({ x: new Date(+s.x - 864e5), y: p.sal[i - 1].v }); pts.push({ x: s.x, y: s.v }); }); pts.push({ x: h0, y: p.sal[p.sal.length - 1].v });
        P.lineChart(cs1, [{ name: "Salário", color: "var(--series-1)", points: pts }], { xFmt: v => String(new Date(v).getFullYear()), tipFmt: v => P.brl(v, 2), label: "Salário mensal ao longo do tempo" }); }
      const cs2 = el.querySelector("#cs2");
      if (cs2) P.barChart(cs2, anos.slice(1).map(a => ({ label: String(a.y) + (a.parcial ? "*" : ""), value: a.real === null ? null : a.real * 100, color: a.real < 0 ? "var(--series-2)" : "var(--series-1)" })), { yFmt: v => P.fmt(v, 0) + "%", tipFmt: v => P.fmt(v, 1) + "% real", label: "Aumento real por ano" });
      const cs3 = el.querySelector("#cs3");
      if (cs3) P.barChart(cs3, p.rv.map(r => ({ label: String(r.ano), value: r.total ?? r.email })), { tipFmt: v => P.brl(v), color: "var(--series-3)", label: "Bônus e PLR por ano" });
      const cs4 = el.querySelector("#cs4");
      if (cs4) P.barChart(cs4, p.irSal.map(a => ({ label: String(a.ano), value: a.ir / a.trib * 100 })), { yFmt: v => P.fmt(v, 0) + "%", tipFmt: v => P.fmt(v, 1) + "% de IR", color: "var(--series-2)", label: "Percentual de IR sobre o salário por ano" });
    }

    function historico(el) {
      // média móvel de 12 meses: gastos x salários
      const roll = (arr, f) => arr.map((x, i) => { if (i < 11) return { x: d(x.y, x.m), y: null }; const w = arr.slice(i - 11, i + 1); return { x: d(x.y, x.m), y: sum(w.map(f)) / 12 }; });
      const ms = M.months.filter(m => m.total !== null);
      const rs = M.renda.filter(r => r.salario !== null);
      const anos = [...new Set(ms.map(m => m.y))].sort();
      el.innerHTML = `
        <section class="card"><h2>Gastos × salários desde ${anos[0]}</h2><p class="sub">Média móvel de 12 meses, para tirar o ruído de mês a mês.</p><div id="h1"></div></section>
        <section class="card"><h2>Ano a ano</h2>${P.table(anos.slice().reverse(), [
          { h: "Ano", f: y => y + astAno(y) },
          { h: "Gasto", n: 1, f: y => P.brlK(yearStats(y).gasto) },
          { h: "Média/mês", n: 1, f: y => P.brlK(yearStats(y).media) },
          { h: "Salários", n: 1, f: y => P.brlK(yearStats(y).sal) },
          { h: "Sal. − gasto", n: 1, f: y => { const s = yearStats(y); return s.sal ? `<span class="${s.sal - s.gasto < 0 ? "down" : "up"}">${P.brlK(s.sal - s.gasto)}</span>` : "—"; } },
          { h: "Patrimônio", n: 1, f: y => { const p = M.pat.find(q => q.ano === y); return p ? P.brlK(p.total) : "—"; } }
        ])}<p class="muted small">Ano corrente parcial (só meses com lançamento).</p></section>${rodape(M.falta)}`;
      P.lineChart(el.querySelector("#h1"), [
        { name: "Salários (12m)", color: "var(--series-1)", points: roll(rs, r => r.salario) },
        { name: "Gastos (12m)", color: "var(--series-2)", points: roll(ms, m => m.total) }
      ], { xFmt: v => { const x = new Date(v); return P.MES[x.getMonth()] + "/" + String(x.getFullYear()).slice(2); }, tipFmt: v => P.brl(v), zero: true, label: "Médias móveis" });
    }
  }

  P.start({ id: "financeiro", title: "Painel Financeiro", load, render });
})();
