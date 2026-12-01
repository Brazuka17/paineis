/* Módulo Radar de Mercado — lê a planilha "Radar de Mercado - Pablo Spyer". */
(function () {
  const ID = PAINEIS_CONFIG.sheets.mercado;

  async function load() {
    const [ind, hist, gf, videos, mencoes] = await P.batchGet(ID, [
      "Indicadores!A1:K300", "Historico!A1:F20000", "Hist_GF!A1:CB3000", "Videos!A1:G1000", "Mencoes!A1:D5000"
    ]);
    return { ind, hist, gf, videos, mencoes };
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
    const h0 = raw.gf[0] || [];
    for (let i = 0; i < h0.length; i += 2) {
      const code = h0[i]; if (!code) continue;
      raw.gf.slice(2).forEach(r => add(code, P.date(r[i]), P.num(r[i + 1])));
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
    const videos = raw.videos.slice(1).filter(r => r[0]).map(r => ({ d: P.date(r[0]), prog: r[1], titulo: r[2], link: r[3], temas: r[4], resumo: r[5], base: r[6] })).sort((a, b) => (b.d || 0) - (a.d || 0));
    const mencoes = raw.mencoes.slice(1).filter(r => r[0]).map(r => ({ d: P.date(r[0]), code: r[1], nome: r[2], txt: r[3] })).sort((a, b) => (b.d || 0) - (a.d || 0));
    return { series, ind, videos, mencoes, notes };
  }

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

    P.tabs(root, [
      { id: "hoje", label: "Indicadores", render: el => hoje(el) },
      { id: "pablo", label: "Resumo do Pablo", render: el => pablo(el) },
      { id: "hist", label: "Histórico", render: el => historico(el) }
    ], "mer");

    function hoje(el) {
      const grupos = [...new Set(M.ind.map(i => i.grupo))];
      const lastV = M.videos[0];
      el.innerHTML = (lastV ? `<section class="card"><h2>${P.esc(lastV.prog || "Vídeo")} · ${P.dmy(lastV.d)}</h2>
          <p class="sub">${P.esc(lastV.titulo || "")}</p><p style="margin:0;font-size:14px;line-height:1.5">${P.esc(lastV.resumo || "")}</p></section>` : "") +
        grupos.map(g => `<section class="card"><h2>${P.esc(g)}</h2>${P.table(M.ind.filter(i => i.grupo === g), [
          { h: "Indicador", f: i => `${P.esc(i.nome)}${i.live ? "" : ` <span class="muted small">${i.when ? P.dm(i.when) : "sem dado"}</span>`}` },
          { h: "Último", n: 1, f: i => `${valFmt(i.last, i.un)} <span class="muted small">${P.esc(i.un === "pontos" ? "" : i.un)}</span>` },
          { h: "Var.", n: 1, f: i => i.chg === null ? "—" : `<span class="${i.chg > 0 ? "up" : i.chg < 0 ? "down" : ""}">${P.arrow(i.chg)} ${P.pct(Math.abs(i.chg), 2)}</span>` }
        ], { rowAttr: i => `class="click" data-code="${P.esc(i.code)}"` })}</section>`).join("") +
        `<p class="muted small">Toque num indicador para ver o histórico. Var.: dia, ou último registro vs anterior quando vem da rotina.</p>`;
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

    function historico(el) {
      const opts = M.ind.filter(i => (M.series[i.code] || []).length);
      const i = M.ind.find(x => x.code === sel) || opts[0];
      const s = (i && M.series[i.code]) || [];
      const ranges = { "1M": 31, "6M": 183, "1A": 366, "Tudo": 1e5 };
      const lastX = s.length ? +s[s.length - 1].x : Date.now();
      const cut = lastX - ranges[range] * 86400000;
      const pts = s.filter(p => +p.x >= cut);
      const first = pts[0], last = pts[pts.length - 1];
      const chg = first && last && first.y ? last.y / first.y - 1 : null;
      const ys = pts.map(p => p.y);
      el.innerHTML = `<section class="card">
        <div class="filters"><label>Indicador <select id="sel">${opts.map(o => `<option value="${P.esc(o.code)}" ${o.code === (i && i.code) ? "selected" : ""}>${P.esc(o.nome)}</option>`).join("")}</select></label>
          <span>${Object.keys(ranges).map(r => `<button class="icon" data-r="${r}" ${r === range ? 'style="border-color:var(--accent)"' : ""}>${r}</button>`).join(" ")}</span></div>
        ${i ? `<h2>${P.esc(i.nome)}</h2><p class="sub">${P.esc(i.un)} · ${pts.length} registros${chg !== null ? ` · no período <span class="${chg > 0 ? "up" : "down"}">${P.arrow(chg)} ${P.pct(Math.abs(chg), 1)}</span>` : ""}</p>` : ""}
        <div id="ch"></div>
        ${pts.length ? `<div class="tiles" style="margin-top:10px">
          <div class="tile"><div class="k">Último</div><div class="v">${valFmt(last.y, i.un)}</div><div class="d">${P.dmy(last.x)}</div></div>
          <div class="tile"><div class="k">Mínimo</div><div class="v">${valFmt(Math.min(...ys), i.un)}</div></div>
          <div class="tile"><div class="k">Máximo</div><div class="v">${valFmt(Math.max(...ys), i.un)}</div></div></div>` : ""}
        <details class="tbl"><summary>Ver dados</summary>${P.table(pts.slice().reverse().slice(0, 200), [{ h: "Data", f: p => P.dmy(p.x) }, { h: "Valor", n: 1, f: p => valFmt(p.y, i.un) }])}</details>
        <p class="muted small">Fonte: ${P.esc(i ? i.src : "")}. Séries do Google Finance desde jan/2025; as demais crescem um ponto por dia com a rotina.</p></section>`;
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
