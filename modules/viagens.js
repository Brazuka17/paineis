/* Módulo Radar de Viagens & Milhas — lê "Planejamento de Viagem", "Base Histórica de Passagens" e a aba "Viagens" do Painel Financeiro. */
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
    const abas = await P.sheetTitles(S.planejamento);
    const titles = abas.map(parseTitle).filter(Boolean);
    const up = titles.filter(t => t.y * 12 + t.m >= nowKey).sort((a, b) => (a.y * 12 + a.m) - (b.y * 12 + b.m));
    const [tripVals, pass, fin] = await Promise.all([
      up.length ? P.batchGet(S.planejamento, up.map(t => q(t.title) + "!A1:H80")) : Promise.resolve([]),
      P.batchGet(S.passagens, ["Alertas_Saindo_SP!A1:R5000", "Promos_Pontos!A1:K3000", "Parametros_CPM_e_Compras!A1:G40", "Saldos_Pontos!A1:P200", "Hist_Saldos!A1:E5000", "Clubes!A1:M40", "Bonus_Tempo_Clube!A1:H500"]),
      // Direto do Planejamento; se falhar, a aba importada do Painel (pode estar atrasada); sem nenhuma, o resto do app continua
      P.tripRows(abas).then(v => v ? [v, true] : P.batchGet(S.financeiro, ["Viagens!A1:F3000"]).catch(e => { if (e instanceof P.AuthError) throw e; return null; }))
    ]);
    return { up, tripVals, alertas: pass[0], promos: pass[1], cpm: pass[2], saldos: pass[3] || [], histSaldos: pass[4] || [], clubes: pass[5] || [], bonusTempo: pass[6] || [], viagens: fin ? fin[0] || [] : null, viagDireto: !!(fin && fin[1]), pastCount: titles.length - up.length };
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
    return { trips, alertas, promos, cpm, feitas, saldos, histSaldos, clubes, bonusTempo };
  }

  const recPill = r => {
    const u = r.toUpperCase();
    const cls = u.includes("EMITIR") || u.includes("COMPRAR") ? "good" : u.includes("PAGANTE") || u.includes("NÃO") ? "bad" : "warn";
    return `<span class="pill ${cls}">${P.esc(r || "—")}</span>`;
  };
  const link = (u, t = "abrir") => P.safeUrl(u) ? `<a href="${P.esc(P.safeUrl(u))}" target="_blank" rel="noopener">${t}</a>` : "";
  // Ícones genéricos (não são logos das marcas): avião para companhias, estrela para programas de pontos
  const ICO = {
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
  const atualizar = escopo => { const q = `Atualize agora o app Viagens & Milhas: ${escopo}. Dispare agora a tarefa agendada "Pontos e milhas – varredura semanal de saldos e validades" (trig_019bkNaziiaVaWws4hU7Ug7J) com fire_trigger. Se não der, faça você mesmo a mesma varredura só para esse escopo: vasculhe as pastas do Google Drive e o Gmail desde a última atualização, recalcule (saldos, validades, milheiro ponderado, bônus por tempo de clube) e grave na planilha ${PLAN} seguindo as regras de cada aba. No fim, me diga o que mudou (antes → depois) e o que ficou pendente.`;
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
    const ms = [...String(per || "").toLowerCase().matchAll(/(jan|fev|feb|mar|abr|apr|mai|may|jun|jul|ago|aug|set|sep|out|oct|nov|dez|dec)[a-zç]*\.?\s*\/?\s*(\d{4})/g)];
    if (!ms.length) return null;
    const a = ms[0], b = ms[ms.length - 1];
    return { ini: new Date(+a[2], MM[a[1]], 1), fim: new Date(+b[2], MM[b[1]] + 1, 0) };
  }
  const iata = t => (String(t || "").match(/\b([A-Z]{3})\b/) || [])[1] || String(t || "").replace(/\s*\(.*\)/, "");
  const ymd = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  function calendario(box, a) {
    const j = janela(a.per), hoje = new Date(new Date().toDateString());
    let ida = null, volta = null;
    const meses = []; for (let d = new Date(j.ini); d <= j.fim && meses.length < 8; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) meses.push(new Date(d));
    const draw = () => {
      const gf = ida ? "https://www.google.com/travel/flights?hl=pt-BR&q=" + encodeURIComponent(`Voos de ${iata(a.orig)} para ${iata(a.dest)} em ${ymd(ida)}${volta ? " voltando em " + ymd(volta) : " só ida"}`) : "";
      box.innerHTML = `<p class="small muted" style="margin:8px 0">Janela da oferta: ${P.dmy(j.ini)} a ${P.dmy(j.fim)}. Toque na data de ida e depois na de volta. A disponibilidade exata de milhas por dia só aparece no site da companhia.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px">${meses.map(m => {
          const first = new Date(m.getFullYear(), m.getMonth(), 1).getDay(), n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
          let cells = ""; for (let i = 0; i < first; i++) cells += "<span></span>";
          for (let d = 1; d <= n; d++) {
            const dt = new Date(m.getFullYear(), m.getMonth(), d), ok = dt >= j.ini && dt <= j.fim && dt >= hoje;
            const sel = (ida && +dt === +ida) || (volta && +dt === +volta), mid = ida && volta && dt > ida && dt < volta;
            const bg = sel ? "var(--accent)" : mid ? "color-mix(in srgb, var(--accent) 25%, transparent)" : ok ? "color-mix(in srgb, var(--good) 18%, transparent)" : "transparent";
            cells += `<button ${ok ? `data-d="${ymd(dt)}"` : "disabled"} style="min-height:32px;padding:0;border-radius:8px;border:0;background:${bg};color:${sel ? "#fff" : "inherit"};opacity:${ok ? 1 : .35};font-size:13px">${d}</button>`;
          }
          return `<div><div class="small" style="font-weight:600;margin-bottom:4px">${P.MES[m.getMonth()]}/${m.getFullYear()}</div>
            <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px;text-align:center" class="small muted">${["D", "S", "T", "Q", "Q", "S", "S"].map(x => `<span>${x}</span>`).join("")}</div>
            <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px">${cells}</div></div>`;
        }).join("")}</div>
        <div style="margin-top:10px" class="small">${ida ? `Ida <b>${P.dmy(ida)}</b>${volta ? ` · volta <b>${P.dmy(volta)}</b> (${Math.round((volta - ida) / 86400000)} noites)` : " · escolha a volta"}` : "Escolha a data de ida."}
          ${ida ? ` · <a href="${gf}" target="_blank" rel="noopener">preços no Google Voos</a>` : ""}${P.safeUrl(a.link) ? ` · <a href="${P.esc(P.safeUrl(a.link))}" target="_blank" rel="noopener">oferta original</a>` : ""}${ida ? ` · <a href="#" data-limpa>limpar</a>` : ""}</div>`;
      box.querySelectorAll("[data-d]").forEach(b => b.onclick = () => {
        const d = P.date(b.dataset.d);
        if (!ida || volta || d < ida) { ida = d; volta = null; } else volta = d;
        draw();
      });
      const l = box.querySelector("[data-limpa]"); if (l) l.onclick = e => { e.preventDefault(); ida = volta = null; draw(); };
    };
    draw();
  }

  function render(raw, root) {
    const M = model(raw);
    P.tabs(root, [
      { id: "pts", label: "Pontos", render: el => pontos(el) },
      { id: "clubes", label: "Clubes", render: el => clubes(el) },
      { id: "calc", label: "Calculadora", render: el => calculadora(el) },
      { id: "prox", label: "Próximas viagens", render: el => proximas(el) },
      { id: "opp", label: "Oportunidades", render: el => oportunidades(el) },
      { id: "feitas", label: "Histórico de viagens", render: el => viagensFeitas(el) }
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
      el.innerHTML = `<div class="comMenu"><details class="menuEmp" ${largo ? "open" : ""}><summary>Empresas (${grupos.length})</summary><nav aria-label="Empresas">${grupos.map((g, i) => { const r = resumo(g);
          return `<button data-emp="${i}" aria-haspopup="dialog">${badge(g.f, 28)}<span><b>${P.esc(g.f)}</b><small>${P.fmt(r.pts)} pts · ${P.brlK(r.val)}</small>${r.vence ? '<small class="down">▲ pontos vencendo</small>' : ""}${r.falta ? '<small style="color:var(--warning)">saldo a informar</small>' : ""}</span></button>`; }).join("") || '<p class="empty">Nenhum programa cadastrado.</p>'}</nav></details>
        <div class="conteudo"><section class="card"><div style="display:flex;align-items:center;margin-bottom:8px"><span class="small muted">Todos os programas</span>${atualizar("todos os saldos, validades, milheiros, clubes e bônus por tempo de clube (todas as abas de pontos)")}</div><div class="tiles">
          <div class="tile"><div class="k">Valor da carteira</div><div class="v">${P.brlK(tot)}</div><div class="d">saldo × meu milheiro</div></div>
          <div class="tile"><div class="k">Saldos atualizados</div><div class="v">${(() => { const ds = S.map(x => x.atual).filter(Boolean); return ds.length ? P.dmy(new Date(Math.max(...ds))) : "—"; })()}</div><div class="d">${(() => { const ds = S.map(x => x.atual).filter(Boolean); return ds.length ? "mais antigo: " + P.dmy(new Date(Math.min(...ds))) : ""; })()}</div></div>
          <div class="tile"><div class="k">Valor a mercado</div><div class="v">${P.brlK(S.reduce((a, x) => a + (x.valorMerc || 0), 0))}</div><div class="d">saldo × milheiro de mercado</div></div>
          <div class="tile"><div class="k">Vencendo em 60 dias</div><div class="v ${alertas.length ? "down" : ""}">${alertas.length}</div><div class="d">${alertas.length ? alertas.map(a => P.esc(a.prog)).join(", ") : "nenhum"}</div></div>
          ${(() => { const r = M.clubes.filter(c => c.renovD && days(c.renovD) >= 0 && days(c.renovD) <= 90); return `<div class="tile"><div class="k">Clubes renovando em 90 dias</div><div class="v ${r.some(c => days(c.renovD) <= 30) ? "down" : ""}">${r.length}</div><div class="d">${r.length ? r.map(c => P.esc(c.tit + " " + c.prog.replace(" Fidelidade", "")) + " " + P.dm(c.renovD)).join(", ") : "nenhum"}</div></div>`; })()}
          <div class="tile"><div class="k">Saldos a informar</div><div class="v">${pend.length}</div><div class="d">${velho.length ? velho.length + " com mais de 30 dias" : "demais em dia"}</div></div></div>
          <div class="duo">
            ${M.cpm.length ? `<div><h2 style="display:flex;align-items:center;gap:10px">${icone("estrela", "#d28e05")}Custo do milheiro${atualizar("custo do milheiro ponderado de todos os programas (aba Parametros_CPM_e_Compras, coluna C, e colunas F, N e O de Saldos_Pontos), a partir das compras e transferências comprovadas no Drive e no Gmail")}</h2>
              ${P.table(M.cpm.map(c => ({ ...c, x: String(c.hist || "").match(/^R\$\s*([\d.,]+)(?:\s*em\s*(\d{2}\/\d{2}\/\d{4}))?[:\s]*(.*)$/s) })), [
                { h: "Programa", f: c => P.esc(c.prog) },
                { h: "Ponderado", n: 1, f: c => c.x ? `<b>R$ ${P.esc(c.x[1])}</b>${c.x[2] ? `<div class="muted small">${P.esc(c.x[2])}</div>` : ""}` : "—" },
                { h: "Base", n: 1, f: c => P.brl(c.base, 2) }])}
              <details class="mais"><summary>Saiba mais: como foi calculado</summary><div class="m">Base = referência para decidir compra. Ponderado = o que as compras de fato custaram.</div>${M.cpm.filter(c => c.hist).map(c => `<div class="m"><b>${P.esc(c.prog)}</b>: ${P.esc(c.hist)}</div>`).join("")}</details></div>` : ""}
            ${Object.keys(porProg).length ? '<div><h2>Onde está o valor</h2><div id="pv"></div></div>' : ""}
          </div></section>
        <section class="card"><h2 style="display:flex;align-items:center;gap:10px">${icone("mala", "#12a594")}Histórico de saldos</h2><p class="sub">Aba "Hist_Saldos": uma linha por atualização.</p><div id="hs"></div></section></div></div><dialog class="modalEmp" aria-label="Dados da empresa"></dialog>`;
      const dlg = el.querySelector(".modalEmp");
      el.querySelectorAll("[data-emp]").forEach(b => b.onclick = () => { const g = grupos[+b.dataset.emp], r = resumo(g);
        dlg.innerHTML = `<div class="cab">${badge(g.f)}<h2>${P.esc(g.f)}</h2><button data-fecha aria-label="Fechar">✕</button></div>
          <p class="sub"><b style="color:var(--text-primary)">${P.fmt(r.pts)} ${g.f === "Avios" ? "Avios no total" : "pts"}</b> · ${P.brl(r.val)}${g.xs.length > 1 ? ` · ${g.xs.length} contas` : ""}</p>
          <div class="list">${g.xs.map(x => conta(x, g.f)).join("")}</div><div style="display:flex;margin-top:10px">${atualizar("saldos e validades de " + g.f + " (" + g.xs.map(x => x.prog + " " + x.tit).join(", ") + ")")}</div>`;
        dlg.querySelector("[data-fecha]").onclick = () => dlg.close(); dlg.showModal(); dlg.scrollTop = 0; });
      dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
      if (Object.keys(porProg).length) P.hbars(el.querySelector("#pv"), Object.entries(porProg).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: k, value: v, note: tot ? P.pct(v / tot, 0) : "" })), { color: "var(--series-2)" });
      const nm = h => [h.prog, h.tit].filter(Boolean).join(" · ");
      const progs = [...new Set(M.histSaldos.map(nm))];
      const cores = ["var(--series-1)", "var(--series-2)", "var(--series-3)", "#d28e05", "#e24d8b", "#9887ef"];
      const famH = k => /esfera/i.test(k) ? "Esfera" : /livelo/i.test(k) ? "Livelo" : /azul/i.test(k) ? "Azul Fidelidade" : /latam/i.test(k) ? "LATAM Pass" : /avios|iberia|qatar|finnair|british/i.test(k) ? "Avios" : k;
      const vistos = {};
      const ser = progs.map((k, i) => { const f = famH(k); vistos[f] = (vistos[f] || 0) + 1; return { name: k, fam: f, alpha: vistos[f] > 1 ? 0.5 : 1, color: (FAMCOR[f] || [0, cores[i % cores.length]])[1], points: M.histSaldos.filter(h => nm(h) === k).sort((a, b) => a.d - b.d).map(h => ({ x: h.d, y: h.saldo })) }; });
      // Um único gráfico de barras agrupadas: por mês, o último saldo conhecido de cada conta
      const box = el.querySelector("#hs"), todas = ser.filter(s => s.points.length).slice(0, 10);
      if (!todas.length) { box.innerHTML = '<p class="empty">Sem atualizações registradas ainda.</p>'; return; }
      let so = null; // programa selecionado (null = todos)
      const desenha = () => {
      const vis = so ? todas.filter(s => s.fam === so) : todas;
      const mk = d => d.getFullYear() * 12 + d.getMonth();
      const all = vis.flatMap(s => s.points.map(p => mk(p.x))), m1 = Math.max(...all), m0 = Math.max(Math.min(...all), m1 - 11);
      const meses = []; for (let m = m0; m <= m1; m++) meses.push(m);
      const val = (s, m) => { const pts = s.points.filter(p => mk(p.x) <= m); return pts.length ? pts[pts.length - 1].y : null; };
      const W = 640, H = 230, L = 46, R = 6, T = 18, B = 24, maxV = Math.max(1, ...vis.flatMap(s => meses.map(m => val(s, m) || 0)));
      const step = Math.pow(10, Math.floor(Math.log10(maxV))), top = Math.ceil(maxV / step) * step, ticks = [0, top / 4, top / 2, top * 3 / 4, top];
      const sy = v => T + (1 - v / top) * (H - T - B), slot = (W - L - R) / meses.length, gw = slot * 0.8, bw = Math.max(2, gw / vis.length - 2);
      const kf = v => v >= 1e6 ? (v / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " mi" : v >= 1e3 ? Math.round(v / 1e3) + " mil" : String(Math.round(v));
      let g = ticks.map(t => `<line class="gridline" x1="${L}" x2="${W - R}" y1="${sy(t)}" y2="${sy(t)}"/><text class="axis" x="${L - 6}" y="${sy(t) + 3}" text-anchor="end">${kf(t)}</text>`).join("");
      meses.forEach((m, i) => {
        const x0 = L + i * slot + (slot - gw) / 2;
        vis.forEach((s, j) => { const v = val(s, m); if (!v) return; const x = x0 + j * (bw + 2), y = sy(v), h = H - B - y, r = Math.min(4, bw / 2, h);
          g += `<path d="M${x} ${y + h} V${y + r} Q${x} ${y} ${x + r} ${y} H${x + bw - r} Q${x + bw} ${y} ${x + bw} ${y + r} V${y + h} Z" fill="${s.color}" fill-opacity="${s.alpha}"><title>${P.esc(s.name)} · ${P.MES[m % 12]}/${Math.floor(m / 12)}: ${P.fmt(v)} pts</title></path>`;
          if (i === meses.length - 1) { const tit = String(s.name).split(" · ")[1] || ""; g += `<text class="axis" x="${x + bw / 2}" y="${y - 4}" text-anchor="middle" style="font-weight:600">${P.esc(so ? tit + " " + P.fmt(v) : tit)}</text>`; } });
        g += `<text class="axis" x="${L + i * slot + slot / 2}" y="${H - 6}" text-anchor="middle">${P.MES[m % 12]}/${String(Math.floor(m / 12)).slice(2)}</text>`;
      });
      const fams = [...new Set(todas.map(s => s.fam))];
      box.classList.add("chart");
      box.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">${[null, ...fams].map(f => `<button class="btn small" data-fam="${f || ""}" style="display:inline-flex;align-items:center;gap:6px;${(so || null) === f ? "background:var(--accent);border-color:var(--accent);color:#fff" : ""}">${f ? badge(f, 20) : ""}${f ? P.esc(f) : "Todos"}</button>`).join("")}</div>
        <div class="list" style="margin-bottom:6px">${vis.map(s => `<div style="display:flex;align-items:center;gap:8px" class="small">${badge(s.fam, 22)}<span style="display:inline-block;width:14px;height:10px;border-radius:3px;background:${s.color};opacity:${s.alpha}"></span><span>${P.esc(s.name)}</span><b style="margin-left:auto">${P.fmt(s.points[s.points.length - 1].y)}</b></div>`).join("")}</div>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Histórico de saldos por mês">${g}</svg>
        <p class="muted small">Último saldo conhecido de cada conta no mês. Toque num programa para ver só ele, com a escala própria. Barra mais clara = segunda conta do mesmo programa (ex.: Tati).</p>`;
      box.querySelectorAll("[data-fam]").forEach(b => b.onclick = () => { so = b.dataset.fam || null; desenha(); });
      };
      desenha();
    }

    function clubes(el) {
      el.innerHTML = `${M.clubes.length ? `<section class="card"><h2 style="display:flex;align-items:center;gap:10px">${icone("cracha")}Clubes e assinaturas${atualizar("clubes e assinaturas (aba Clubes) e o bônus por tempo de Clube Azul usado no ano (aba Bonus_Tempo_Clube)")}</h2><p class="sub">Aba "Clubes". O tempo de clube conta desde a adesão contínua; trocar de plano não zera.</p>
          <div class="list">${M.clubes.map(c => `<div class="item"><div class="t" style="display:flex;align-items:center;gap:8px">${badge(/azul/i.test(c.prog) ? "Azul Fidelidade" : /livelo/i.test(c.prog) ? "Livelo" : /latam/i.test(c.prog) ? "LATAM Pass" : /esfera/i.test(c.prog) ? "Esfera" : c.prog, 24)}<span>${P.esc(c.clube)} <span class="muted small">${P.esc(c.tit)} · ${P.esc(c.prog)}</span></span></div>
            <div class="m">${c.ini ? `Desde ${P.dmy(c.ini)}${c.meses !== null ? ` · <b style="color:var(--text-primary)">${tempo(c.meses)} de clube</b>` : ""}` : '<span class="pill warn">data de adesão a confirmar</span>'}${c.desde && c.ini && +c.desde !== +c.ini ? ` · plano atual desde ${P.dmy(c.desde)}` : ""}</div>${c.renovD ? `<div class="m">${renovPill(c)}</div>` : ""}
            ${c.bonus ? `<div class="m">Bônus por tempo de Clube Azul: <span class="pill good">${P.esc(c.bonus)}</span> · usado em ${new Date().getFullYear()}: <b>${P.fmt(M.bonusTempo.filter(u => u.ano === new Date().getFullYear() && u.tit === c.tit).reduce((a, u) => a + u.bonus, 0))}</b> de 100 mil${c.prox ? ` · próxima faixa em ${P.dmy(c.prox)} (${days(c.prox)} dias)` : c.proxTxt ? " · " + P.esc(c.proxTxt) : ""}</div>` : ""}
            ${saiba(c.mod)}
            ${saiba(c.obs)}</div>`).join("")}</div>

        </section>` : '<section class="card"><p class="empty">Nenhum clube cadastrado.</p></section>'}`;
    }


    function calculadora(el) {
      el.innerHTML = `<section class="card"><h2 style="display:flex;align-items:center;gap:10px">${icone("aviao", "#0d74ce")}Calculadora de transferência</h2><p class="sub">Só simula: não altera nenhum saldo. Os saldos mudam depois que a operação é feita e o comprovante vai para o Drive.</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px" class="small">
            <label style="grid-column:1/-1">Estratégia<select id="sE" style="width:100%;padding:8px;border-radius:8px;border:1px solid var(--border);background:transparent;color:inherit">
              <option value="pd">Pontos + dinheiro (checkout com % mínimo de pontos)</option>
              <option value="org">Transferir pontos orgânicos (cartão, custo zero)</option>
              <option value="compra">Comprar pontos com desconto e transferir</option>
              <option value="saldo">Transferir saldo que já tenho (meu milheiro)</option></select></label>
            <label>Origem<select id="sO" style="width:100%;padding:8px;border-radius:8px;border:1px solid var(--border);background:transparent;color:inherit"><option>Esfera</option><option>Livelo</option><option>Outro</option></select></label>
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
            const tits = M.clubes.filter(cl => cl.bonus && /azul/i.test(cl.prog));
            lim.innerHTML = `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px"><b class="small">Bônus por tempo de Clube Azul em ${anoL}</b>${atualizar("bônus por tempo de Clube Azul já recebido em " + anoL + " pelo Rafa e pela Tati (aba Bonus_Tempo_Clube): vasculhe o Drive (planilhas e comprovantes de transferência para a Azul) e o Gmail (créditos de bônus da Azul), registre cada crédito e confira o total de cada um contra o limite de 100.000 por ano civil")}</div>` +
              tits.map(cl => { const u = M.bonusTempo.filter(x => x.ano === anoL && x.tit === cl.tit).reduce((a, x) => a + x.bonus, 0), pc = Math.min(1, u / 100000);
                const cor = pc >= 1 ? "var(--critical)" : pc >= 0.8 ? "var(--warning)" : "var(--good)";
                const msg = pc >= 1 ? "⛔ limite atingido: não ganha mais bônus por tempo até 01/01/" + (anoL + 1) : pc >= 0.9 ? "⚠ 90% do limite usado" : pc >= 0.8 ? "⚠ 80% do limite usado" : "dentro do limite";
                return `<div class="small" style="margin:6px 0"><div style="display:flex;justify-content:space-between"><span>${P.esc(cl.tit)} · ${P.esc(cl.bonus)} por tempo</span><span><b>${P.fmt(u)}</b> de 100.000</span></div>
                  <div style="height:8px;border-radius:4px;background:var(--surface-2,#333);overflow:hidden;margin:4px 0"><div style="height:100%;width:${(pc * 100).toFixed(1)}%;background:${cor}"></div></div>
                  <span class="pill ${pc >= 0.9 ? "bad" : pc >= 0.8 ? "warn" : "good"}">${msg}</span></div>`; }).join("") +
              `<p class="muted small" style="margin:4px 0 0">Regra: o adicional por tempo de clube soma todas as campanhas e tem limite de 100 mil pontos por ano civil (01/01 a 31/12), separado do limite de 300 mil da campanha. O Clube precisa estar ativo e em dia até o crédito.</p>`;
            lim.querySelectorAll("a").forEach(a => a.addEventListener("click", ev => ev.stopPropagation()));
          }
          let custo = 0, comp = "";
          if (e === "pd") { const meus = Math.ceil(p * min), din = (p - meus) / 1000 * pr; custo = meus / 1000 * c + din; comp = `${P.fmt(meus)} pts meus (${P.brl(meus / 1000 * c, 2)}) + ${P.fmt(p - meus)} pts comprados no checkout (${P.brl(din, 2)})`; }
          else if (e === "compra") { custo = p / 1000 * pr; comp = `${P.fmt(p)} pts comprados a ${P.brl(pr, 2)}/mil`; }
          else if (e === "saldo") { custo = p / 1000 * c; comp = `${P.fmt(p)} pts do saldo a ${P.brl(c, 2)}/mil`; }
          else comp = "pontos orgânicos, custo zero";
          const base = p / r, unid = /iberia/i.test(d) ? "Avios" : /latam/i.test(d) ? "milhas LATAM" : /smiles/i.test(d) ? "milhas Smiles" : "pts Azul";
          const quem = /azul/i.test(d) ? M.clubes.filter(cl => cl.bonus && /azul/i.test(cl.prog)) : [];
          simR.innerHTML = (quem.length ? quem : [{ tit: "", bonus: "0%" }]).map(cl => {
            const t = /azul/i.test(d) ? (parseFloat(String(cl.bonus).replace(/[^\d.,-]/g, "").replace(",", ".")) || 0) : 0;
            const ano = new Date().getFullYear(), usado = /azul/i.test(d) && cl.tit ? M.bonusTempo.filter(u => u.ano === ano && u.tit === cl.tit).reduce((a, u) => a + u.bonus, 0) : 0, resta = Math.max(0, 100000 - usado);
            const btBruto = base * t / 100, bc = base * b / 100, bx = base * x / 100, bt = Math.min(btBruto, resta), tot = base + bc + bx + bt, cpmF = tot ? custo / tot * 1000 : 0;
            const pDepois = (usado + bt) / 100000, alerta = !t ? "" : resta === 0 ? `<span class="pill bad">⛔ limite de 100 mil de ${ano} já atingido: esta transferência não ganha bônus por tempo</span>` : btBruto > resta ? `<span class="pill bad">⛔ estoura o limite: só ${P.fmt(resta)} de bônus por tempo; ${P.fmt(btBruto - resta)} ficam de fora</span>` : pDepois >= 0.9 ? `<span class="pill bad">depois desta: ${P.pct(pDepois, 0)} do limite anual usado</span>` : pDepois >= 0.8 ? `<span class="pill warn">depois desta: ${P.pct(pDepois, 0)} do limite anual usado</span>` : `<span class="pill good">depois desta: ${P.pct(pDepois, 0)} do limite anual usado</span>`;
            return `<div class="item"><div class="t">${cl.tit ? P.esc(cl.tit) + ": " : ""}<b>${P.fmt(tot)} ${unid}</b> · milheiro final <b>${P.brl(cpmF, 2)}</b></div>
              <div class="m">Custo ${P.brl(custo, 2)}: ${comp}</div>
              <div class="m">${P.fmt(base)} na proporção ${r}:1 + ${P.fmt(bc)} da campanha (${b}%)${x ? ` + ${P.fmt(bx)} extra (${x}%)` : ""}${t ? ` + ${P.fmt(bt)} por tempo de Clube Azul (${t}%)` : ""} = ${P.pct(tot / base - 1, 0)} de bônus</div>${alerta ? `<div class="m">${alerta}</div>` : ""}</div>`;
          }).join("");
        };
        ["#sE", "#sO", "#sD"].forEach(id => q(id).addEventListener("change", () => { if (id !== "#sE") defs(); calc(); }));
        ["#sP", "#sR", "#sMin", "#sPr", "#sC", "#sB", "#sX"].forEach(id => q(id).addEventListener("input", calc));
        defs(); calc();
      }
    }

    function proximas(el) {
      // Ajustes do plano ficam neste aparelho (o app só lê a planilha). Status "Dispensado"/"Não vamos" na planilha vale para todos.
      const KEY = "via_plano";
      const ld = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } };
      const sv = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} };
      const ik = x => [x.quem, x.item, x.emp].join("|");
      const PAGO = /pago|ok|emitid|confirmad|reservad/i, DISP = /dispensad|n[ãa]o vamos|cancelad|descartad/i;
      const PROGS = [[/azul/i, /azul/i], [/latam/i, /latam/i], [/avios|iberia|british|qatar/i, /iberia|avios/i], [/livelo/i, /livelo/i], [/esfera/i, /esfera/i], [/smiles|gol\b/i, /smiles/i]];
      const cpmDe = txt => { for (const [re, sr] of PROGS) if (re.test(txt)) { const sd = M.saldos.find(x => sr.test(x.prog) && x.cpm !== null); if (sd) return sd.cpm; } return null; };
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
          const items = t.items.map(x => {
            const cpm = x.pts ? cpmDe(x.ptxt + " " + x.emp) : null, vPts = x.pts && cpm ? x.pts / 1000 * cpm : null;
            const vR = x.valor !== null ? x.valor : vPts !== null ? vPts + (x.din || 0) : null;
            return { ...x, vR, vPts, cpmUsado: cpm, fora: off.has(ik(x)) || DISP.test(x.status), foraLocal: off.has(ik(x)) };
          });
          const ativos = items.filter(x => !x.fora);
          const conta = ativos.filter(x => !x.receber);
          const totR = conta.reduce((a, x) => a + (x.vR || 0), 0), ptsR = conta.reduce((a, x) => a + (x.vPts || 0), 0), ptsN = conta.reduce((a, x) => a + (x.vPts !== null ? x.pts : 0), 0);
          const semValor = conta.filter(x => x.vR === null && x.status).length;
          const corte = items.filter(x => x.fora && !x.receber).reduce((a, x) => a + (x.valor || 0), 0);
          const txt = ativos.map(x => x.item + " " + x.emp).join(" ") + " " + adds.map(a => a.item).join(" ");
          const sug = SUG.filter(g => (!g.intl || intl(t)) && !skip.has(g.c) && !g.re.test(txt));
          const pend = ativos.filter(x => x.status && !x.receber && !PAGO.test(x.status)).length + adds.length;
          return { t, ti, items, adds, sug, skipList: [...skip], total: totR || ((t.total || 0) - corte), corte, pend, ptsR, ptsN, semValor };
        });
        const tot = tp.reduce((s, x) => s + x.total, 0), pend = tp.reduce((s, x) => s + x.pend, 0);
        el.innerHTML = `<section class="card"><div class="tiles">
            <div class="tile"><div class="k">Próximas viagens</div><div class="v">${tp.length}</div>${hid.size ? `<div class="d">${hid.size} oculta${hid.size > 1 ? "s" : ""}</div>` : ""}</div>
            <div class="tile"><div class="k">Custo planejado</div><div class="v">${P.brlK(tot)}</div><div class="d">sem os itens tirados do plano</div></div>
            <div class="tile"><div class="k">Pendências</div><div class="v">${pend}</div><div class="d">não pagas + adicionadas por você</div></div></div></section>` +
          '<div class="cols">' + tp.map(({ t, ti, items, adds, sug, skipList, total, corte, ptsR, ptsN, semValor }) => {
            const dd = days(new Date(t.y, t.m, 1));
            const btn = (a, label, extra = "") => B(ti, a, label, extra);
            return `<section class="card"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><h2 style="display:flex;align-items:center;gap:10px">${icone("aviao")}${P.esc(t.nome)} · ${P.MES[t.m]}/${t.y}</h2>${btn("hide", "Ocultar")}</div>
            <div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin:4px 0"><span class="small muted">Total em R$</span><b style="font-size:22px">${P.brl(total, 2)}</b>${semValor ? `<span class="pill warn">${semValor} ${semValor > 1 ? "itens" : "item"} sem valor</span>` : ""}</div>
            <p class="small muted" style="margin:0 0 6px">${ptsN ? `${P.brl(total - ptsR, 2)} em dinheiro + ${P.fmt(ptsN)} pts (≈ ${P.brl(ptsR, 2)} pelo meu milheiro)` : "tudo em dinheiro"}${corte ? ` · ${P.brl(corte)} fora do plano` : ""}</p>
            <p class="sub">${[t.pts && !ptsN ? `${P.fmt(t.pts)} pts` : "", dd > 0 ? `faltam ~${dd} dias` : "", t.items.some(x => x.receber) ? `<span class="pill warn">${P.brl(t.items.reduce((a, x) => a + (x.receber || 0), 0))} a receber</span>` : ""].filter(Boolean).join(" · ")}</p>
            ${P.table(items.map((x, i) => ({ ...x, i })), [
              { h: "Item", f: x => `<span style="${x.fora ? "text-decoration:line-through;opacity:.55" : ""}">${P.esc(x.item)}</span><div class="muted small">${P.esc([x.quem, x.emp].filter(Boolean).join(" · "))}</div>${x.obs && !x.fora ? saiba(x.obs, "small") : ""}` },
              { h: "Valor", n: 1, f: x => `<span style="${x.fora ? "text-decoration:line-through;opacity:.55" : ""}">${x.valor !== null ? P.brl(x.valor) : x.receber ? P.brl(x.receber) : "—"}</span>${x.ptxt && !x.fora && !/^(cart|pix|dinheiro)/i.test(x.ptxt) ? `<div class="muted small">${P.esc(x.ptxt.replace(/^A receber:\s*R\$\s*[\d.,]+\s*/i, ""))}</div>` : ""}` },
              { h: "Status", f: x => x.fora ? `<span class="pill">Fora do plano</span>` : x.status ? `<span class="pill ${PAGO.test(x.status) ? "good" : "warn"}">${P.esc(x.status.replace(/\s*\(.*\)$/, ""))}</span>` : "" },
              { h: "", f: x => x.receber ? "" : x.foraLocal ? btn("on", "Voltar", `data-k="${P.esc(ik(x))}"`) : x.fora ? "" : PAGO.test(x.status) ? "" : btn("off", "Tirar", `data-k="${P.esc(ik(x))}"`) }
            ], { empty: "Nada lançado ainda nesta viagem." })}
            ${adds.length ? `<h3 class="small" style="margin:12px 0 4px">Pendências adicionadas por você</h3>` + adds.map((a, j) => `<div class="row" style="display:flex;gap:8px;align-items:center;justify-content:space-between;padding:6px 0;border-top:1px solid var(--border,#ddd)"><span><span class="pill warn">Pendente</span> ${P.esc(a.item)} <span class="muted small">desde ${P.esc(a.d || "")}</span></span>${btn("rm", "Remover", `data-j="${j}"`)}</div>`).join("") : ""}
            ${sug.length ? `<h3 class="small" style="margin:12px 0 4px">Sugestões: ainda não há nada para</h3>` + sug.map(g => `<div style="display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;justify-content:space-between;padding:6px 0;border-top:1px solid var(--border,#ddd)"><span>${P.esc(g.c)}</span><span style="display:flex;gap:6px;flex-wrap:wrap">${btn("sugadd", "+ Pendência", `data-c="${P.esc(g.c)}"`)}${btn("skip", "Não precisa", `data-c="${P.esc(g.c)}"`)}</span></div>`).join("") : ""}
            <div style="display:flex;gap:6px;margin-top:12px"><input data-in="${ti}" placeholder="Nova pendência (ex.: alugar carro)" style="flex:1;min-width:0;padding:8px;border-radius:8px;border:1px solid var(--border,#ccc);background:transparent;color:inherit">${btn("add", "+ Adicionar")}</div>
            ${skipList.length ? `<p class="muted small" style="margin-top:8px">Marcado como "não vamos precisar": ${skipList.map(c => `${P.esc(c)} <a href="#" data-a="unskip" data-t="${ti}" data-c="${P.esc(c)}">desfazer</a>`).join(" · ")}</p>` : ""}
          </section>`;
          }).join("") + "</div>" + (hid.size ? `<section class="card"><h3 class="small" style="margin:0 0 6px">Viagens ocultas</h3>${M.trips.map((t, ti) => hid.has(t.title) ? `<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-top:1px solid var(--border,#ddd)"><span>${P.esc(t.nome)} · ${P.MES[t.m]}/${t.y}</span>${B(ti, "show", "Mostrar")}</div>` : "").join("")}</section>` : "") + `<details class="mais"><summary>Saiba mais: de onde vêm os dados</summary><p class="muted small">Da planilha "Planejamento de Viagem" (uma aba por viagem). Viagens ocultas saem dos totais. Itens tirados do plano, pendências e sugestões dispensadas ficam salvos neste aparelho; para valer também no celular da Tati, peça para marcar o status "Dispensado" na planilha. ${raw.pastCount} ${raw.pastCount === 1 ? "viagem anterior fica" : "viagens anteriores ficam"} na aba Histórico de viagens.</p></details>`;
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
      const T = [["pass", "Passagens", passagens], ["promo", "Promoções de pontos", promocoes], ["hist", "Histórico de preços", historico]];
      let sub = sessionStorage.getItem("via_opp"); if (!T.some(t => t[0] === sub)) sub = "pass";
      el.innerHTML = `<div class="subtabs" role="group" aria-label="Tópicos">${T.map(t => `<button data-s="${t[0]}">${t[1]}</button>`).join("")}</div><div id="opBody"></div>`;
      const body = el.querySelector("#opBody");
      const go = s => { sub = s; sessionStorage.setItem("via_opp", s); el.querySelectorAll("[data-s]").forEach(b => b.setAttribute("aria-pressed", b.dataset.s === s)); body.innerHTML = ""; T.find(t => t[0] === s)[2](body); };
      el.querySelectorAll("[data-s]").forEach(b => b.onclick = () => go(b.dataset.s));
      go(sub);
    }

    function passagens(el) {
      let soEmitir = sessionStorage.getItem("via_emit") === "1";
      const draw = () => {
        const al = M.alertas.filter(a => !soEmitir || /EMITIR/i.test(a.rec)).slice(0, 25);
        el.innerHTML = `<section class="card"><h2>Passagens saindo de SP</h2><p class="sub">Últimos alertas da rotina de milhas, mais recentes primeiro.</p>
          <div class="filters"><label><input type="checkbox" id="emit" ${soEmitir ? "checked" : ""} style="min-height:auto"> Só "emitir milhas"</label></div>
          <div class="list">${al.map(a => `<div class="item"><div class="t" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">${badge(/azul/i.test(a.prog) ? "Azul Fidelidade" : /latam/i.test(a.prog) ? "LATAM Pass" : /avios|iberia|british|qatar/i.test(a.prog) ? "Avios" : a.prog, 24)}<span>${P.esc(a.orig)} → ${P.esc(a.dest)}</span> ${recPill(a.rec)}</div>
            <div class="m">${P.dm(a.d)} · ${P.esc(a.prog)} · ${P.esc(a.cab || "")} · ${a.milhas ? P.fmt(a.milhas) + " milhas I/V" : ""}${a.per ? " · " + P.esc(a.per) : ""}</div>
            <p>Milhas ${P.brl(a.custo)} × pagante ${P.brl(a.pag)} · <span class="${a.econ > 0 ? "up" : "down"}">${a.econ > 0 ? "economia" : "perde"} ${P.brl(Math.abs(a.econ || 0))}</span> ${link(a.link, "ver oferta")}</p>
            ${saiba(a.det)}
            ${janela(a.per) ? `<button class="btn small" data-cal="${M.alertas.indexOf(a)}" style="margin-top:6px">📅 Ver no calendário</button><div class="cal" data-calbox="${M.alertas.indexOf(a)}"></div>` : ""}</div>`).join("") || '<p class="empty">Nenhum alerta.</p>'}</div></section>`;
        el.querySelectorAll("[data-cal]").forEach(b => b.onclick = () => {
          const box = el.querySelector(`[data-calbox="${b.dataset.cal}"]`);
          if (box.innerHTML) { box.innerHTML = ""; b.textContent = "📅 Ver no calendário"; return; }
          b.textContent = "Fechar calendário"; calendario(box, M.alertas[+b.dataset.cal]);
        });
        el.querySelector("#emit").onchange = e => { soEmitir = e.target.checked; sessionStorage.setItem("via_emit", soEmitir ? "1" : "0"); draw(); };
      };
      draw();
    }

    function promocoes(el) {
      el.innerHTML = `<section class="card"><h2>Promoções de pontos</h2><div class="list">${M.promos.slice(0, 15).map(p => `<div class="item"><div class="t">${P.esc(p.prog)} ${recPill(p.rec)}</div>
            <div class="m">${P.dm(p.d)} · ${P.esc(p.tipo)} · validade ${P.esc(p.val || "—")}${p.cpm && p.cpm !== "-" ? " · CPM " + P.esc(p.cpm) : ""}</div>
            <p>${P.esc(p.oferta)} ${link(p.link)}</p>${saiba(p.det)}</div>`).join("") || '<p class="empty">Nenhuma promoção.</p>'}</div></section>`;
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
        el.innerHTML = `<section class="card"><div class="filters"><label>Ano <select id="fa">${anos.map(a => `<option ${a === ano ? "selected" : ""}>${a}</option>`).join("")}</select></label></div>
          <div class="tiles"><div class="tile"><div class="k">Viagens em ${ano}</div><div class="v">${vs.length}</div><div class="d">${sem ? sem + " sem gasto lançado" : "todas com gasto lançado"}</div></div>
            <div class="tile"><div class="k">Total gasto</div><div class="v">${P.brlK(tot)}</div><div class="d">${P.brl(tot, 2)}</div></div>
            <div class="tile"><div class="k">Média por viagem</div><div class="v">${com.length ? P.brlK(tot / com.length) : "—"}</div><div class="d">só as com gasto</div></div>
            <div class="tile"><div class="k">Maior gasto</div><div class="v">${maior ? P.brlK(maior.tot) : "—"}</div><div class="d">${maior ? P.esc(maior.k) : ""}</div></div></div></section>
          <div class="duo"><section class="card"><h2>Viagens de ${ano}</h2><p class="sub">Toque na viagem para ver os gastos.</p>${vs.map(v => `<details class="viagem"><summary><span>${P.esc(v.k)}</span>${v.tot ? `<b>${P.brl(v.tot)}</b>` : '<span class="pill warn">sem gasto lançado</span>'}</summary>${P.table(v.xs.filter(x => x.valor).sort((a, b) => b.valor - a.valor), [
            { h: "Item", f: x => P.esc(x.det) }, { h: "Tipo", f: x => P.esc(x.tipo) }, { h: "Valor", n: 1, f: x => P.brl(x.valor, 2) }], { empty: "Nenhum gasto lançado na planilha." })}</details>`).join("")}</section>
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
