// Configuração pública do app Painéis.
// Nada aqui é segredo: o Client ID OAuth é público por natureza (só funciona a partir de
// https://brazuka17.github.io e só para usuários de teste autorizados), e os IDs das
// planilhas são apenas endereços — sem a sua permissão de leitura no Google, retornam "acesso negado".
window.PAINEIS_CONFIG = {
  googleClientId: "544261703788-75ck3rlodm9jfcl1mivmmagkdehbissi.apps.googleusercontent.com",
  scopes: "https://www.googleapis.com/auth/spreadsheets.readonly",
  sheets: {
    financeiro: "1YHY0dj5B_Y1sMg7OsPmDs3u7_Tkiq0FA0eahjYrVs2w",   // Painel Financeiro - Gastos, Patrimônio e Viagens
    mercado:    "1EYqb83X3MFde2miJpx3nDEQUoBBpeI6_B2OVByC9iDY",   // Radar de Mercado - Pablo Spyer
    passagens:  "1XQGmNMrm0NPdVwfaPTR5IAHDFw4dKZsGm_zEZ9pBD0U",   // Base Histórica de Passagens — Saindo de SP
    orlando:    "1fb39KERGrhmW0jtI4rZWWLjxYaLGkxmJbBsYHeN8rXw",   // Ingressos Orlando 2027
    planejamento: "1choYIen8w2CNU1GE9UGV4RksM2aO6-8CtOV80VJyjto",  // Planejamento de Viagem
    familia:      "1catQzx9ZGkeAvlJtVEQdbeLNxP8LWgOBzyEED784_vM"   // Viagens de quem não tem acesso às planilhas principais
  },
  // Carreira (Painel Financeiro): uma aba por pessoa. Para separar o acesso depois, basta apontar
  // o "sheet" de um perfil para uma planilha só dela: o app mostra só os perfis que a conta consegue ler.
  carreira: {
    perfis: [
      { id: "rafa", nome: "Rafa", sheet: "1YHY0dj5B_Y1sMg7OsPmDs3u7_Tkiq0FA0eahjYrVs2w", aba: "Carreira_Rafa" },
      { id: "tati", nome: "Tati", sheet: "1YHY0dj5B_Y1sMg7OsPmDs3u7_Tkiq0FA0eahjYrVs2w", aba: "Carreira_Tati" }
    ],
    mercado: { sheet: "1YHY0dj5B_Y1sMg7OsPmDs3u7_Tkiq0FA0eahjYrVs2w", aba: "Carreira_Mercado" }
  }
};
