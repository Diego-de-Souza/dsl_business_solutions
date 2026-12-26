import config from '../config.json';

// Cada arquivo em src/conteudo é um idioma. Criar en.json publica /en/ sem mexer em código.
const arquivos = import.meta.glob('../conteudo/*.json', { eager: true, import: 'default' });

export const idiomas = Object.fromEntries(
  Object.entries(arquivos).map(([caminho, c]) => [caminho.match(/(\w+)\.json$/)[1], c]),
);

export const whatsapp = (lang) =>
  config.whatsapp && `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(idiomas[lang].contato.whatsapp.mensagem)}`;

export const link = (lang, id) => {
  const { slug } = idiomas[lang].paginas[id];
  return `/${lang}/${slug ? slug + '/' : ''}`;
};
