/* Módulo Painel Financeiro — lê a planilha "Painel Financeiro - Gastos, Patrimônio e Viagens". */
(function () {
  const ID = PAINEIS_CONFIG.sheets.financeiro;
  // Categorias que não são gasto de consumo (mesma regra da aba Celular da planilha).
  const EXCL = ["Transferências internas", "Investimentos e reservas"];

  async function load() {
    const [[resumo, renda, patAnual, metas, viagPainel, reservas, bench, posm, venc, cart], direto, falta] = await Promise.all([P.batchGet(ID, [
      "'Resumo Mensal'!A1:Z400", "Renda!A1:K400", "'Patrimônio Anual'!A1:I60",
      "'Metas 2027'!A1:F20", "Viagens!A1:F3000", "Patrimônio!A1:D300", "Benchmarks!A1:J40", "'Posição Mensal'!A1:T300", "Vencimentos!A1:J200", "'Cartões App'!A1:P8000"
    ]), P.tripRows(), P.batchGet(ID, ["'Dados Faltando'!A1:C60"]).then(v => v[0]).catch(e => { if (e.status === 429) throw e; return null; })]);
    // Viagens direto do Planejamento, igual ao app de Viagens; a aba importada só entra se a leitura direta falhar
    return { resumo, renda, patAnual, metas, viagens: direto || viagPainel, viagDireto: !!direto, reservas, bench, posm, venc, cart, falta };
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
    const metas = raw.metas.slice(1).filter(r => r[0] && P.num(r[3]) !== null).map(r => ({ cat: r[0], base: P.num(r[1]), corte: P.num(r[2]), meta: P.num(r[3]) }));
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
    return { falta, faltaPat, faltaErro: raw.falta === null || raw.falta === undefined, months, renda, pat, metas, viag, reservas, resHdr, bench, posm, venc, cartCat, cartRank, cartParc };
  }

  const sum = a => a.reduce((s, v) => s + (v || 0), 0);
  const d = (y, m) => new Date(y, m, 1);

  function render(raw, root) {
    const M = model(raw);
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
    P.avisos("financeiro", av);
    P.indice("financeiro", [...M.cartRank.slice().sort((a, b) => b.ano - a.ano || b.v - a.v).slice(0, 500).map(r => ({ t: r.est, s: `${r.ano} · ${r.n} compras · ${P.brl(r.v)}`, tab: "cart" })), ...M.cartParc.map(p => ({ t: p.est, s: `parcela ${p.parc} · ${p.cartao} · ${P.brl(p.v, 2)}`, tab: "cart" })), ...M.metas.map(m => ({ t: m.cat, s: "meta mensal " + P.brl(m.meta), tab: "mes" })), ...M.venc.map(v => ({ t: v.ativo, s: [v.inst, v.venc && "vence " + P.dmy(v.venc)].filter(Boolean).join(" · "), tab: "pat" })), ...[...new Set(M.viag.map(v => v.viagem))].map(v => ({ t: v, s: "viagem", tab: "viag" }))]);
    P.tabs(root, [
      { id: "geral", label: "Visão geral", curto: "Geral", ic: "🏠", render: el => geral(el) },
      { id: "mes", label: "Meta do mês", curto: "Meta", ic: "🎯", render: el => metaMes(el) },
      { id: "pat", label: "Patrimônio", ic: "🏦", render: el => patrimonio(el) },
      { id: "cart", label: "Cartões", ic: "💳", render: el => cartoes(el) },
      { id: "cat", label: "Categorias e metas", ic: "🧾", render: el => categorias(el) },
      { id: "viag", label: "Viagens", ic: "🧳", render: el => viagens(el) },
      { id: "hist", label: "Histórico", ic: "📈", render: el => historico(el) }
    ], "fin");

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
