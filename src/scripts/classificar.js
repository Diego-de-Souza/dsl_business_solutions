const limpar = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
// Palavra inteira, aceitando plural simples: "visita" não casa com "visitante".
const achar = (texto, termos) => termos.filter((t) => new RegExp(`(^|\\W)${t}(s|es)?(\\W|$)`).test(texto));

export function classificar(mensagem, { regras, geral, urgencia }) {
  const texto = limpar(mensagem);
  const melhor = regras
    .map((r) => ({ ...r, achados: achar(texto, r.termos) }))
    .reduce((a, b) => (b.achados.length > a.achados.length ? b : a));
  const regra = melhor.achados.length ? melhor : { ...geral, achados: [] };
  const urgentes = achar(texto, urgencia);
  return {
    assunto: regra.assunto, setor: regra.setor, resposta: regra.resposta,
    prioridade: urgentes.length ? 'alta' : 'normal',
    achados: [...regra.achados, ...urgentes],
  };
}
