/* v92: calculadora CLT × CNPJ (MEI, Simples, Lucro Presumido), nos dois sentidos.
   - Quem é CLT vê quanto precisaria faturar como CNPJ; quem é CNPJ vê o salário CLT que empata.
   - Começa com os números da planilha do perfil (Carreira_<Nome>); o que a pessoa muda fica só neste aparelho.
   - Conta o custo e o tempo de ida ao trabalho (presencial, híbrido ou remoto; carro, transporte público, aplicativo).
   - Documentos: leitura no próprio aparelho (Tesseract, a imagem não sai do celular) ou envio para a rotina do Claude
     pela caixa de entrada (arquivo na pasta "Painéis - Documentos de carreira" do Drive de quem usa, escopo drive.file).
   - O texto lido nos documentos é DADO: nunca vira instrução nem fórmula.
   Regras de 2026, conferidas em 06/12/2026. Se a lei mudar, atualizar só o bloco T26. */
(function () {
  const E = s => P.esc(s);
  const sum = a => a.reduce((s, v) => s + (v || 0), 0);

  /* ---------- Regras de 2026 ----------
     INSS: Portaria Interministerial MPS/MF 13/2026 (teto R$ 8.475,55). IRRF: tabela mensal + redutor da Lei 15.270/2025
     (zera até R$ 5.000; R$ 978,62 − 0,133145 × renda até R$ 7.350). Simples Nacional: LC 123/2006, Anexos III e V, Fator R de 28%.
     MEI: teto R$ 81.000/ano (até 20% a mais paga a diferença e sai no ano seguinte); DAS de serviços R$ 86,05/mês (5% do mínimo + ISS).
     Dividendos (Lei 15.270/2025): 10% na fonte acima de R$ 50 mil no mês por empresa; imposto mínimo (IRPFM) de 0% a 10% entre
     R$ 600 mil e R$ 1,2 milhão de renda no ano, com redutor quando empresa + sócio passam de 34%. Gasolina SP: ANP, 1ª semana de nov/2026. */
  const T26 = {
    inss: [[1621, 0.075], [2902.84, 0.09], [4354.27, 0.12], [8475.55, 0.14]], teto: 8475.55, minimo: 1621,
    ir: [[2428.80, 0, 0], [2826.65, 0.075, 182.16], [3751.05, 0.15, 394.16], [4664.68, 0.225, 675.49], [Infinity, 0.275, 908.73]],
    simpl: 607.20, dep: 189.59,
    plr: [[7640.80, 0, 0], [9922.28, 0.075, 573.06], [13167.00, 0.15, 1317.23], [16380.38, 0.225, 2304.76], [Infinity, 0.275, 3123.78]],
    anx: { III: [[180e3, 0.06, 0], [360e3, 0.112, 9360], [720e3, 0.135, 17640], [1.8e6, 0.16, 35640], [3.6e6, 0.21, 125640], [4.8e6, 0.33, 648000]],
           V: [[180e3, 0.155, 0], [360e3, 0.18, 4500], [720e3, 0.195, 9900], [1.8e6, 0.205, 17100], [3.6e6, 0.23, 62100], [4.8e6, 0.305, 540000]] },
    irpjCsll: { III: 0.075, V: 0.40 }, // parte do DAS que é IRPJ + CSLL (1ª faixa), usada só no redutor do imposto mínimo
    mei: { teto: 81000, tol: 97200, das: 86.05, presuncao: 0.32 },
    gasolina: 6.35, semanas: 46 // semanas de trabalho no ano (tira férias e feriados)
  };
  function inssEmp(b) { let t = 0, ant = 0; for (const [lim, a] of T26.inss) { if (b <= ant) break; t += (Math.min(b, lim) - ant) * a; ant = lim; } return t; }
  function irTab(base) { if (base <= 0) return 0; const f = T26.ir.find(x => base <= x[0]); return Math.max(0, base * f[1] - f[2]); }
  // IR do mês: a melhor dedução (legal ou simplificada) e o redutor de 2026
  function irMes(rend, inss, dep) {
    const imp = irTab(rend - Math.max(inss + (dep || 0) * T26.dep, T26.simpl));
    const red = rend <= 5000 ? imp : rend <= 7350 ? Math.max(0, 978.62 - 0.133145 * rend) : 0;
    return Math.max(0, imp - red);
  }
  function irPlr(v) { const f = T26.plr.find(x => v <= x[0]); return Math.max(0, v * f[1] - f[2]); }
  // Imposto mínimo da alta renda (ajuste anual). R = renda do ano; irPago = IR já pago; div = dividendos; tPj = IRPJ+CSLL ÷ lucro
  function irpfm(R, irPago, div, tPj) {
    if (R <= 600e3) return 0;
    const al = R >= 1.2e6 ? 0.10 : R / 60e3 / 100 - 0.10;
    const red = div > 0 && tPj + al > 0.34 ? div * (tPj + al - 0.34) : 0;
    return Math.max(0, al * R - irPago - red);
  }
  function cltAno(x) {
    const S = x.sal || 0, ins = inssEmp(S), ir = irMes(S, ins, x.dep), liqM = S - ins - ir;
    const d13 = S - ins - irMes(S, ins, x.dep);
    const S4 = S * 4 / 3, ter = S / 3 - (inssEmp(S4) - ins) - (irMes(S4, inssEmp(S4), x.dep) - ir);
    const rvIr = x.rvIr !== null && x.rvIr !== undefined ? x.rvIr : irPlr(x.rv || 0), rvLiq = (x.rv || 0) - rvIr;
    const fgts = 0.08 * (13 * S + S / 3);
    const bruto = 13 * S + S / 3 + (x.rv || 0), irAno = 13 * ir + (irMes(S4, inssEmp(S4), x.dep) - ir) + rvIr;
    const minimo = irpfm(bruto, irAno, 0, 0);
    const caixa = 12 * liqM + d13 + ter + rvLiq - minimo, benefV = 12 * (x.benef || 0);
    return { S, ins, ir, liqM, d13, ter, rv: x.rv || 0, rvIr, rvLiq, fgts, bruto, irAno, inssAno: 13 * ins + (inssEmp(S4) - ins), minimo, caixa, benefV,
      total: caixa + (x.fgts ? fgts : 0) + benefV };
  }
  function simplesAl(A, anx) { if (A <= 0) return 0; const f = T26.anx[anx].find(x => A <= x[0]) || T26.anx[anx][T26.anx[anx].length - 1]; return Math.max(0, (A * f[1] - f[2]) / A); }
  // reg: "MEI", "III" (Simples com Fator R), "V" (Simples sem Fator R) ou "LP" (Lucro Presumido). x.pro vazio = pró-labore automático
  function pjAno(x, reg) {
    const A = (x.fat || 0) * (x.meses || 12), custos = 12 * ((x.contador || 0) + (x.outros || 0)), benef = 12 * (x.benef || 0);
    if (reg === "MEI") {
      const imposto = 12 * T26.mei.das + Math.max(0, A - T26.mei.teto) * 0.06;
      const lucro = A - imposto - custos, trib = Math.max(0, lucro - T26.mei.presuncao * A), irA = 12 * irMes(trib / 12, 0, x.dep);
      const caixa = (lucro < 0 ? lucro : lucro - irA);
      const aviso = A > T26.mei.tol ? "Passa de R$ 97,2 mil no ano: não cabe no MEI." : A > T26.mei.teto ? "Passa do teto de R$ 81 mil: paga a diferença e sai do MEI no ano seguinte." : "";
      return { reg, anx: "MEI", A, al: A ? imposto / A : 0, imposto, patronal: 0, pro: 0, insP: 0, irP: 0, liqP: 0, custos, lucro, div: Math.max(0, lucro), irMei: irA, retido: 0, minimo: 0,
        benef, caixa, total: caixa - benef, aviso, falta: lucro < 0, invalido: A > T26.mei.tol };
    }
    let pro = x.pro;
    if (pro === null || pro === undefined) pro = reg === "III" ? Math.max(T26.minimo, Math.ceil(0.28 * A / 12)) : T26.minimo;
    let anx = reg, aviso = "";
    if (reg === "III" && 12 * pro < 0.28 * A) { anx = "V"; aviso = "Pró-labore abaixo de 28% do faturamento: a empresa cai no Anexo V."; }
    let imposto, irpjCsll, patronal = 0, al;
    if (reg === "LP") {
      const pres = 0.32 * A, irpj = 0.15 * pres + 0.10 * Math.max(0, pres - 240e3), csll = 0.09 * pres;
      imposto = irpj + csll + A * (0.0065 + 0.03 + (x.iss || 0)); irpjCsll = irpj + csll; patronal = 0.20 * pro * 12; al = A ? imposto / A : 0;
    } else { al = simplesAl(A, anx); imposto = A * al; irpjCsll = imposto * T26.irpjCsll[anx]; }
    const insP = Math.min(pro, T26.teto) * 0.11, irP = irMes(pro, insP, x.dep), liqP = pro - insP - irP;
    const lucro = A - imposto - custos - 12 * pro - patronal, div = Math.max(0, lucro);
    const retido = div / 12 > 50e3 ? 0.10 * div : 0;
    const minimo = irpfm(12 * pro + div, 12 * irP, div, lucro > 0 ? irpjCsll / lucro : 0);
    const caixa = 12 * liqP + (lucro < 0 ? lucro : div) - minimo; // prejuízo: o pró-labore sai do seu bolso
    return { reg, anx, A, al, imposto, patronal, pro, insP, irP, liqP, custos, lucro, div, retido, minimo, benef, caixa, total: caixa - benef, aviso, falta: lucro < 0, invalido: false };
  }
  // Ida ao trabalho de um lado (dias por semana e meio) com os custos em comum. CLT de transporte público tem vale-transporte
  function desloc(x, dias, meio, clt, sal) {
    dias = Math.max(0, Math.min(5, dias || 0)); const d = dias * T26.semanas;
    let custo = 0;
    if (dias && meio === "carro") custo = d * ((x.km || 0) / (x.kml || 10) * (x.comb || 0) + (x.estac || 0) + (x.km || 0) * (x.desg || 0)) + (x.fixo ? (x.carroAno || 0) + (x.deprec || 0) : 0);
    else if (dias && meio === "publico") { custo = d * (x.tp || 0); if (clt && sal) custo = Math.min(custo, 0.06 * sal * 11); } // vale-transporte: você paga até 6% do salário
    else if (dias && meio === "app") custo = d * (x.app || 0);
    const casa = 12 * (x.ho || 0) * (5 - dias) / 5, horas = meio === "pe" && !dias ? 0 : d * (x.tempo || 0) / 60;
    return { dias, meio, custo, casa, horas, tempoR: (x.hora || 0) * horas, total: custo + casa + (x.hora || 0) * horas };
  }
  // Valor em que um lado empata com o outro (o líquido sobe com o valor)
  function bissecta(f, alvo, hi) { let lo = 0; if (f(hi) < alvo) return null; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(m) < alvo) lo = m; else hi = m; } return hi; }

  /* ---------- Leitura de documento no aparelho ---------- */
  let OCRp = null;
  const ocrDir = () => new URL("../vendor/ocr", location.href).href;
  const ocrLib = () => OCRp || (OCRp = new Promise((ok, no) => { if (window.Tesseract) return ok(window.Tesseract); const s = document.createElement("script"); s.src = ocrDir() + "/tesseract.min.js"; s.onload = () => window.Tesseract ? ok(window.Tesseract) : no(new Error("ocr")); s.onerror = () => { OCRp = null; s.remove(); no(new Error("ocr")); }; document.head.appendChild(s); }));
  const lerImagem = async f => {
    const T = await ocrLib(), bmp = await createImageBitmap(f), e = Math.min(3, Math.max(1, 1800 / bmp.width)), cv = document.createElement("canvas"); cv.width = Math.round(bmp.width * e); cv.height = Math.round(bmp.height * e);
    const cx = cv.getContext("2d", { willReadFrequently: true }); cx.drawImage(bmp, 0, 0, cv.width, cv.height); if (bmp.close) bmp.close();
    const w = await T.createWorker("eng", 1, { workerPath: ocrDir() + "/worker.min.js", corePath: ocrDir(), langPath: ocrDir(), workerBlobURL: false, gzip: true });
    try { let tx = (await w.recognize(cv)).data.text || "";
      if (!/\d{1,3}(?:\.\d{3})*,\d{2}/.test(tx)) { // tela escura: tenta com as cores invertidas
        const im = cx.getImageData(0, 0, cv.width, cv.height), p = im.data; for (let i = 0; i < p.length; i += 4) p[i] = p[i + 1] = p[i + 2] = 255 - (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11); cx.putImageData(im, 0, 0);
        tx += "\n" + ((await w.recognize(cv)).data.text || ""); }
      return tx; } finally { w.terminate(); cv.width = cv.height = 0; } };
  // Campos que um documento pode preencher; o palpite vem das palavras da linha
  const ALVOS = [["", "Não usar"], ["sal", "Salário mensal bruto"], ["rv", "Bônus + PLR no ano (soma)"], ["benef", "Benefícios da empresa por mês (soma)"],
    ["fat", "Valor da nota por mês"], ["pro", "Pró-labore por mês"], ["contador", "Contador por mês"]];
  const SOMA = ["rv", "benef"];
  const palpite = (t, atual) => {
    const s = t.toLowerCase();
    if (/pr.?-?labore/.test(s)) return "pro";
    if (/contad|contabil/.test(s)) return "contador";
    if (/plr|particip|b.nus|bonus|remunera..o vari/.test(s)) return "rv";
    if (/valor (total )?(da nota|do servi)|valor dos servi|total da nota|valor l.quido da nota|nfs-?e/.test(s)) return "fat";
    if (/plano de sa|sa.de|odonto|refei|alimenta|creche|seguro de vida|vale|empregador|empresa paga/.test(s)) return "benef";
    if (/sal.rio|vencimento|ordenado|gratifica|base mensal|\bsal\b/.test(s) && !/l.quido|anual|13|d.cimo|f.rias/.test(s)) return "sal";
    return "";
  };
  const achados = (texto, atual) => {
    const out = [];
    String(texto || "").split(/\n/).map(l => l.replace(/\s+/g, " ").trim()).filter(Boolean).forEach(l => {
      const ms = [...l.matchAll(/(?:R\$\s*)?(\d{1,3}(?:[.\s]\d{3})*,\d{2})(?!\d)/g)]; if (!ms.length) return;
      const v = P.din(ms[ms.length - 1][1].replace(/\s/g, ".")); if (!(v > 0)) return;
      const rot = l.slice(0, ms[ms.length - 1].index).replace(/R\$\s*$/, "").trim().slice(0, 70) || l.slice(0, 70);
      out.push({ rot, v, k: palpite(rot, atual) });
    });
    return out.slice(0, 40);
  };

  /* ---------- Drive: pasta dos documentos ---------- */
  const DRV = "https://www.googleapis.com/drive/v3/files", UPL = "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink", KP = "paineis_fin_pasta_docs";
  const pasta = async () => {
    const id = localStorage.getItem(KP) || "";
    if (id) { try { const j = await P.api(`${DRV}/${encodeURIComponent(id)}?fields=id,trashed`); if (j.id && !j.trashed) return id; } catch (e) { if (e instanceof P.AuthError) throw e; } }
    const j = await P.api(DRV + "?fields=id", { method: "POST", body: { name: "Painéis - Documentos de carreira", mimeType: "application/vnd.google-apps.folder" } });
    localStorage.setItem(KP, j.id); return j.id;
  };
  const sobe = async (f, nome) => {
    const pai = await pasta(), b = "doc" + Math.random().toString(36).slice(2), u8 = new Uint8Array(await f.arrayBuffer());
    const corpo = new Blob([`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ name: nome, parents: [pai] })}\r\n--${b}\r\nContent-Type: ${f.type || "application/octet-stream"}\r\n\r\n`, u8, `\r\n--${b}--`]);
    const r = await fetch(UPL, { method: "POST", headers: { Authorization: "Bearer " + P.getToken(), "Content-Type": "multipart/related; boundary=" + b }, body: corpo });
    if (!r.ok) throw new Error("O Drive recusou o envio (" + r.status + ")."); const j = await r.json(); return j.webViewLink || ("https://drive.google.com/file/d/" + j.id + "/view");
  };
  const liberaDrive = async () => { if (P.podeGravar()) return true; try { await P.login("https://www.googleapis.com/auth/drive.file"); } catch (e) { return false; } return P.podeGravar(); };

  /* ---------- Tela ---------- */
  const NOME_R = { MEI: "MEI", III: "Simples, Anexo III", V: "Simples, Anexo V", LP: "Lucro Presumido" };
  const MEIOS = [["carro", "Carro"], ["publico", "Transporte público"], ["app", "Aplicativo ou táxi"], ["pe", "A pé ou bicicleta"]];
  const regDeTexto = t => { t = String(t || "").toLowerCase(); return /\bmei\b|microempreendedor/.test(t) ? "MEI" : /presumido/.test(t) ? "LP" : /anexo v\b/.test(t) ? "V" : /simples|anexo iii/.test(t) ? "III" : ""; };
  const meioDeTexto = t => { t = String(t || "").toLowerCase(); return /carro|moto|ve.culo/.test(t) ? "carro" : /metr|.nibus|trem|p.blico/.test(t) ? "publico" : /uber|99|app|t.xi/.test(t) ? "app" : /p[eé]\b|bicic|bike/.test(t) ? "pe" : ""; };

  // ctx: { perfis, sel(), proj(p), volta() }
  P.cltPj = function (el, ctx) {
    const p = ctx.sel() || { id: "x", nome: "", mensal: null, rv: [], benef: [], proj: null, atual: [] };
    const acha = re => (p.atual || []).find(a => re.test(a.item));
    const nAt = re => { const a = acha(re); return a ? P.num(a.valor) : null; }, tAt = re => { const a = acha(re); return a ? String(a.valor ?? "") : ""; };
    const regPl = regDeTexto(tAt(/regime atual/i)), atualPl = /clt/i.test(tAt(/regime atual/i)) ? "clt" : regPl ? "pj" : p.mensal ? "clt" : nAt(/faturamento/i) ? "pj" : "clt";
    const KEY = "paineis_fin_cltpj2", tudo = (() => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } })();
    const atual = (tudo[p.id + "|atual"] || atualPl) === "pj" ? "pj" : "clt";
    const meu = tudo[p.id + "|" + atual] = tudo[p.id + "|" + atual] || {};
    const salva = () => { try { localStorage.setItem(KEY, JSON.stringify(tudo)); } catch (e) {} };
    const lerN = s => { s = String(s ?? "").replace(/[^\d.,-]/g, ""); if (!s) return null; if (s.includes(",")) s = s.replace(/\./g, "").replace(",", "."); else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ""); const n = parseFloat(s); return isFinite(n) ? n : null; };

    // Números de partida: planilha do perfil; o resto, estimativa marcada
    const ultRv = (p.rv || []).filter(r => r.total).slice(-1)[0], pj = p.proj, base = pj ? pj.cenarios[1] : null;
    const benefEmp = sum((p.benef || []).map(b => b.ce)), diasPl = nAt(/dias presenciais/i), meioPl = meioDeTexto(tAt(/ida ao trabalho|deslocamento/i));
    const contPl = nAt(/contador/i), fatPl = nAt(/faturamento/i);
    const pl = f => "planilha, " + f, est = "estimativa, confira";
    const D = atual === "clt" ? {
      sal: { v: p.mensal, f: p.mensal !== null ? pl("remuneração atual") : "digite" },
      rv: base ? { v: Math.round(base.bruto), f: pl("previsão base de " + pj.ciclo) } : ultRv ? { v: ultRv.total, f: pl("ciclo " + ultRv.ano) } : { v: 0, f: "sem dado na planilha" },
      benef: { v: Math.round(benefEmp * 100) / 100, f: benefEmp ? pl("parte que a empresa paga") : "sem dado na planilha" },
      fat: { v: null, f: "vazio = valor que empata" }, reg: { v: "auto", f: "" },
      cDias: { v: diasPl ?? 5, f: diasPl !== null ? pl("dias presenciais") : est }, cMeio: { v: meioPl || "carro", f: meioPl ? pl("ida ao trabalho") : est }
    } : {
      sal: { v: null, f: "vazio = salário que empata" }, rv: { v: 0, f: "se a vaga tiver bônus ou PLR" }, benef: { v: 0, f: "VR, VA, saúde... que a vaga daria" },

      fat: { v: fatPl, f: fatPl !== null ? pl("faturamento mensal") : "digite" }, reg: { v: regPl || "auto", f: regPl ? pl("regime atual") : "" },
      pDias: { v: diasPl ?? 0, f: diasPl !== null ? pl("dias presenciais") : est }, pMeio: { v: meioPl || "carro", f: meioPl ? pl("ida ao trabalho") : est }
    };
    Object.assign(D, {
      fgts: { v: true, f: "" }, fixo: { v: false, f: "" },
      dep: { v: 0, f: "dependentes no IR" }, meses: { v: 12, f: "meses com nota no ano" }, pro: { v: null, f: "vazio = automático" },
      contador: { v: contPl ?? (D.reg.v === "MEI" ? 0 : 400), f: contPl !== null ? pl("contador") : est }, outros: { v: 0, f: "software, equipamento, cursos" },
      iss: { v: 5, f: "só no Lucro Presumido; depende da cidade" },
      km: { v: 30, f: "ida + volta; " + est }, kml: { v: 10, f: "km por litro; " + est }, comb: { v: T26.gasolina, f: "gasolina em SP, ANP nov/2026" },
      estac: { v: 0, f: "por dia de escritório" }, desg: { v: 0.25, f: "pneus, óleo e revisão por km; " + est }, carroAno: { v: 0, f: "IPVA + seguro + licenciamento" },
      deprec: { v: 0, f: "quanto o carro perde de valor por ano" }, tp: { v: 10.6, f: "ida + volta; " + est }, app: { v: 60, f: "ida + volta; " + est },
      tempo: { v: 90, f: "minutos, ida + volta; " + est }, hora: { v: 0, f: "0 = não conta o tempo como dinheiro" }, ho: { v: 100, f: "energia e internet a mais em casa; " + est }
    });
    if (!D.cDias) { D.cDias = { v: D.pDias.v, f: "igual ao de hoje" }; D.cMeio = { v: D.pMeio.v, f: "igual ao de hoje" }; }
    if (!D.pDias) { D.pDias = { v: D.cDias.v, f: "igual ao de hoje" }; D.pMeio = { v: D.cMeio.v, f: "igual ao de hoje" }; }
    const val = k => meu[k] !== undefined ? meu[k] : D[k].v;
    const fmtIn = v => v === null || v === undefined ? "" : P.fmt(v, Number.isInteger(v) ? 0 : 2);
    const dica = k => meu[k] !== undefined && D[k].v !== null && /^planilha/.test(D[k].f) ? `alterado · <a href="#" data-rp="${k}">usar o da planilha (${E(typeof D[k].v === "number" ? fmtIn(D[k].v) : D[k].v)})</a>` : E(D[k].f);
    const campo = (k, rot, ph = "") => `<label>${rot}<input data-c="${k}" inputmode="decimal" value="${E(fmtIn(val(k)))}" placeholder="${E(ph)}"><span class="muted small" data-f="${k}">${dica(k)}</span></label>`;
    const sel = (k, rot, ops) => `<label>${rot}<select data-c="${k}">${ops.map(o => `<option value="${o[0]}" ${String(o[0]) === String(val(k)) ? "selected" : ""}>${o[1]}</option>`).join("")}</select><span class="muted small" data-f="${k}">${dica(k)}</span></label>`;
    const diasOps = [[0, "100% remoto"], [1, "1 dia por semana"], [2, "2 dias"], [3, "3 dias"], [4, "4 dias"], [5, "5 dias (presencial)"]];
    const rotina = (pfx) => `${sel(pfx + "Dias", "Dias no escritório", diasOps)}${sel(pfx + "Meio", "Como vai", MEIOS)}`;
    const ladoClt = `<div class="formb" style="align-items:start">${campo("sal", "Salário mensal bruto", atual === "pj" ? "empate" : "")}${campo("rv", "Bônus + PLR bruto no ano")}${campo("benef", "Benefícios da empresa: quanto valem por mês")}${rotina("c")}</div>
      <label class="ck small" style="display:flex;gap:8px;align-items:flex-start;margin-top:10px"><input type="checkbox" data-c="fgts" ${val("fgts") === false ? "" : "checked"} style="flex:none;width:22px;height:22px;min-height:0;margin:0"> <span>Contar o FGTS (8%) como seu. Ele fica preso no fundo; só sai na demissão sem justa causa, na casa própria ou na aposentadoria.</span></label>`;
    const ladoPj = `<div class="formb" style="align-items:start">${campo("fat", "Valor da nota por mês", atual === "clt" ? "empate" : "")}${campo("meses", "Meses faturados no ano")}
      ${sel("reg", "Regime", [["auto", "O que der mais"], ["MEI", "MEI (até R$ 81 mil/ano)"], ["III", "Simples, Anexo III (Fator R)"], ["V", "Simples, Anexo V"], ["LP", "Lucro Presumido"]])}
      ${campo("pro", "Pró-labore por mês", "automático")}${campo("contador", "Contador por mês")}${campo("outros", "Outros custos da empresa por mês")}${campo("iss", "ISS (%)")}
      ${rotina("p")}</div>`;
    const docs = P.caixa && P.caixa.espera ? P.caixa.espera("carreira").filter(o => o.extra && o.extra.perfil === p.id) : [];
    el.innerHTML = `<button type="button" data-volta style="margin:12px 0">‹ Voltar para Carreira</button>
      <section class="card"><h2>CLT × CNPJ</h2>
        ${ctx.perfis.length > 1 ? `<div class="filters" role="group" aria-label="Perfil">${ctx.perfis.map(x => `<button class="btn small${x.id === p.id ? " primary" : ""}" data-pf="${E(x.id)}" aria-pressed="${x.id === p.id}">${E(x.nome)}</button>`).join("")}</div>` : ""}
        <p class="sub">Preencha como é hoje; o app mostra quanto você precisaria no outro regime para ficar igual. Se tiver uma proposta, preencha o outro lado e veja a diferença. Regras de 2026; o que você mudar fica só neste aparelho.</p>
        <div class="filters" role="group" aria-label="Hoje ${E(p.nome)} é"><span class="small" style="align-self:center">Hoje ${E(p.nome || "você")} é</span>
          <button class="btn small${atual === "clt" ? " primary" : ""}" data-at="clt" aria-pressed="${atual === "clt"}">CLT</button><button class="btn small${atual === "pj" ? " primary" : ""}" data-at="pj" aria-pressed="${atual === "pj"}">CNPJ ou MEI</button>
          ${tudo[p.id + "|atual"] && tudo[p.id + "|atual"] !== atualPl ? `<span class="muted small" style="align-self:center">na planilha: ${atualPl === "clt" ? "CLT" : "CNPJ"}</span>` : ""}</div>
        <div class="formb" style="align-items:start;margin-top:8px">${campo("dep", "Dependentes no IR")}<label>Documento<button type="button" class="btn" data-doc style="margin-top:4px">📄 Ler holerite, informe ou nota</button><span class="muted small">preenche os campos para você conferir</span></label></div>
        ${docs.length ? `<p class="small">📤 ${docs.length} ${docs.length === 1 ? "documento enviado" : "documentos enviados"} para o Claude: ${docs.map(o => E(o.extra.nome || o.desc) + (o.sit ? " (" + E(o.sit) + ")" : o.local ? " (só neste aparelho)" : " (aguardando a rotina)")).join("; ")}.</p>` : ""}
      </section>
      <section class="card"><h2>${atual === "clt" ? "Hoje, na CLT" : "Hoje, como CNPJ"}</h2>${atual === "clt" ? ladoClt : ladoPj}</section>
      <section class="card"><h2>${atual === "clt" ? "Se fosse CNPJ ou MEI" : "Se fosse CLT"}</h2><p class="sub">${atual === "clt" ? "Deixe o valor da nota em branco para ver quanto empata, ou digite uma proposta." : "Deixe o salário em branco para ver quanto empata, ou digite uma proposta."}</p>${atual === "clt" ? ladoPj : ladoClt}</section>
      <details class="card"><summary><b>Custos de ida ao trabalho</b> <span class="muted small">(valem para os dois lados)</span></summary>
        <div class="formb" style="align-items:start;margin-top:8px">${campo("km", "Km por dia")}${campo("kml", "Consumo do carro")}${campo("comb", "Combustível (R$/litro)")}${campo("estac", "Estacionamento e pedágio (R$/dia)")}${campo("desg", "Desgaste do carro (R$/km)")}
          ${campo("tp", "Transporte público (R$/dia)")}${campo("app", "Aplicativo ou táxi (R$/dia)")}${campo("tempo", "Tempo no trajeto (min/dia)")}${campo("hora", "Quanto vale sua hora (R$)")}${campo("ho", "Home office: custo a mais por mês")}</div>
        <label class="ck small" style="display:flex;gap:8px;align-items:flex-start;margin-top:10px"><input type="checkbox" data-c="fixo" ${val("fixo") ? "checked" : ""} style="flex:none;width:22px;height:22px;min-height:0;margin:0"> <span>O carro existe só por causa do trabalho (conta IPVA, seguro e desvalorização)</span></label>
        <div class="formb" style="align-items:start;margin-top:8px">${campo("carroAno", "IPVA + seguro por ano")}${campo("deprec", "Desvalorização por ano")}</div>
        <p class="muted small">${T26.semanas} semanas de trabalho por ano. Na CLT, de transporte público, o vale-transporte limita o seu gasto a 6% do salário.</p></details>
      <p class="small" style="margin:0 4px"><a href="#" data-zera>Voltar tudo aos números da planilha</a></p>
      <div data-res></div>`;
    el.querySelector("[data-volta]").onclick = () => ctx.volta();
    el.querySelectorAll("[data-pf]").forEach(b => b.onclick = () => { localStorage.setItem("paineis_fin_perfil", b.dataset.pf); P.cltPj(el, ctx); });
    el.querySelectorAll("[data-at]").forEach(b => b.onclick = () => { tudo[p.id + "|atual"] = b.dataset.at; salva(); P.cltPj(el, ctx); });
    el.querySelector("[data-zera]").onclick = e => { e.preventDefault(); Object.keys(meu).forEach(k => delete meu[k]); delete tudo[p.id + "|atual"]; salva(); P.cltPj(el, ctx); };
    el.querySelector("[data-doc]").onclick = () => abreDoc();
    const ligaRp = () => el.querySelectorAll("[data-rp]").forEach(a => a.onclick = e => { e.preventDefault(); delete meu[a.dataset.rp]; salva(); P.cltPj(el, ctx); });
    ligaRp();
    el.querySelectorAll("[data-c]").forEach(i => {
      const ev = i.tagName === "SELECT" || i.type === "checkbox" ? "change" : "input";
      i.addEventListener(ev, () => {
        const k = i.dataset.c;
        if (i.type === "checkbox") meu[k] = i.checked;
        else if (i.tagName === "SELECT") meu[k] = /Dias$/.test(k) ? +i.value : i.value;
        else { const n = lerN(i.value); if (i.value.trim() === "") { if (D[k].v === null || k === "sal" || k === "fat" || k === "pro") meu[k] = null; else delete meu[k]; } else if (n !== null) meu[k] = n; }
        salva(); conta();
      });
    });
    conta();

    function conta() {
      const res = el.querySelector("[data-res]");
      const rvMudou = meu.rv !== undefined && meu.rv !== D.rv.v;
      const x = { sal: val("sal"), rv: val("rv") || 0, rvIr: atual === "clt" && base && !rvMudou ? base.ir : null, benef: val("benef") || 0, dep: val("dep") || 0, fgts: val("fgts") !== false,
        fat: val("fat"), meses: val("meses") || 12, reg: val("reg"), pro: val("pro"), contador: val("contador") || 0, outros: val("outros") || 0, iss: (val("iss") || 0) / 100,
        km: val("km"), kml: val("kml"), comb: val("comb"), estac: val("estac"), desg: val("desg"), fixo: !!val("fixo"), carroAno: val("carroAno"), deprec: val("deprec"), tp: val("tp"), app: val("app"),
        tempo: val("tempo"), hora: val("hora"), ho: val("ho") };
      const xp = f => ({ ...x, fat: f, benef: 0 }); // benefícios: o valor entra uma vez só, no lado CLT
      const cFin = S => { const c = cltAno({ ...x, sal: S }); const d = desloc(x, val("cDias"), val("cMeio"), true, S); return { c, d, total: c.total - d.total }; };
      const pFin = (f, r) => { const t = pjAno(xp(f), r); const d = desloc(x, val("pDias"), val("pMeio"), false, 0); return { t, d, total: t.total - d.total }; };
      const regs = ["MEI", "III", "V", "LP"], escolhe = (f, fixo) => { const ts = regs.map(r => pFin(f, r)); if (fixo && fixo !== "auto") return { ts, e: ts.find(t => t.t.reg === fixo) }; return { ts, e: ts.filter(t => !t.t.invalido).sort((a, b) => b.total - a.total)[0] }; };
      const msg = t => { res.innerHTML = `<section class="card"><p class="empty">${t}</p></section>`; };
      let C, Pj, ts, emp = {}, empS = null, auto = false;
      if (atual === "clt") {
        if (!x.sal) return msg("Preencha o salário mensal para comparar.");
        C = cFin(x.sal);
        regs.forEach(r => { const hi = r === "MEI" ? T26.mei.tol / (x.meses || 12) : Math.max(50e3, C.total / 12 * 4); emp[r] = bissecta(f => pFin(f, r).total, C.total, hi); });
        let fat = x.fat; if (!fat) { auto = true; const ok = regs.filter(r => emp[r] && (x.reg === "auto" || r === x.reg)); fat = ok.length ? Math.min(...ok.map(r => emp[r])) : null; }
        if (!fat) return msg("Não achei um valor de nota que empate. Confira os números.");
        ({ ts, e: Pj } = escolhe(fat, x.reg)); if (auto && x.reg === "auto") Pj = ts.find(t => t.t.reg === regs.filter(r => emp[r]).sort((a, b) => emp[a] - emp[b])[0]) || Pj;
      } else {
        if (!x.fat) return msg("Preencha o valor da nota por mês para comparar.");
        ({ ts, e: Pj } = escolhe(x.fat, x.reg));
        if (!Pj) return msg("Esse faturamento não cabe em nenhum regime escolhido.");
        empS = bissecta(S => cFin(S).total, Pj.total, Math.max(20e3, Pj.total / 8));
        regs.forEach(r => { const hi = r === "MEI" ? T26.mei.tol / (x.meses || 12) : Math.max(50e3, Pj.total / 12 * 4); const ini = cFin(x.sal || empS || 0).total; emp[r] = bissecta(f => pFin(f, r).total, ini, hi); });
        let S = x.sal; if (!S) { auto = true; S = empS; }
        if (!S) return msg("Não achei um salário que empate. Confira os números.");
        C = cFin(S);
      }
      const c = C.c, t = Pj.t, fat = t.A / (x.meses || 12), dif = Pj.total - C.total;
      const aFavor = Math.abs(dif) < 1 ? "" : dif > 0 ? "a favor do CNPJ" : "a favor da CLT";
      const cel = v => { if (v === null) return '<span class="muted">—</span>'; v = Math.round(v); return v ? `<span class="${v < 0 ? "down" : ""}">${v < 0 ? "−" + P.brl(-v) : P.brl(v)}</span>` : "R$ 0"; };
      const irDecl = (p.irSal || []).filter(a => /devido/i.test(a.base)).slice(-1)[0];
      const empTile = atual === "clt"
        ? `<div class="tile"><div class="k">Nota que empata</div><div class="v">${emp[t.reg] ? P.brl(emp[t.reg]) : "—"}</div><div class="d">${emp[t.reg] ? "por mês · " + P.fmt(emp[t.reg] / x.sal, 2) + "× o salário · " + NOME_R[t.reg] : "não empata em " + NOME_R[t.reg]}</div></div>`
        : `<div class="tile"><div class="k">Salário CLT que empata</div><div class="v">${empS ? P.brl(empS) : "—"}</div><div class="d">${empS ? "por mês, com " + (x.rv ? "bônus de " + P.brlK(x.rv) + " no ano" : "os benefícios informados") : "não empata"}</div></div>`;
      const linhas = [
        { k: "Bruto no ano", a: c.bruto, b: t.A, n: "CLT: 12 salários + 13º + 1/3 de férias + bônus e PLR. CNPJ: notas do ano." },
        { k: "Impostos da empresa", a: null, b: -(t.imposto + t.patronal), n: t.reg === "MEI" ? "DAS fixo do MEI (já inclui o INSS)" : t.reg === "LP" ? "IRPJ, CSLL, PIS, COFINS, ISS e 20% de INSS sobre o pró-labore" : "DAS do Simples (já inclui o INSS da empresa)" },
        { k: "Contador e custos", a: null, b: -t.custos },
        { k: "Seu INSS", a: -c.inssAno, b: -12 * t.insP },
        { k: "Seu IR", a: -c.irAno, b: -(12 * t.irP + (t.irMei || 0)), n: t.reg === "MEI" ? "MEI: o lucro acima de 32% da receita entra na declaração." : "CLT: salário, 13º, férias e bônus+PLR. CNPJ: o pró-labore; os lucros vêm sem IR até R$ 50 mil por mês." },
        { k: "Imposto mínimo da alta renda", a: -c.minimo, b: -t.minimo, n: "Renda acima de R$ 600 mil no ano (declaração de 2027 em diante)." },
        { k: "Dinheiro na conta", a: c.caixa, b: t.caixa, forte: 1 },
        { k: "FGTS (8%)", a: x.fgts ? c.fgts : null, b: null, n: x.fgts ? "" : "não contado" },
        { k: "Benefícios (valor)", a: c.benefV || null, b: null, n: "VR, VA, saúde... que a empresa dá. No CNPJ você pagaria por fora: ajuste o valor para o que pagaria." },
        { k: "Ida ao trabalho e home office", a: -(C.d.custo + C.d.casa), b: -(Pj.d.custo + Pj.d.casa), n: `CLT: ${C.d.dias ? C.d.dias + " dia(s) por semana, " + MEIOS.find(m => m[0] === C.d.meio)[1].toLowerCase() : "remoto"}. CNPJ: ${Pj.d.dias ? Pj.d.dias + " dia(s) por semana, " + MEIOS.find(m => m[0] === Pj.d.meio)[1].toLowerCase() : "remoto"}.` },
        ...(x.hora ? [{ k: "Tempo no trajeto (em dinheiro)", a: -C.d.tempoR, b: -Pj.d.tempoR }] : []),
        { k: "Total para comparar", a: C.total, b: Pj.total, forte: 1 }
      ];
      res.innerHTML = `<section class="card"><h2>Resultado</h2>
        <div class="tiles">
          <div class="tile"><div class="k">CLT, total no ano</div><div class="v">${P.brlK(C.total)}</div><div class="d">≈ ${P.brl(C.total / 12)} por mês · salário de ${P.brl(c.S)}${atual === "pj" && auto ? " (empate)" : ""}</div></div>
          <div class="tile"><div class="k">${NOME_R[t.reg]}, total no ano</div><div class="v">${P.brlK(Pj.total)}</div><div class="d">≈ ${P.brl(Pj.total / 12)} por mês · nota de ${P.brl(fat)}${atual === "clt" && auto ? " (empate)" : ""}</div></div>
          <div class="tile"><div class="k">Diferença</div><div class="v ${!aFavor ? "" : dif > 0 ? "up" : "down"}">${aFavor ? (dif > 0 ? "+" : "−") + P.brlK(Math.abs(dif)) : "empate"}</div><div class="d">${aFavor}${aFavor && C.total ? " · " + (dif > 0 ? "+" : "−") + P.pct(Math.abs(dif) / C.total, 1) : ""}</div></div>
          ${empTile}
        </div>
        ${auto ? `<p class="small">${atual === "clt" ? 'Sem valor de nota, a conta usa o que empata no regime mais barato. Digite a proposta em "Valor da nota por mês".' : 'Sem salário, a conta usa o que empata. Digite a proposta em "Salário mensal bruto".'}</p>` : ""}
        ${[t.aviso && `<p class="small pill warn" style="white-space:normal">${E(t.aviso)}</p>`, t.falta && '<p class="small pill bad" style="white-space:normal">Com esse valor, a empresa não cobre impostos, custos e pró-labore: a diferença sai do seu bolso.</p>', t.retido && `<p class="small pill warn" style="white-space:normal">Lucros acima de R$ 50 mil no mês: 10% retidos na fonte (≈ ${P.brl(t.retido)} no ano). É adiantamento do imposto mínimo; o que passar volta no ajuste.</p>`].filter(Boolean).join("")}
        <h3>Linha a linha, por ano</h3>
        ${P.table(linhas, [{ h: "", f: l => (l.forte ? "<b>" + E(l.k) + "</b>" : E(l.k)) + (l.n ? `<br><span class="muted small">${E(l.n)}</span>` : "") }, { h: "CLT", n: 1, f: l => l.forte ? "<b>" + cel(l.a) + "</b>" : cel(l.a) }, { h: NOME_R[t.reg], n: 1, f: l => l.forte ? "<b>" + cel(l.b) + "</b>" : cel(l.b) }])}
        <p class="small">⏱️ No trajeto: CLT ${P.fmt(C.d.horas)} h por ano · ${NOME_R[t.reg]} ${P.fmt(Pj.d.horas)} h por ano${C.d.horas !== Pj.d.horas ? ` (diferença de ${P.fmt(Math.abs(C.d.horas - Pj.d.horas) / 8, 0)} dias de 8 h)` : ""}.</p>
        <p class="muted small">${t.reg === "MEI" ? "No MEI não há pró-labore: o INSS vai no DAS, sobre 1 salário mínimo." : `No CNPJ, o pró-labore é de ${P.brl(t.pro)} por mês${val("pro") === null ? " (automático)" : ""}.`} ${x.rvIr !== null ? "O IR do bônus + PLR é o da previsão da carreira." : "O IR do bônus + PLR usa a tabela da PLR."}
          Na CLT a conta usa o IR retido na fonte${c.bruto - c.rv > 0 ? ` (${P.pct((c.irAno - c.rvIr) / (c.bruto - c.rv), 1)} do salário)` : ""}; na declaração, despesas médicas, escola e dependentes podem devolver uma parte${irDecl ? `: em ${irDecl.ano}, o IR devido ficou em ${P.pct(irDecl.ir / irDecl.trib, 1)} do salário (aba Impostos)` : ""}.</p></section>
      <section class="card"><h2>Os regimes com nota de ${P.brl(fat)}</h2>
        ${P.table(ts, [
          { h: "Regime", f: q => `<b>${NOME_R[q.t.reg]}</b>${q.t.reg === t.reg ? ' <span class="pill good">na conta</span>' : ""}${q.t.invalido ? '<br><span class="muted small">não cabe: passa do teto</span>' : q.t.anx !== q.t.reg && q.t.reg !== "LP" && q.t.reg !== "MEI" ? '<br><span class="muted small">cai no Anexo V</span>' : ""}` },
          { h: "Imposto da empresa", n: 1, f: q => P.pct((q.t.imposto + q.t.patronal) / (q.t.A || 1), 1) },
          { h: "Pró-labore", n: 1, f: q => q.t.reg === "MEI" ? "—" : P.brl(q.t.pro) },
          { h: "Total no ano", n: 1, f: q => q.t.invalido ? "—" : `<b>${P.brlK(q.total)}</b>` },
          ...(atual === "clt" ? [{ h: "Empata com", n: 1, f: q => emp[q.t.reg] ? P.brl(emp[q.t.reg]) + "/mês" : "—" }] : [])
        ])}
        <p class="muted small">MEI: até R$ 81 mil por ano, DAS fixo de R$ 86,05 e só para as atividades da lista do MEI (profissões intelectuais, como consultoria, economia e TI de alto nível, em geral não podem). Simples: alíquota efetiva pela receita do ano; Anexo III só com pró-labore de pelo menos 28% do faturamento (Fator R). Lucro Presumido: 32% de lucro presumido, IRPJ 15% + 10% adicional, CSLL 9%, PIS 0,65%, COFINS 3% e ISS informado.</p></section>
      <section class="card"><h2>O que a conta não mostra</h2>
        <p class="small"><b>A favor da CLT:</b> seguro-desemprego, aviso prévio e multa de 40% do FGTS na demissão; férias e 13º garantidos por lei; licenças (saúde, maternidade/paternidade); a empresa contribui para o INSS até o teto, o que pesa na aposentadoria.</p>
        <p class="small"><b>A favor do CNPJ:</b> mais dinheiro na mão quando a nota passa do empate; pode atender outros clientes; costuma ter mais trabalho remoto. No Lucro Presumido, tirar lucro acima do presumido sem imposto exige contabilidade completa (o contador faz).</p>
        <p class="small"><b>Riscos do CNPJ:</b> o contrato pode acabar sem multa; sem férias pagas se o contrato não prever (use "Meses faturados" = 11 para simular); MEI e pró-labore baixo dão aposentadoria do INSS menor; trabalhar como empregado com nota de empresa (pejotização) pode ser contestado.</p>
        <p class="small"><b>Mudanças à vista:</b> a reforma tributária (CBS e IBS) está em teste em 2026 e muda a tributação de serviços a partir de 2027; há projeto para subir o teto do MEI. Refaça a conta a cada ano.</p>
        <p class="muted small">Estimativa com as regras de 2026 (INSS, IR com isenção até R$ 5 mil, MEI, Simples, Lucro Presumido, lucros e dividendos da Lei 15.270/2025). Não é parecer contábil: confirme com um contador antes de decidir.</p></section>`;
      // Atualiza as dicas "alterado" sem redesenhar os campos (o cursor fica onde está)
      el.querySelectorAll("[data-f]").forEach(s => { s.innerHTML = dica(s.dataset.f); });
      ligaRp();
    }

    /* ---------- Documento: ler aqui ou mandar ao Claude ---------- */
    function abreDoc() {
      const d = P.janela("📄 Ler documento", `<p style="margin:8px 0">Holerite, informe de rendimentos, nota fiscal, print do RH ou do banco. Escolha o arquivo e como ler.</p>
        <input type="file" data-arq accept="image/*,application/pdf" style="width:100%">
        <div class="filters" style="margin-top:10px"><button type="button" class="primary" data-aqui>🔍 Ler neste aparelho</button><button type="button" data-claude>📤 Mandar para o Claude</button></div>
        <p class="small muted"><b>Neste aparelho:</b> só imagem (foto ou print). A imagem não sai do celular e não é guardada; você confere cada valor antes de usar. Na primeira vez, baixa o leitor (uns 4 MB).</p>
        <p class="small muted"><b>Para o Claude:</b> imagem ou PDF. O arquivo vai para a pasta "Painéis - Documentos de carreira" no seu Drive (só você vê) e a rotina das 7h lê, compara com a planilha e pergunta antes de gravar.</p>
        <div data-st role="status" class="small" style="margin-top:8px"></div><div data-lista></div>`);
      const st = d.querySelector("[data-st]"), arq = () => d.querySelector("[data-arq]").files[0];
      d.querySelector("[data-aqui]").onclick = async () => {
        const f = arq(); if (!f) { st.textContent = "Escolha um arquivo primeiro."; return; }
        if (!/^image\//.test(f.type)) { st.textContent = "Neste aparelho só dá para ler imagem. Para PDF, use \"Mandar para o Claude\" ou tire um print da tela."; return; }
        st.innerHTML = '<span class="spin"></span> Lendo… pode levar uns segundos.';
        let tx = ""; try { tx = await lerImagem(f); } catch (e) { st.textContent = "Não consegui ler a imagem neste aparelho. Tente um print mais nítido ou mande para o Claude."; return; }
        const xs = achados(tx, atual);
        if (!xs.length) { st.textContent = "Não achei valores em reais nessa imagem. Tente um print mais nítido ou mande para o Claude."; return; }
        st.textContent = `Achei ${xs.length} ${xs.length === 1 ? "valor" : "valores"}. Confira e escolha onde usar cada um:`;
        d.querySelector("[data-lista]").innerHTML = `${xs.map((a, i) => `<div class="lin" style="gap:8px;margin:6px 0;flex-wrap:wrap"><span style="flex:1 1 60%;min-width:0;overflow-wrap:anywhere" class="small">${E(a.rot)}</span><b>${P.brl(a.v, 2)}</b>
          <select data-al="${i}" aria-label="Onde usar ${E(a.rot)}" style="flex:1 1 100%">${ALVOS.map(o => `<option value="${o[0]}" ${o[0] === a.k ? "selected" : ""}>${o[1]}</option>`).join("")}</select></div>`).join("")}
          <button type="button" class="primary" data-usa style="margin-top:8px">Preencher</button><p class="small muted">Os valores marcados com "(soma)" são somados. O leitor pode errar: confira com o documento.</p>`;
        d.querySelector("[data-usa]").onclick = () => {
          const novo = {}; d.querySelectorAll("[data-al]").forEach(s => { const k = s.value; if (!k) return; const v = xs[+s.dataset.al].v; novo[k] = SOMA.includes(k) ? (novo[k] || 0) + v : v; });
          if (!Object.keys(novo).length) { st.textContent = "Nenhum valor escolhido."; return; }
          Object.assign(meu, novo); salva(); d.close(); P.cltPj(el, ctx);
        };
      };
      d.querySelector("[data-claude]").onclick = async () => {
        const f = arq(); if (!f) { st.textContent = "Escolha um arquivo primeiro."; return; }
        if (f.size > 10e6) { st.textContent = "O arquivo passa de 10 MB. Mande um print ou um PDF menor."; return; }
        if (!P.caixa || !P.caixa.add) { st.textContent = "A caixa de entrada do app não está disponível aqui."; return; }
        st.innerHTML = '<span class="spin"></span> Enviando para o seu Drive…';
        if (!(await liberaDrive())) { st.textContent = "O Google não liberou a gravação no Drive. Nada foi enviado."; return; }
        const hoje = new Date(), nome = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")} ${p.nome || "perfil"} - ${(f.name || "documento").replace(/[\\/:*?"<>|]/g, "_").slice(0, 80)}`;
        let link; try { link = await sobe(f, nome); } catch (e) { st.textContent = (e.message || "Falha no envio.") + " Nada foi registrado."; return; }
        const o = P.caixa.add("carreira", { quem: p.nome, desc: "Documento de carreira: " + (f.name || "documento"), extra: { k: P.caixa.novoId(), perfil: p.id, aba: "Carreira_" + p.nome, nome: f.name || "documento", doc: link, regime: atual } });
        if (!o) { st.textContent = "O arquivo foi para o Drive, mas não consegui registrar o pedido neste aparelho."; return; }
        try { await P.caixa.enviar({ gesto: true }); } catch (e) {}
        const ped = `Leia o documento de carreira que mandei pelo app (caixa de entrada, tipo "carreira", perfil ${p.nome}). Compare com a planilha e me pergunte antes de gravar.`;
        st.innerHTML = `✅ Enviado. A rotina das 7h lê e pergunta antes de gravar. <a class="btn small" href="https://claude.ai/new?q=${encodeURIComponent(ped)}" target="_blank" rel="noopener noreferrer">Pedir agora ao Claude</a>`;
      };
    }
  };
  P.cltPj.T26 = T26; P.cltPj._t = { cltAno, pjAno, desloc, inssEmp, irMes, achados }; // para conferência no teste
})();
