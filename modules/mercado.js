/* Módulo Radar de Mercado — lê a planilha "Radar de Mercado - Pablo Spyer". */
(function () {
  const ID = PAINEIS_CONFIG.sheets.mercado;

  async function load() {
    const R = ["Indicadores!A1:K300", "Historico!A1:F20000", "Hist_GF!A1:CB3000", "Videos!A1:G1000", "Mencoes!A1:D5000",
      "Hist_Longo!A1:Z1200", "Hist_BCB!A3:B4000", "Hist_BCB!D3:E5000", "Hist_BCB!G3:H600", "Hist_BCB!J3:K600", "Hist_BCB!M3:O12000", "Hist_BCB!Y3:AB60", "Hist_BCB!W2", "Hist_Curvas!A1:H3000"];
    // Arquivo congelado (valores fixos, nunca recalculados): garante o histórico mesmo se a fonte falhar
    const A = ["Arq_GF!A1:CB6000", "Arq_Longo!A1:Z3000", "Arq_BCB!A3:B8000", "Arq_BCB!D3:E8000", "Arq_BCB!G3:H1000", "Arq_BCB!J3:K1000", "Arq_BCB!M3:O15000"];
    let arq = [];
    const all = await P.batchGet(ID, R.concat(A)).catch(() => null);
    let v;
    if (all) { v = all.slice(0, R.length); arq = all.slice(R.length); } else v = await P.batchGet(ID, R);
    const [ind, hist, gf, videos, mencoes, longo, cdi, selic, ipcaM, ipca12, focus, anb, anbData, hcurvas] = v;
    const [agf, alongo, acdi, aselic, aipcaM, aipca12, afocus] = arq;
    const ok = r => (r || []).filter(x => x && x[0] !== undefined && !/^#/.test(String(x[0])));
    // junta arquivo + ao vivo por data (ao vivo prevalece)
    const juntaBCB = (a, b) => { const m = new Map(); ok(a).concat(ok(b)).forEach(r => { const d = P.date(r[0]); if (d) m.set(d.toDateString() + "|" + (r.length > 2 ? r[1] : ""), r); });
      return [...m.values()].sort((x, y) => P.date(x[0]) - P.date(y[0])); };
    return { ind, hist, gf, videos, mencoes, longo, agf: agf || [], alongo: alongo || [],
      bcb: { cdi: juntaBCB(acdi, cdi), selic: juntaBCB(aselic, selic), ipcaM: juntaBCB(aipcaM, ipcaM), ipca12: juntaBCB(aipca12, ipca12), focus: juntaBCB(afocus, focus) },
      anb, anbData: ((anbData || [])[0] || [])[0] || "", hcurvas };
  }

  const pctCell = v => {
    if (v === null || v === undefined || v === "") return null;
    if (typeof v === "number") return v;               // célula em formato % (fração)
    const n = P.num(v); if (n === null) return null;
    return String(v).includes("%") ? n / 100 : n;
  };

  function model(raw) {
    const series = {}; // code -> [{x:Date, y}]
    const add = (c, x, y) => { if (!c || !x || y === null) return; (series[c] = series[c] || []).push({ x, y }); };
    const blocoPares = rows => { const h = (rows || [])[0] || []; for (let i = 0; i < h.length; i += 2) { const code = h[i]; if (!code) continue;
      rows.slice(2).forEach(r => add(code, P.date(r[i]), P.num(r[i + 1]))); } };
    blocoPares(raw.agf); blocoPares(raw.gf);
    // Histórico longo semanal (desde 2010): só antes do início da série diária
    const daily = {}; Object.keys(series).forEach(k => daily[k] = series[k].length ? Math.min(...series[k].map(p => +p.x)) : Infinity);
    [raw.alongo, raw.longo].forEach(L => { const l0 = (L || [])[0] || [];
      for (let i = 0; i < l0.length; i += 2) {
        const code = l0[i]; if (!code) continue;
        const lim = daily[code] === undefined ? Infinity : daily[code];
        (L || []).slice(2).forEach(r => { const x = P.date(r[i]); if (x && +x < lim) add(code, x, P.num(r[i + 1])); });
      } });
    // Banco Central
    const B = raw.bcb || {};
    const addB = (code, rows) => (rows || []).forEach(r => add(code, P.date(r[0]), P.num(r[1])));
    addB("CDI", B.cdi); addB("SELIC", B.selic); addB("IPCA_MES", B.ipcaM); addB("IPCA12M", B.ipca12);
    // Focus: valores vêm como "10,5" (texto) ou 10125 (vírgula lida como milhar)
    const fnum = v => { if (typeof v === "number") return v > 100 ? v / Math.pow(10, String(Math.round(v)).length - 2) : v; const n = parseFloat(String(v || "").replace(",", ".")); return isFinite(n) ? n : null; };
    (B.focus || []).forEach(r => {
      const x = P.date(r[0]), ref = P.num(r[1]), y = fnum(r[2]); if (!x || !ref || y === null) return;
      if (ref === x.getFullYear()) add("FOCUS_SELIC", x, y);
      if (ref === x.getFullYear() + 1) add("FOCUS_SELIC_PROX", x, y);
    });
    // Histórico das curvas ANBIMA (gravado todo dia útil)
    const hc = raw.hcurvas || [], hh = hc[0] || [];
    const NOMES = { PRE: "PRE", IPCA_REAL: "REAL", IMPLICITA: "IMPL" };
    hc.slice(1).forEach(r => { const x = P.date(r[0]), k = NOMES[r[1]]; if (!x || !k) return;
      hh.forEach((h, j) => { if (j < 2) return; const v = typeof r[j] === "number" ? r[j] : parseFloat(String(r[j] || "").replace(",", ".")); if (isFinite(v)) add(k + "_" + h, x, v); }); });
    // CDI acumulado (índice 100 no início da série)
    if (B.cdi && B.cdi.length) {
      let v = 100; (B.cdi || []).forEach(r => { const x = P.date(r[0]), a = P.num(r[1]); if (!x || a === null) return; v *= Math.pow(1 + a / 100, 1 / 252); add("CDI_IDX", x, v); });
    }
    const notes = [];
    raw.hist.slice(1).forEach(r => { const x = P.date(r[0]), y = P.num(r[2]); add(r[1], x, y); if (x) notes.push({ x, code: r[1], y, fonte: r[3], obs: r[5] }); });
    Object.values(series).forEach(s => {
      s.sort((a, b) => a.x - b.x);
      // remove datas duplicadas (fica a última)
      for (let i = s.length - 2; i >= 0; i--) if (s[i].x.toDateString() === s[i + 1].x.toDateString()) s.splice(i, 1);
    });
    const ind = raw.ind.slice(1).filter(r => r[0]).map(r => {
      const code = r[0], s = series[code] || [];
      let last = P.num(r[5]), prev = P.num(r[7]), chg = pctCell(r[6]), when = null, src = r[8] || "";
      if (last === null && s.length) { last = s[s.length - 1].y; when = s[s.length - 1].x; prev = s.length > 1 ? s[s.length - 2].y : null; chg = prev ? last / prev - 1 : null; }
      else if (last !== null && chg === null && prev) chg = last / prev - 1;
      return { code, nome: r[1], grupo: r[2] || "Outros", un: r[3] || "", last, prev, chg, when, live: P.num(r[5]) !== null, src, obs: r[10] || "" };
    });
    const extra = [["CDI", "CDI (taxa anual)", "Juros locais", "% a.a.", "Banco Central, SGS 4389"], ["CDI_IDX", "CDI acumulado (índice)", "Juros locais", "pontos", "Calculado do CDI diário (BCB)"],
      ["IPCA_MES", "IPCA no mês", "Inflação local", "%", "Banco Central, SGS 433"], ["FOCUS_SELIC_PROX", "Focus: Selic no fim do próximo ano", "Juros locais", "% a.a.", "Banco Central, Focus"],
      ...["1a", "2a", "5a", "10a"].flatMap(v => [["PRE_" + v, "Pré " + v + " (ANBIMA)", "Curvas ANBIMA", "% a.a.", "ANBIMA ETTJ, gravada todo dia útil"],
        ["REAL_" + v, "Cupom IPCA " + v + " (ANBIMA)", "Curvas ANBIMA", "% a.a.", "ANBIMA ETTJ, gravada todo dia útil"], ["IMPL_" + v, "Inflação implícita " + v + " (ANBIMA)", "Curvas ANBIMA", "% a.a.", "ANBIMA ETTJ, gravada todo dia útil"]])];
    extra.forEach(([code, nome, grupo, un, src]) => { if (!ind.find(i => i.code === code) && (series[code] || []).length) { const s = series[code]; ind.push({ code, nome, grupo, un, last: s[s.length - 1].y, prev: s.length > 1 ? s[s.length - 2].y : null, chg: null, when: s[s.length - 1].x, live: false, src, obs: "", hidden: code === "CDI_IDX" || grupo === "Curvas ANBIMA" }); } });
    // Alerta de volatilidade: movimento do dia vs desvio-padrão histórico (últimas 504 variações diárias = 2 anos)
    // Taxas (% / % a.a.): variação em pontos; preços: retorno logarítmico.
    ind.forEach(i => {
      const s = (series[i.code] || []).slice(-510); if (s.length < 60 || i.last === null || i.prev === null || !i.prev) return;
      const gaps = []; for (let k = 1; k < s.length; k++) gaps.push((s[k].x - s[k - 1].x) / 864e5);
      gaps.sort((a, b) => a - b); if (gaps[gaps.length >> 1] > 4) return;          // só séries diárias
      const taxa = /%/.test(i.un), mv = (a, b) => taxa ? a - b : Math.log(a / b);
      const d = []; for (let k = 1; k < s.length; k++) if (s[k - 1].y && s[k].y && (s[k].x - s[k - 1].x) / 864e5 <= 5) d.push(mv(s[k].y, s[k - 1].y));
      if (d.length < 50 || i.hidden || d.filter(x => Math.abs(x) > 1e-12).length < d.length * 0.5) return; // ignora séries em degrau (CDI, Selic) e derivadas
      const m = d.reduce((a, b) => a + b, 0) / d.length, sd = Math.sqrt(d.reduce((a, b) => a + (b - m) ** 2, 0) / (d.length - 1));
      if (!sd || (taxa && sd < 0.005)) return;                                    // desvio desprezível (< 0,5 bp)
      if (i.last <= 0 && !taxa) return;
      i.taxa = taxa; i.mov = mv(i.last, i.prev); i.sd = sd; i.z = i.mov / sd;
    });
    const videos = raw.videos.slice(1).filter(r => r[0]).map(r => ({ d: P.date(r[0]), prog: r[1], titulo: r[2], link: r[3], temas: r[4], resumo: r[5], base: r[6] })).sort((a, b) => (b.d || 0) - (a.d || 0));
    const mencoes = raw.mencoes.slice(1).filter(r => r[0]).map(r => ({ d: P.date(r[0]), code: r[1], nome: r[2], txt: r[3] })).sort((a, b) => (b.d || 0) - (a.d || 0));
    // ETTJ ANBIMA do dia: vértices de 126 em 126 dias úteis; taxas com 4 casas ("13,5550" chega como 135550)
    const anum = v => { if (typeof v === "number") return v / 10000; const n = parseFloat(String(v || "").replace(/\./g, "").replace(",", ".")); return isFinite(n) ? n : null; };
    const curva = [];
    (raw.anb || []).slice(1).forEach((r, i) => { if (!r || r[0] === "" || r[0] === undefined) return; curva.push({ du: 126 * (i + 1), real: anum(r[1]), pre: anum(r[2]), impl: anum(r[3]) }); });
    return { series, ind, videos, mencoes, notes, curva, curvaData: raw.anbData };
  }

  // Símbolos do TradingView por código do Radar (o resto tenta o próprio código)
  const TV = { USDBRL: "FX_IDC:USDBRL", EURBRL: "FX_IDC:EURBRL", IBOV: "BMFBOVESPA:IBOV", SPX: "SP:SPX", NASDAQ: "NASDAQ:IXIC", DJI: "DJ:DJI",
    VIX: "TVC:VIX", EWZ: "AMEX:EWZ", US10Y: "TVC:US10Y", US3M: "TVC:US03MY", OURO: "TVC:GOLD", PRATA: "TVC:SILVER", BTC: "BITSTAMP:BTCUSD",
    DAX: "XETR:DAX", NIKKEI: "TVC:NI225", SHCOMP: "SSE:000001", BRENT: "TVC:UKOIL", WTI: "TVC:USOIL", DXY: "TVC:DXY",
    DI1F27: "BMFBOVESPA:DI1F2027", DI1F29: "BMFBOVESPA:DI1F2029", PTAX: "FX_IDC:USDBRL", FTSE: "TVC:UKX", HSI: "TVC:HSI", ETH: "BITSTAMP:ETHUSD" };
  const NAO_TV = /^(CDI|CDI_IDX|SELIC|IPCA|IPCA_MES|IPCA12M|FOCUS|PRE_|REAL_|IMPL_|FEDFUNDS|CPI_EUA)/;
  const tvUrl = code => NAO_TV.test(code) ? null : "https://br.tradingview.com/chart/?symbol=" + encodeURIComponent(TV[code] || code);

  function valFmt(v, un) {
    if (v === null) return "—";
    const a = Math.abs(v);
    const dec = un.includes("%") ? 2 : un === "R$" ? 4 : a >= 1000 ? 0 : 2;
    return P.fmt(v, dec);
  }

  function render(raw, root) {
    const M = model(raw);
    let sel = sessionStorage.getItem("mer_sel") || (M.ind.find(i => (M.series[i.code] || []).length > 5) || M.ind[0] || {}).code;
    let range = sessionStorage.getItem("mer_range") || "6M";

    const vl = M.ind.filter(i => i.z !== undefined && Math.abs(i.z) >= 1).sort((a, b) => Math.abs(b.z) - Math.abs(a.z));
    P.avisos("mercado", [...(vl.length ? [{ ic: "📊", tab: "hoje", nivel: "warn", t: `${vl.length} ${vl.length === 1 ? "indicador se mexeu" : "indicadores se mexeram"} mais que o normal`, s: vl.slice(0, 3).map(i => i.nome).join(", ") }] : []), ...(M.videos[0] ? [{ ic: "🎬", tab: "pablo", t: "Último vídeo resumido: " + P.dmy(M.videos[0].d), s: M.videos[0].titulo || "" }] : [])]);
    P.indice("mercado", [...M.ind.map(i => ({ t: i.nome, s: i.grupo || "indicador", tab: "hoje" })), ...M.videos.slice(0, 200).map(v => ({ t: v.titulo || v.prog || "Vídeo", s: P.dmy(v.d) + " · " + (v.temas || v.resumo || ""), tab: "pablo" }))]);
    P.tabs(root, [
      { id: "hoje", label: "Indicadores", ic: "📊", render: el => hoje(el) },
      { id: "pablo", label: "Resumo do Pablo", curto: "Pablo", ic: "🎬", render: el => pablo(el) },
      { id: "hist", label: "Histórico", ic: "📈", render: el => historico(el) },
      { id: "cmp", label: "Comparar", ic: "⚖️", render: el => comparar(el) }
    ], "mer");

    function hoje(el) {
      const grupos = [...new Set(M.ind.filter(i => !i.hidden).map(i => i.grupo))];
      const lastV = M.videos[0];
      const cv = M.curva, at = (du, k) => (cv.find(c => c.du === du) || {})[k];
      const al = M.ind.filter(i => i.z !== undefined && Math.abs(i.z) >= 1).sort((a, b) => Math.abs(b.z) - Math.abs(a.z));
      const movFmt = (i, v) => i.taxa ? (v >= 0 ? "+" : "−") + P.fmt(Math.abs(v) * 100, 0) + " bps" : (v >= 0 ? "+" : "−") + P.fmt(Math.abs(v) * 100, 2) + "%";
      el.innerHTML = `<section class="card"><h2>Alertas de volatilidade (±1σ)</h2><p class="sub">Movimento do último dia maior que 1 desvio-padrão das últimas 504 variações diárias (2 anos) do próprio histórico. Taxas em bps; preços em retorno.</p>
        ${al.length ? P.table(al, [
          { h: "Indicador", f: i => P.esc(i.nome) },
          { h: "Mov.", n: 1, f: i => `<span class="${i.mov > 0 ? "up" : "down"}">${movFmt(i, i.mov)}</span>` },
          { h: "1σ", n: 1, f: i => movFmt(i, i.sd).replace("+", "") },
          { h: "z", n: 1, f: i => `<b>${(i.z > 0 ? "+" : "−") + P.fmt(Math.abs(i.z), 1)}σ</b>` }
        ], { rowAttr: i => `class="click" data-code="${P.esc(i.code)}"` }) : `<p class="muted" style="margin:0">Nenhum indicador passou de 1σ no último dia.</p>`}</section>` + (lastV ? `<section class="card"><h2>${P.esc(lastV.prog || "Vídeo")} · ${P.dmy(lastV.d)}</h2>
          <p class="sub">${P.esc(lastV.titulo || "")}</p><p style="margin:0;font-size:14px;line-height:1.5">${P.esc(lastV.resumo || "")}</p></section>` : "") +
        (cv.length > 3 ? `<section class="card"><h2>Curvas de juros (ANBIMA)</h2><p class="sub">${M.curvaData ? "Fechamento de " + P.esc(M.curvaData) + ". " : ""}Pré = taxa nominal (CDI esperado); cupom de IPCA = juro real; implícita = inflação esperada pelo mercado.</p>
          ${P.table([["Pré", "pre"], ["Cupom IPCA (real)", "real"], ["Inflação implícita", "impl"]], [
            { h: "Curva", f: r => P.esc(r[0]) },
            ...[[252, "1a"], [504, "2a"], [1260, "5a"], [2520, "10a"]].map(([du, h]) => ({ h, n: 1, f: r => { const v = at(du, r[1]); return v === null || v === undefined ? "—" : P.fmt(v, 2) + "%"; } }))])}
          <div id="curva" style="margin-top:8px"></div></section>` : "") +
        grupos.map(g => `<section class="card"><h2>${P.esc(g)}</h2>${P.table(M.ind.filter(i => i.grupo === g && !i.hidden), [
          { h: "Indicador", f: i => `${P.esc(i.nome)}${i.live ? "" : ` <span class="muted small">${i.when ? P.dm(i.when) : "sem dado"}</span>`}` },
          { h: "Último", n: 1, f: i => `${valFmt(i.last, i.un)} <span class="muted small">${P.esc(i.un === "pontos" ? "" : i.un)}</span>` },
          { h: "Var.", n: 1, f: i => i.chg === null ? "—" : `<span class="${i.chg > 0 ? "up" : i.chg < 0 ? "down" : ""}">${P.arrow(i.chg)} ${P.pct(Math.abs(i.chg), 2)}</span>` }
        ], { rowAttr: i => `class="click" data-code="${P.esc(i.code)}"` })}</section>`).join("") +
        `<p class="muted small">Toque num indicador para ver o histórico. Var.: dia, ou último registro vs anterior quando vem da rotina.</p>`;
      if (cv.length > 3) P.lineChart(el.querySelector("#curva"), [
          { name: "Pré", color: "var(--series-1)", points: cv.filter(c => c.pre !== null).map(c => ({ x: c.du / 252, y: c.pre })) },
          { name: "Cupom IPCA (real)", color: "var(--series-2)", points: cv.filter(c => c.real !== null).map(c => ({ x: c.du / 252, y: c.real })) },
          { name: "Inflação implícita", color: "var(--series-3)", points: cv.filter(c => c.impl !== null).map(c => ({ x: c.du / 252, y: c.impl })) }
        ], { xFmt: v => P.fmt(v, 0) + "a", tipFmt: v => P.fmt(v, 2) + "% a.a.", yFmt: v => P.fmt(v, 0) + "%", zero: true, label: "Curvas ANBIMA" });
      el.querySelectorAll("tr.click").forEach(tr => tr.onclick = () => {
        sel = tr.dataset.code; sessionStorage.setItem("mer_sel", sel);
        root.querySelector('nav.tabs button[data-t="hist"]').click();
      });
    }

    function pablo(el) {
      el.innerHTML = `<section class="card"><h2>Vídeos resumidos</h2><p class="sub">Minuto Touro de Ouro e Sextouro, um por dia útil.</p>
        <div class="list">${M.videos.slice(0, 30).map(v => `<div class="item"><div class="t">${P.esc(v.prog || "")} · ${P.dmy(v.d)}</div>
          <div class="m">${P.esc(v.titulo || "")}${P.safeUrl(v.link) ? ` · <a href="${P.esc(P.safeUrl(v.link))}" target="_blank" rel="noopener">abrir vídeo</a>` : ""}</div>
          ${v.temas ? `<div class="m">Temas: ${P.esc(v.temas)}</div>` : ""}<p>${P.esc(v.resumo || "")}</p></div>`).join("") || '<p class="empty">Nenhum vídeo registrado.</p>'}</div></section>
        <section class="card"><h2>O que ele comentou por indicador</h2>${P.table(M.mencoes.slice(0, 60), [
          { h: "Data", f: m => P.dm(m.d) }, { h: "Indicador", f: m => P.esc(m.nome || m.code) }, { h: "Comentário", f: m => P.esc(m.txt) }
        ], { empty: "Ainda sem menções registradas pela rotina." })}</section>`;
    }

    function comparar(el) {
      const opts = M.ind.filter(i => (M.series[i.code] || []).length > 20 && !["CDI", "SELIC", "IPCA12M", "IPCA_MES", "FOCUS_SELIC", "FOCUS_SELIC_PROX", "US10Y", "US3M", "VIX"].includes(i.code));
      let sel = (sessionStorage.getItem("cmp_sel") || "IBOV,SPX,NASDAQ,USDBRL,CDI_IDX").split(",").filter(c => opts.find(o => o.code === c));
      let rg = sessionStorage.getItem("cmp_rg") || "5A";
      const R = { "1A": 366, "3A": 1096, "5A": 1827, "10A": 3653 };
      const cores = ["var(--series-1)", "var(--series-2)", "var(--series-3)", "#d28e05", "#e24d8b", "#9887ef"];
      const draw = () => {
        const cut = Date.now() - R[rg] * 86400000;
        const ser = sel.slice(0, 6).map((c, i) => {
          const pts = (M.series[c] || []).filter(p => +p.x >= cut);
          const b = pts.length ? pts[0].y : null;
          return { code: c, name: (opts.find(o => o.code === c) || {}).nome || c, color: cores[i], points: b ? pts.map(p => ({ x: p.x, y: p.y / b * 100 })) : [] };
        }).filter(s => s.points.length > 1);
        el.innerHTML = `<section class="card"><h2>Comparar em base 100</h2><p class="sub">Todos começam em 100 no início do período; o fim mostra quanto cada um rendeu. Até 6 séries. Índices sem dividendos; S&P e Nasdaq em dólar.</p>
          <div class="filters">${Object.keys(R).map(r => `<button class="icon" data-r="${r}" ${r === rg ? 'style="border-color:var(--accent)"' : ""}>${r}</button>`).join(" ")}</div>
          <div class="filters">${opts.map(o => `<label style="font-size:13px;color:var(--text-primary)"><input type="checkbox" data-c="${P.esc(o.code)}" ${sel.includes(o.code) ? "checked" : ""} style="min-height:auto"> ${P.esc(o.nome)}</label>`).join("")}</div>
          <div id="cc"></div>
          ${P.table(ser.map(s => ({ n: s.name, c: s.color, v: s.points[s.points.length - 1].y / 100 - 1, d0: s.points[0].x })).sort((a, b) => b.v - a.v), [
            { h: "Série", f: r => `<span style="color:${r.c}">●</span> ${P.esc(r.n)}` },
            { h: "No período", n: 1, f: r => `<span class="${r.v >= 0 ? "up" : "down"}">${P.arrow(r.v)} ${P.pct(Math.abs(r.v), 1)}</span>` },
            { h: "Desde", n: 1, f: r => P.dmy(r.d0) }])}
          <p class="muted small">Ibovespa no Google Finance só tem histórico desde 2020; CDI acumulado desde 2017 (Banco Central).</p></section>`;
        P.lineChart(el.querySelector("#cc"), ser, { tipFmt: v => P.fmt(v, 1), xFmt: v => { const x = new Date(v); return P.MES[x.getMonth()] + "/" + String(x.getFullYear()).slice(2); }, label: "Comparação" });
        el.querySelectorAll("[data-r]").forEach(b => b.onclick = () => { rg = b.dataset.r; sessionStorage.setItem("cmp_rg", rg); draw(); });
        el.querySelectorAll("[data-c]").forEach(cb => cb.onchange = () => {
          sel = [...el.querySelectorAll("[data-c]:checked")].map(x => x.dataset.c).slice(0, 6); sessionStorage.setItem("cmp_sel", sel.join(",")); draw();
        });
      };
      draw();
    }

    function historico(el) {
      const opts = M.ind.filter(i => (M.series[i.code] || []).length);
      const i = M.ind.find(x => x.code === sel) || opts[0];
      const s = (i && M.series[i.code]) || [];
      const ranges = { "1M": 31, "6M": 183, "1A": 366, "5A": 1827, "10A": 3653, "Tudo": 1e5 };
      const lastX = s.length ? +s[s.length - 1].x : Date.now();
      const cut = lastX - ranges[range] * 86400000;
      const pts = s.filter(p => +p.x >= cut);
      const first = pts[0], last = pts[pts.length - 1];
      const chg = first && last && first.y ? last.y / first.y - 1 : null;
      const ys = pts.map(p => p.y);
      el.innerHTML = `<section class="card">
        <div class="filters"><label>Indicador <select id="sel">${opts.map(o => `<option value="${P.esc(o.code)}" ${o.code === (i && i.code) ? "selected" : ""}>${P.esc(o.nome)}</option>`).join("")}</select></label>
          <span>${Object.keys(ranges).map(r => `<button class="icon" data-r="${r}" ${r === range ? 'style="border-color:var(--accent)"' : ""}>${r}</button>`).join(" ")}</span></div>
        ${i ? `<h2>${P.esc(i.nome)}${tvUrl(i.code) ? ` <a class="pill" style="font-size:12px;margin-left:6px" target="_blank" rel="noopener" href="${P.esc(tvUrl(i.code))}">TradingView ↗</a>` : ""}</h2><p class="sub">${P.esc(i.un)} · ${pts.length} registros${chg !== null ? ` · no período <span class="${chg > 0 ? "up" : "down"}">${P.arrow(chg)} ${P.pct(Math.abs(chg), 1)}</span>` : ""}</p>` : ""}
        <div id="ch"></div>
        ${pts.length ? `<div class="tiles" style="margin-top:10px">
          <div class="tile"><div class="k">Último</div><div class="v">${valFmt(last.y, i.un)}</div><div class="d">${P.dmy(last.x)}</div></div>
          <div class="tile"><div class="k">Mínimo</div><div class="v">${valFmt(Math.min(...ys), i.un)}</div></div>
          <div class="tile"><div class="k">Máximo</div><div class="v">${valFmt(Math.max(...ys), i.un)}</div></div></div>` : ""}
        <details class="tbl"><summary>Ver dados</summary>${P.table(pts.slice().reverse().slice(0, 200), [{ h: "Data", f: p => P.dmy(p.x) }, { h: "Valor", n: 1, f: p => valFmt(p.y, i.un) }])}</details>
        <p class="muted small">Fonte: ${P.esc(i ? i.src : "")}. Google Finance: diário desde 2025 e semanal desde 2010 (Ibovespa desde 2020). Banco Central: CDI e Selic desde 2017, IPCA desde 2010, Focus desde 2020. As séries da rotina crescem um ponto por dia.</p></section>`;
      el.querySelector("#sel").onchange = e => { sel = e.target.value; sessionStorage.setItem("mer_sel", sel); historico(el); };
      el.querySelectorAll("[data-r]").forEach(b => b.onclick = () => { range = b.dataset.r; sessionStorage.setItem("mer_range", range); historico(el); });
      const span = pts.length > 1 ? (pts[pts.length - 1].x - pts[0].x) / 86400000 : 0;
      P.lineChart(el.querySelector("#ch"), [{ name: i ? i.nome : "", color: "var(--series-1)", points: pts }], {
        xFmt: v => { const x = new Date(v); return span > 400 ? P.MES[x.getMonth()] + "/" + String(x.getFullYear()).slice(2) : P.dm(x); },
        tipFmt: v => valFmt(v, i ? i.un : ""), label: i ? i.nome : ""
      });
    }
  }

  P.start({ id: "mercado", title: "Radar de Mercado", load, render });
})();
