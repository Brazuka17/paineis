/* Módulo Radar de Viagens & Milhas — lê "Planejamento de Viagem", "Base Histórica de Passagens" e "Ingressos Orlando 2027". */
(function () {
  // "11.900 Pontos Azul + R$ 98,44" -> 11900 ; número puro -> ele mesmo
  const ptsDe = v => { if (typeof v === "number") return v; const m = String(v || "").match(/([\d.]+)\s*(pontos|pts|milhas)/i); return m ? +m[1].replace(/\./g, "") : null; };
  const S = PAINEIS_CONFIG.sheets;
  const q = t => "'" + String(t).replace(/'/g, "''") + "'";

  function parseTitle(t) {
    const m = String(t).match(/^(.*?)[\s_]*_?\s*(\d{1,2})\/(\d{4})\s*$/);
    if (!m) return null;
    return { title: t, nome: m[1].replace(/[_\s]+$/, "").trim(), m: +m[2] - 1, y: +m[3] };
  }

  async function load() {
    const now = new Date(), nowKey = now.getFullYear() * 12 + now.getMonth();
    const titles = (await P.sheetTitles(S.planejamento)).map(parseTitle).filter(Boolean);
    const up = titles.filter(t => t.y * 12 + t.m >= nowKey).sort((a, b) => (a.y * 12 + a.m) - (b.y * 12 + b.m));
    const [tripVals, pass, orl] = await Promise.all([
      up.length ? P.batchGet(S.planejamento, up.map(t => q(t.title) + "!A1:H80")) : Promise.resolve([]),
      P.batchGet(S.passagens, ["Alertas_Saindo_SP!A1:R5000", "Promos_Pontos!A1:K3000", "Parametros_CPM_e_Compras!A1:G40", "Saldos_Pontos!A1:P200", "Hist_Saldos!A1:E5000"]),
      P.batchGet(S.orlando, ["Ofertas!A1:M200", "Prazos!A1:E500"])
    ]);
    return { up, tripVals, alertas: pass[0], promos: pass[1], cpm: pass[2], saldos: pass[3] || [], histSaldos: pass[4] || [], ofertas: orl[0], prazos: orl[1], pastCount: titles.length - up.length };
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
      d: P.date(r[1]), fonte: r[2], orig: r[3], dest: r[4], prog: r[5], cab: r[6], milhas: P.num(r[7]), cpm: P.num(r[8]), taxas: P.num(r[9]),
      custo: P.num(r[10]), pag: P.num(r[11]), econ: P.num(r[12]), desc: r[13], rec: String(r[14] || ""), det: r[15], link: r[16], per: r[17]
    })).sort((a, b) => (b.d || 0) - (a.d || 0));
    const promos = raw.promos.slice(1).filter(r => r[3]).map(r => ({ d: P.date(r[1]), fonte: r[2], prog: r[3], tipo: r[4], oferta: r[5], val: r[6], cpm: r[7], rec: String(r[8] || ""), det: r[9], link: r[10] }))
      .sort((a, b) => (b.d || 0) - (a.d || 0));
    const cpm = raw.cpm.slice(1).filter(r => r[0]).map(r => ({ prog: r[0], base: P.num(r[1]), hist: r[2], cartoes: r[5] }));
    const ofertas = raw.ofertas.slice(1).filter(r => r[0]).map(r => ({ parque: r[1], ing: r[2], onde: r[3], usd: P.num(r[4]), brl: P.num(r[5]), dias: r[6], datas: r[8], cupom: r[9], ate: P.date(r[10]), ver: r[11], link: r[12] }));
    const prazos = raw.prazos.slice(1).filter(r => r[0]).map(r => ({ d: P.date(r[0]), cat: r[1], item: r[2], acao: r[3], ver: r[4] }));
    const saldos = (raw.saldos || []).slice(1).filter(r => r[0]).map(r => {
      const saldo = P.num(r[2]), cpmv = P.num(r[5]);
      return { prog: r[0], tit: r[1] || "", saldo, venc: P.date(r[3]), aVencer: P.num(r[4]), cpm: cpmv,
        valor: saldo !== null && cpmv !== null ? saldo / 1000 * cpmv : null, atual: P.date(r[7]), fonte: r[8] || "", obs: r[9] || "",
        merc: P.num(r[10]), valorMerc: saldo !== null && P.num(r[10]) !== null ? saldo / 1000 * P.num(r[10]) : null, fonteMerc: r[12] || "", comoMeu: r[13] || "", dMeu: P.date(r[14]), dMerc: P.date(r[15]) };
    });
    const histSaldos = (raw.histSaldos || []).slice(1).filter(r => r[0]).map(r => ({ d: P.date(r[0]), prog: r[1], tit: r[2], saldo: P.num(r[3]) })).filter(h => h.d && h.saldo !== null);
    return { trips, alertas, promos, cpm, ofertas, prazos, saldos, histSaldos };
  }

  const recPill = r => {
    const u = r.toUpperCase();
    const cls = u.includes("EMITIR") || u.includes("COMPRAR") ? "good" : u.includes("PAGANTE") || u.includes("NÃO") ? "bad" : "warn";
    return `<span class="pill ${cls}">${P.esc(r || "—")}</span>`;
  };
  const link = (u, t = "abrir") => P.safeUrl(u) ? `<a href="${P.esc(P.safeUrl(u))}" target="_blank" rel="noopener">${t}</a>` : "";
  const days = d => d ? Math.round((d - new Date(new Date().toDateString())) / 86400000) : null;

  function render(raw, root) {
    const M = model(raw);
    P.tabs(root, [
      { id: "pts", label: "Pontos", render: el => pontos(el) },
      { id: "prox", label: "Próximas viagens", render: el => proximas(el) },
      { id: "opp", label: "Oportunidades", render: el => oportunidades(el) },
      { id: "orl", label: "Orlando 2027", render: el => orlando(el) },
      { id: "hist", label: "Histórico de preços", render: el => historico(el) }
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
      const porProg = {}; S.forEach(x => { if (x.saldo !== null) porProg[x.prog] = (porProg[x.prog] || 0) + x.valor; });
      el.innerHTML = `<section class="card"><div class="tiles">
          <div class="tile"><div class="k">Valor da carteira</div><div class="v">${P.brlK(tot)}</div><div class="d">saldo × meu milheiro</div></div>
          <div class="tile"><div class="k">Saldos atualizados</div><div class="v">${(() => { const ds = S.map(x => x.atual).filter(Boolean); return ds.length ? P.dmy(new Date(Math.max(...ds))) : "—"; })()}</div><div class="d">${(() => { const ds = S.map(x => x.atual).filter(Boolean); return ds.length ? "mais antigo: " + P.dmy(new Date(Math.min(...ds))) : ""; })()}</div></div>
          <div class="tile"><div class="k">Valor a mercado</div><div class="v">${P.brlK(S.reduce((a, x) => a + (x.valorMerc || 0), 0))}</div><div class="d">saldo × milheiro de mercado</div></div>
          <div class="tile"><div class="k">Vencendo em 60 dias</div><div class="v ${alertas.length ? "down" : ""}">${alertas.length}</div><div class="d">${alertas.length ? alertas.map(a => P.esc(a.prog)).join(", ") : "nenhum"}</div></div>
          <div class="tile"><div class="k">Saldos a informar</div><div class="v">${pend.length}</div><div class="d">${velho.length ? velho.length + " com mais de 30 dias" : "demais em dia"}</div></div></div></section>
        <section class="card"><h2>Saldos por programa</h2><p class="sub">Aba "Saldos_Pontos" da planilha de milhas. Aviso com 60 e 30 dias da validade.</p>
          <div class="list">${S.map(x => `<div class="item"><div class="t">${P.esc(x.prog)} <span class="muted small">${P.esc(x.tit)}</span></div>
            <div class="m">${x.saldo === null ? '<span class="pill warn">saldo a informar</span>' : `<b style="color:var(--text-primary)">${P.fmt(x.saldo)} pts</b> · ${P.brl(x.valor)}`} · ${vencPill(x)}${x.aVencer ? " · " + P.fmt(x.aVencer) + " pts a vencer" : ""}</div>
            <div class="m">${x.atual ? "Atualizado " + P.dmy(x.atual) + (days(x.atual) < -30 ? ' <span class="pill warn">desatualizado</span>' : "") : ""}${x.fonte ? " · " + P.esc(x.fonte) : ""}</div>
            <div class="m">Meu milheiro <b>${x.cpm !== null ? P.brl(x.cpm, 2) : "—"}</b>${x.dMeu ? ` <span class="muted small">(${P.dmy(x.dMeu)})</span>` : ""} · mercado <b>${x.merc !== null ? P.brl(x.merc, 2) : "—"}</b>${x.dMerc ? ` <span class="muted small">(${P.dmy(x.dMerc)})</span>` : ""}${x.cpm && x.merc ? ` <span class="${x.cpm <= x.merc ? "up" : "down"}">(${P.pct(x.cpm / x.merc - 1, 0, true)} vs mercado)</span>` : ""}</div>
            ${x.comoMeu || x.fonteMerc ? `<details><summary class="muted small">Como cada milheiro foi calculado</summary><div class="m">Meu: ${P.esc(x.comoMeu)}</div><div class="m">Mercado: ${P.esc(x.fonteMerc)}</div></details>` : ""}
            ${x.obs ? `<div class="m">${P.esc(x.obs)}</div>` : ""}</div>`).join("") || '<p class="empty">Nenhum programa cadastrado.</p>'}</div></section>
        ${Object.keys(porProg).length ? `<section class="card"><h2>Onde está o valor</h2><div id="pv"></div></section>` : ""}
        <section class="card"><h2>Histórico de saldos</h2><p class="sub">Aba "Hist_Saldos": uma linha por atualização.</p><div id="hs"></div></section>`;
      if (Object.keys(porProg).length) P.hbars(el.querySelector("#pv"), Object.entries(porProg).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: k, value: v, note: tot ? P.pct(v / tot, 0) : "" })), { color: "var(--series-2)" });
      const nm = h => [h.prog, h.tit].filter(Boolean).join(" · ");
      const progs = [...new Set(M.histSaldos.map(nm))];
      const cores = ["var(--series-1)", "var(--series-2)", "var(--series-3)", "#d28e05", "#e24d8b", "#9887ef"];
      const ser = progs.map((k, i) => ({ name: k, color: cores[i % cores.length], points: M.histSaldos.filter(h => nm(h) === k).sort((a, b) => a.d - b.d).map(h => ({ x: h.d, y: h.saldo })) }));
      // Barras, um gráfico por programa (escalas muito diferentes: 500 mil x 149 pts)
      const box = el.querySelector("#hs"), vis = ser.filter(s => s.points.length);
      if (!vis.length) { box.innerHTML = '<p class="empty">Sem atualizações registradas ainda.</p>'; return; }
      box.innerHTML = vis.map((s, i) => `<div style="margin-top:${i ? 14 : 4}px"><div class="small" style="display:flex;justify-content:space-between"><b>${P.esc(s.name)}</b><span class="muted">${P.fmt(s.points[s.points.length - 1].y)} pts</span></div><div id="hs${i}"></div></div>`).join("");
      vis.forEach((s, i) => P.barChart(box.querySelector("#hs" + i), s.points.slice(-24).map(pt => ({ label: P.dm(pt.x), tip: P.dmy(pt.x), value: pt.y })), { color: s.color, height: 130, tipFmt: v => P.fmt(v) + " pts", label: "Saldo " + s.name }));
    }

    function proximas(el) {
      // Ajustes do plano ficam neste aparelho (o app só lê a planilha). Status "Dispensado"/"Não vamos" na planilha vale para todos.
      const KEY = "via_plano";
      const ld = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } };
      const sv = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} };
      const ik = x => [x.quem, x.item, x.emp].join("|");
      const PAGO = /pago|ok|emitid|confirmad|reservad/i, DISP = /dispensad|n[ãa]o vamos|cancelad|descartad/i;
      const SUG = [
        { c: "Passagens", re: /passag|voo|a[ée]re/i },
        { c: "Hospedagem", re: /hosped|hotel|airbnb|pousada|resort/i },
        { c: "Transporte no destino (carro ou Uber)", re: /carro|aluguel|locad|loca[çc]|uber|transfer|transporte|99/i },
        { c: "Seguro viagem", re: /seguro/i, intl: true },
        { c: "Ingressos e passeios", re: /ingress|passeio|parque|tour/i, intl: true }
      ];
      const intl = t => /orlando|cura[çc]ao|eua|europa|internac|disney|chile|argentin|portugal/i.test(t.nome);
      const draw = () => {
        const st = ld();
        const hid = new Set(st._ocultas || []);
        const B = (ti, a, label, extra = "") => `<button class="btn small" data-a="${a}" data-t="${ti}" ${extra}>${label}</button>`;
        const tp = M.trips.map((t, ti) => ({ t, ti })).filter(o => !hid.has(o.t.title)).map(({ t, ti }) => {
          const s = st[t.title] || {}, off = new Set(s.off || []), adds = s.add || [], skip = new Set(s.skip || []);
          const items = t.items.map(x => ({ ...x, fora: off.has(ik(x)) || DISP.test(x.status), foraLocal: off.has(ik(x)) }));
          const ativos = items.filter(x => !x.fora);
          const corte = items.filter(x => x.fora && !x.receber).reduce((a, x) => a + (x.valor || 0), 0);
          const txt = ativos.map(x => x.item + " " + x.emp).join(" ") + " " + adds.map(a => a.item).join(" ");
          const sug = SUG.filter(g => (!g.intl || intl(t)) && !skip.has(g.c) && !g.re.test(txt));
          const pend = ativos.filter(x => x.status && !x.receber && !PAGO.test(x.status)).length + adds.length;
          return { t, ti, items, adds, sug, skipList: [...skip], total: (t.total || 0) - corte, corte, pend };
        });
        const tot = tp.reduce((s, x) => s + x.total, 0), pend = tp.reduce((s, x) => s + x.pend, 0);
        el.innerHTML = `<section class="card"><div class="tiles">
            <div class="tile"><div class="k">Próximas viagens</div><div class="v">${tp.length}</div>${hid.size ? `<div class="d">${hid.size} oculta${hid.size > 1 ? "s" : ""}</div>` : ""}</div>
            <div class="tile"><div class="k">Custo planejado</div><div class="v">${P.brlK(tot)}</div><div class="d">sem os itens tirados do plano</div></div>
            <div class="tile"><div class="k">Pendências</div><div class="v">${pend}</div><div class="d">não pagas + adicionadas por você</div></div></div></section>` +
          tp.map(({ t, ti, items, adds, sug, skipList, total, corte }) => {
            const dd = days(new Date(t.y, t.m, 1));
            const btn = (a, label, extra = "") => B(ti, a, label, extra);
            return `<section class="card"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><h2>${P.esc(t.nome)} · ${P.MES[t.m]}/${t.y}</h2>${btn("hide", "Ocultar")}</div>
            <p class="sub">${P.brl(total)}${corte ? ` <span class="muted small">(planilha ${P.brl(t.total)}; ${P.brl(corte)} fora do plano)</span>` : ""}${t.pts ? ` · ${P.fmt(t.pts)} pts` : ""}${t.din ? ` · ${P.brl(t.din)} em dinheiro/taxas` : ""}${dd > 0 ? ` · faltam ~${dd} dias` : ""}${t.items.some(x => x.receber) ? ` · <span class="pill warn">${P.brl(t.items.reduce((a, x) => a + (x.receber || 0), 0))} a receber</span>` : ""}</p>
            ${P.table(items.map((x, i) => ({ ...x, i })), [
              { h: "Item", f: x => `<span style="${x.fora ? "text-decoration:line-through;opacity:.55" : ""}">${P.esc(x.item)}</span><div class="muted small">${P.esc([x.quem, x.emp].filter(Boolean).join(" · "))}</div>${x.obs && !x.fora ? `<div class="small" style="margin-top:4px;color:var(--text-secondary)${/aten[çc][ãa]o/i.test(x.obs) ? ";border-left:3px solid var(--warn,#d28e05);padding-left:6px" : ""}">${P.esc(x.obs)}</div>` : ""}` },
              { h: "Valor", n: 1, f: x => `<span style="${x.fora ? "text-decoration:line-through;opacity:.55" : ""}">${x.valor !== null ? P.brl(x.valor) : x.receber ? P.brl(x.receber) : "—"}</span>${x.ptxt && !x.fora && !/^(cart|pix|dinheiro)/i.test(x.ptxt) ? `<div class="muted small">${P.esc(x.ptxt.replace(/^A receber:\s*R\$\s*[\d.,]+\s*/i, ""))}</div>` : ""}` },
              { h: "Status", f: x => x.fora ? `<span class="pill">Fora do plano</span>` : x.status ? `<span class="pill ${PAGO.test(x.status) ? "good" : "warn"}">${P.esc(x.status.replace(/\s*\(.*\)$/, ""))}</span>` : "" },
              { h: "", f: x => x.receber ? "" : x.foraLocal ? btn("on", "Voltar", `data-k="${P.esc(ik(x))}"`) : x.fora ? "" : PAGO.test(x.status) ? "" : btn("off", "Tirar", `data-k="${P.esc(ik(x))}"`) }
            ], { empty: "Nada lançado ainda nesta viagem." })}
            ${adds.length ? `<h3 class="small" style="margin:12px 0 4px">Pendências adicionadas por você</h3>` + adds.map((a, j) => `<div class="row" style="display:flex;gap:8px;align-items:center;justify-content:space-between;padding:6px 0;border-top:1px solid var(--border,#ddd)"><span><span class="pill warn">Pendente</span> ${P.esc(a.item)} <span class="muted small">desde ${P.esc(a.d || "")}</span></span>${btn("rm", "Remover", `data-j="${j}"`)}</div>`).join("") : ""}
            ${sug.length ? `<h3 class="small" style="margin:12px 0 4px">Sugestões: ainda não há nada para</h3>` + sug.map(g => `<div style="display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;justify-content:space-between;padding:6px 0;border-top:1px solid var(--border,#ddd)"><span>${P.esc(g.c)}</span><span style="display:flex;gap:6px;flex-wrap:wrap">${btn("sugadd", "+ Pendência", `data-c="${P.esc(g.c)}"`)}${btn("skip", "Não precisa", `data-c="${P.esc(g.c)}"`)}</span></div>`).join("") : ""}
            <div style="display:flex;gap:6px;margin-top:12px"><input data-in="${ti}" placeholder="Nova pendência (ex.: alugar carro)" style="flex:1;min-width:0;padding:8px;border-radius:8px;border:1px solid var(--border,#ccc);background:transparent;color:inherit">${btn("add", "+ Adicionar")}</div>
            ${skipList.length ? `<p class="muted small" style="margin-top:8px">Marcado como "não vamos precisar": ${skipList.map(c => `${P.esc(c)} <a href="#" data-a="unskip" data-t="${ti}" data-c="${P.esc(c)}">desfazer</a>`).join(" · ")}</p>` : ""}
          </section>`;
          }).join("") + (hid.size ? `<section class="card"><h3 class="small" style="margin:0 0 6px">Viagens ocultas</h3>${M.trips.map((t, ti) => hid.has(t.title) ? `<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-top:1px solid var(--border,#ddd)"><span>${P.esc(t.nome)} · ${P.MES[t.m]}/${t.y}</span>${B(ti, "show", "Mostrar")}</div>` : "").join("")}</section>` : "") + `<p class="muted small">Da planilha "Planejamento de Viagem" (uma aba por viagem). Viagens ocultas saem dos totais. Itens tirados do plano, pendências e sugestões dispensadas ficam salvos neste aparelho; para valer também no celular da Tati, peça para marcar o status "Dispensado" na planilha. ${raw.pastCount} ${raw.pastCount === 1 ? "viagem anterior fica" : "viagens anteriores ficam"} no Painel Financeiro.</p>`;
      };
      el.addEventListener("click", ev => {
        const b = ev.target.closest("[data-a]"); if (!b) return;
        ev.preventDefault();
        const t = M.trips[+b.dataset.t]; if (!t) return;
        const st = ld(), s = st[t.title] = st[t.title] || {};
        s.off = s.off || []; s.add = s.add || []; s.skip = s.skip || [];
        const hoje = new Date().toLocaleDateString("pt-BR");
        const a = b.dataset.a;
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
      draw();
    }

    function oportunidades(el) {
      let soEmitir = sessionStorage.getItem("via_emit") === "1";
      const draw = () => {
        const al = M.alertas.filter(a => !soEmitir || /EMITIR/i.test(a.rec)).slice(0, 25);
        el.innerHTML = `<section class="card"><h2>Passagens saindo de SP</h2><p class="sub">Últimos alertas da rotina de milhas, mais recentes primeiro.</p>
          <div class="filters"><label><input type="checkbox" id="emit" ${soEmitir ? "checked" : ""} style="min-height:auto"> Só "emitir milhas"</label></div>
          <div class="list">${al.map(a => `<div class="item"><div class="t">${P.esc(a.orig)} → ${P.esc(a.dest)} ${recPill(a.rec)}</div>
            <div class="m">${P.dm(a.d)} · ${P.esc(a.prog)} · ${P.esc(a.cab || "")} · ${a.milhas ? P.fmt(a.milhas) + " milhas I/V" : ""}${a.per ? " · " + P.esc(a.per) : ""}</div>
            <p>Milhas ${P.brl(a.custo)} × pagante ${P.brl(a.pag)} · <span class="${a.econ > 0 ? "up" : "down"}">${a.econ > 0 ? "economia" : "perde"} ${P.brl(Math.abs(a.econ || 0))}</span> ${link(a.link, "ver oferta")}</p>
            ${a.det ? `<div class="m">${P.esc(a.det)}</div>` : ""}</div>`).join("") || '<p class="empty">Nenhum alerta.</p>'}</div></section>
          <section class="card"><h2>Promoções de pontos</h2><div class="list">${M.promos.slice(0, 15).map(p => `<div class="item"><div class="t">${P.esc(p.prog)} ${recPill(p.rec)}</div>
            <div class="m">${P.dm(p.d)} · ${P.esc(p.tipo)} · validade ${P.esc(p.val || "—")}${p.cpm && p.cpm !== "-" ? " · CPM " + P.esc(p.cpm) : ""}</div>
            <p>${P.esc(p.oferta)} ${link(p.link)}</p>${p.det ? `<div class="m">${P.esc(p.det)}</div>` : ""}</div>`).join("") || '<p class="empty">Nenhuma promoção.</p>'}</div></section>
          <section class="card"><h2>Seu custo do milheiro (CPM)</h2>${P.table(M.cpm, [
            { h: "Programa", f: c => P.esc(c.prog) }, { h: "Base", n: 1, f: c => P.brl(c.base, 2) }, { h: "Histórico", f: c => `<span class="small muted">${P.esc(c.hist)}</span>` }])}</section>`;
        el.querySelector("#emit").onchange = e => { soEmitir = e.target.checked; sessionStorage.setItem("via_emit", soEmitir ? "1" : "0"); draw(); };
      };
      draw();
    }

    function orlando(el) {
      const hoje = new Date(new Date().toDateString());
      const prox = M.prazos.filter(p => p.d && p.d >= hoje).sort((a, b) => a.d - b.d);
      const trip = M.trips.find(t => /orlando/i.test(t.nome));
      el.innerHTML = (trip ? `<section class="card"><h2>Viagem ${P.MES[trip.m]}/${trip.y}</h2><p class="sub">${P.brl(trip.total)} já lançado · ${trip.items.length} itens</p></section>` : "") +
        `<section class="card"><h2>Prazos a partir de hoje</h2>${P.table(prox, [
          { h: "Data", f: p => { const n = days(p.d); return `${P.dm(p.d)}<div class="small ${n <= 1 ? "down" : "muted"}">${n === 0 ? "hoje" : n === 1 ? "amanhã" : "em " + n + " dias"}</div>`; } },
          { h: "Item", f: p => `${P.esc(p.item)}<div class="muted small">${P.esc(p.cat)} · ${P.esc(p.acao)}</div>` },
          { h: "", f: p => p.ver === "V" ? '<span class="pill good">verificado</span>' : '<span class="pill warn">não verificado</span>' }
        ], { empty: "Nenhum prazo pela frente." })}</section>
        <section class="card"><h2>Ofertas de ingressos</h2><div class="list">${M.ofertas.map(o => `<div class="item"><div class="t">${P.esc(o.parque)} ${o.ver === "V" ? '<span class="pill good">verificado</span>' : '<span class="pill warn">não verificado</span>'}</div>
          <div class="m">${P.esc(o.onde)}${o.ate ? " · comprar até " + P.dmy(o.ate) : ""}</div>
          <p>${P.esc(o.ing)}${o.usd ? ` · <b>US$ ${P.fmt(o.usd, 2)}</b>/adulto` : ""}${o.brl ? ` · <b>${P.brl(o.brl)}</b>` : ""}</p>
          <div class="m">${P.esc(o.cupom || "")} ${link(o.link)}</div></div>`).join("")}</div></section>`;
    }

    function historico(el) {
      const dests = {}; M.alertas.forEach(a => { const k = a.dest; (dests[k] = dests[k] || []).push(a); });
      const keys = Object.keys(dests).sort((a, b) => dests[b].length - dests[a].length);
      let sel = sessionStorage.getItem("via_dest"); if (!dests[sel]) sel = keys[0];
      const pts = (dests[sel] || []).filter(a => a.d).slice().sort((a, b) => a.d - b.d);
      el.innerHTML = `<section class="card"><div class="filters"><label>Destino <select id="ds">${keys.map(k => `<option ${k === sel ? "selected" : ""}>${P.esc(k)}</option>`).join("")}</select></label></div>
        <h2>${P.esc(sel || "")}</h2><p class="sub">${pts.length} alertas · custo de emitir com milhas (pelo seu CPM) × preço pagante, ida e volta, 1 pessoa.</p><div id="hc"></div>
        <details class="tbl"><summary>Ver alertas</summary>${P.table(pts.slice().reverse(), [
          { h: "Data", f: a => P.dm(a.d) }, { h: "Programa", f: a => P.esc(a.prog) },
          { h: "Milhas", n: 1, f: a => P.brl(a.custo) }, { h: "Pagante", n: 1, f: a => P.brl(a.pag) }])}</details></section>
        <section class="card"><h2>Melhor preço já visto por destino</h2>${P.table(keys.map(k => {
          const b = dests[k].filter(a => a.custo).reduce((m, a) => (!m || Math.min(a.custo, a.pag || 1e12) < Math.min(m.custo, m.pag || 1e12)) ? a : m, null);
          return { k, n: dests[k].length, b };
        }).filter(x => x.b).slice(0, 40), [
          { h: "Destino", f: x => P.esc(x.k) }, { h: "Alertas", n: 1, f: x => x.n },
          { h: "Melhor", n: 1, f: x => P.brl(Math.min(x.b.custo, x.b.pag || 1e12)) }, { h: "Quando", f: x => `${P.dm(x.b.d)}<div class="muted small">${P.esc(x.b.prog)}</div>` }
        ])}</section>`;
      el.querySelector("#ds").onchange = e => { sessionStorage.setItem("via_dest", e.target.value); historico(el); };
      P.lineChart(el.querySelector("#hc"), [
        { name: "Com milhas (R$)", color: "var(--series-1)", points: pts.map(a => ({ x: a.d, y: a.custo })) },
        { name: "Pagante (R$)", color: "var(--series-2)", points: pts.map(a => ({ x: a.d, y: a.pag })) }
      ], { tipFmt: v => P.brl(v), zero: true, label: "Preços por destino" });
    }
  }

  P.start({ id: "viagens", title: "Viagens & Milhas", load, render });
})();
