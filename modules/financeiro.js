/* Módulo Painel Financeiro — lê a planilha "Painel Financeiro - Gastos, Patrimônio e Viagens". */
(function () {
  const ID = PAINEIS_CONFIG.sheets.financeiro;
  // Categorias que não são gasto de consumo (mesma regra da aba Celular da planilha).
  const EXCL = ["Transferências internas", "Investimentos e reservas"];

  async function load() {
    const [resumo, renda, patAnual, metas, viagens, reservas] = await P.batchGet(ID, [
      "'Resumo Mensal'!A1:Z400", "Renda!A1:K400", "'Patrimônio Anual'!A1:I60",
      "'Metas 2027'!A1:F20", "Viagens!A1:F3000", "Patrimônio!A1:D300"
    ]);
    return { resumo, renda, patAnual, metas, viagens, reservas };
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
    return { months, renda, pat, metas, viag, reservas, resHdr };
  }

  const sum = a => a.reduce((s, v) => s + (v || 0), 0);
  const d = (y, m) => new Date(y, m, 1);

  function render(raw, root) {
    const M = model(raw);
    const years = [...new Set(M.months.filter(m => m.total).map(m => m.y))].sort((a, b) => b - a);
    let year = +(sessionStorage.getItem("fin_year") || years[0]);
    if (!years.includes(year)) year = years[0];

    P.tabs(root, [
      { id: "geral", label: "Visão geral", render: el => geral(el) },
      { id: "cat", label: "Categorias e metas", render: el => categorias(el) },
      { id: "pat", label: "Patrimônio", render: el => patrimonio(el) },
      { id: "viag", label: "Viagens", render: el => viagens(el) },
      { id: "hist", label: "Histórico", render: el => historico(el) }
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
            <div class="tile"><div class="k">Gasto no ano</div><div class="v">${P.brlK(s.gasto)}</div></div>
            <div class="tile"><div class="k">Média mensal</div><div class="v">${P.brlK(s.media)}</div>
              <div class="d ${varMedia > 0 ? "down" : "up"}">${varMedia === null ? "" : P.arrow(varMedia) + " " + P.pct(Math.abs(varMedia)) + " vs " + (year - 1)}</div></div>
            <div class="tile"><div class="k">Salários no período</div><div class="v">${P.brlK(s.sal)}</div><div class="d">Renda total ${P.brlK(s.rendaTot)}</div></div>
            <div class="tile"><div class="k">Salários − gastos</div><div class="v ${poup < 0 ? "down" : "up"}">${P.brlK(poup)}</div><div class="d">Taxa ${s.sal ? P.pct(poup / s.sal, 0) : "—"}</div></div>
            <div class="tile"><div class="k">Viagens no ano</div><div class="v">${P.brlK(viagAno)}</div><div class="d">aba Viagens</div></div>
            <div class="tile"><div class="k">Patrimônio fim ${patLast ? patLast.ano : ""}</div><div class="v">${P.brlK(patLast && patLast.total)}</div>
              <div class="d">${patPrev ? P.pct(patLast.total / patPrev.total - 1, 0, true) + " no ano" : ""}</div></div>
          </div></section>
        <section class="card"><h2>Gastos por mês</h2><p class="sub">Linha tracejada: média mensal de ${year - 1}${p.media ? " (" + P.brlK(p.media) + ")" : ""}.</p><div id="c1"></div></section>
        <section class="card"><h2>Salários × gastos no ano</h2><p class="sub">Por mês.</p><div id="c2"></div></section>`;
      yearSel(el, () => geral(el));
      const bars = P.MES.map((lab, m) => { const x = s.ms.find(q => q.m === m); return { label: lab, value: x ? x.total : null, tip: lab + "/" + year }; });
      P.barChart(el.querySelector("#c1"), bars, { tipFmt: v => P.brl(v), label: "Gastos por mês", ref: p.media || undefined });
      const r = M.renda.filter(x => x.y === year);
      P.lineChart(el.querySelector("#c2"), [
        { name: "Salários", color: "var(--series-1)", points: r.map(x => ({ x: d(x.y, x.m), y: x.salario })) },
        { name: "Gastos", color: "var(--series-2)", points: s.ms.map(x => ({ x: d(x.y, x.m), y: x.total })) }
      ], { xFmt: v => P.MES[new Date(v).getMonth()], tipFmt: v => P.brl(v), zero: true, label: "Salários e gastos" });
    }

    function categorias(el) {
      const s = yearStats(year);
      const cats = {};
      s.ms.forEach(m => Object.entries(m.cats).forEach(([k, v]) => { if (!EXCL.includes(k)) cats[k] = (cats[k] || 0) + v; }));
      const rows = Object.entries(cats).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
      const metaMap = Object.fromEntries(M.metas.map(m => [m.cat, m]));
      el.innerHTML = `
        <section class="card"><h2>Onde foi o dinheiro em ${year}</h2><p class="sub">Total do ano por categoria.</p><div id="hb"></div></section>
        <section class="card"><h2>Média mensal × meta 2027</h2><p class="sub">Metas da aba "Metas 2027" (corte definido por você na coluna C).</p>
          ${P.table(rows.filter(([k]) => metaMap[k]), [
            { h: "Categoria", f: ([k]) => P.esc(k) },
            { h: "Média/mês", n: 1, f: ([, v]) => P.brl(v / s.n) },
            { h: "Meta/mês", n: 1, f: ([k]) => P.brl(metaMap[k].meta) },
            { h: "Status", f: ([k, v]) => { const ok = v / s.n <= metaMap[k].meta; return `<span class="pill ${ok ? "good" : "bad"}">${ok ? "● dentro" : "▲ acima"}</span>`; } }
          ])}
        </section>`;
      yearSel(el, () => categorias(el));
      P.hbars(el.querySelector("#hb"), rows.map(([k, v]) => ({ label: k, value: v, note: P.pct(v / s.gasto, 0) })));
    }

    function patrimonio(el) {
      const last = M.pat[M.pat.length - 1];
      const rl = M.reservas.filter(r => r.t);
      el.innerHTML = `
        <section class="card"><h2>Patrimônio financeiro (fim de ano)</h2><p class="sub">Aba "Patrimônio Anual", a partir de informes e IRPF.</p><div id="pb"></div>
          <details class="tbl"><summary>Ver tabela</summary>${P.table(M.pat.slice().reverse(), [
            { h: "Ano", f: r => r.ano }, { h: "Total", n: 1, f: r => P.brl(r.total) },
            { h: "Var.", n: 1, f: (r) => { const i = M.pat.indexOf(r); return i > 0 ? P.pct(r.total / M.pat[i - 1].total - 1, 0, true) : "—"; } },
            { h: "Obs.", f: r => `<span class="muted small">${P.esc(r.obs)}</span>` }])}</details></section>
        <section class="card"><h2>Composição no fim de ${last ? last.ano : ""}</h2><div id="comp"></div></section>
        ${rl.length ? `<section class="card"><h2>Reservas dos filhos</h2><p class="sub">${P.esc(M.resHdr[1] || "")} e ${P.esc(M.resHdr[2] || "")}, mês a mês.</p><div id="res"></div></section>` : ""}`;
      P.barChart(el.querySelector("#pb"), M.pat.map(r => ({ label: String(r.ano), value: r.total })), { tipFmt: v => P.brl(v), color: "var(--series-3)", label: "Patrimônio por ano" });
      if (last) P.hbars(el.querySelector("#comp"), last.parts.filter(p => p.v).sort((a, b) => b.v - a.v).map(p => ({ label: p.h, value: p.v, note: P.pct(p.v / last.total, 0) })), { color: "var(--series-3)" });
      if (rl.length) P.lineChart(el.querySelector("#res"), [
        { name: M.resHdr[1] || "A", color: "var(--series-1)", points: rl.map(r => ({ x: d(r.y, r.m), y: r.a })) },
        { name: M.resHdr[2] || "B", color: "var(--series-2)", points: rl.map(r => ({ x: d(r.y, r.m), y: r.b })) }
      ], { xFmt: v => { const x = new Date(v); return P.MES[x.getMonth()] + "/" + String(x.getFullYear()).slice(2); }, tipFmt: v => P.brl(v), zero: true });
    }

    function viagens(el) {
      const anos = [...new Set(M.viag.map(v => v.ano))].sort();
      const vy = M.viag.filter(v => v.ano === year);
      const porViagem = {}; vy.forEach(v => porViagem[v.viagem] = (porViagem[v.viagem] || 0) + v.valor);
      const porTipo = {}; vy.forEach(v => porTipo[v.tipo] = (porTipo[v.tipo] || 0) + v.valor);
      const tot = sum(vy.map(v => v.valor));
      el.innerHTML = `
        <section class="card"><h2>Custo das viagens por ano</h2><p class="sub">Aba "Viagens" da planilha.</p><div id="va"></div></section>
        <section class="card"><h2>Viagens de ${year}</h2><p class="sub">${Object.keys(porViagem).length} viagens · ${P.brl(tot)}</p>
          ${P.table(Object.entries(porViagem).sort((a, b) => b[1] - a[1]), [{ h: "Viagem", f: ([k]) => P.esc(k) }, { h: "Custo", n: 1, f: ([, v]) => P.brl(v) }], { empty: "Sem viagens lançadas no ano." })}</section>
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
          { h: "Ano", f: y => y },
          { h: "Gasto", n: 1, f: y => P.brlK(yearStats(y).gasto) },
          { h: "Média/mês", n: 1, f: y => P.brlK(yearStats(y).media) },
          { h: "Salários", n: 1, f: y => P.brlK(yearStats(y).sal) },
          { h: "Sal. − gasto", n: 1, f: y => { const s = yearStats(y); return s.sal ? `<span class="${s.sal - s.gasto < 0 ? "down" : "up"}">${P.brlK(s.sal - s.gasto)}</span>` : "—"; } },
          { h: "Patrimônio", n: 1, f: y => { const p = M.pat.find(q => q.ano === y); return p ? P.brlK(p.total) : "—"; } }
        ])}<p class="muted small">Ano corrente parcial (só meses com lançamento).</p></section>`;
      P.lineChart(el.querySelector("#h1"), [
        { name: "Salários (12m)", color: "var(--series-1)", points: roll(rs, r => r.salario) },
        { name: "Gastos (12m)", color: "var(--series-2)", points: roll(ms, m => m.total) }
      ], { xFmt: v => { const x = new Date(v); return P.MES[x.getMonth()] + "/" + String(x.getFullYear()).slice(2); }, tipFmt: v => P.brl(v), zero: true, label: "Médias móveis" });
    }
  }

  P.start({ id: "financeiro", title: "Painel Financeiro", load, render });
})();
