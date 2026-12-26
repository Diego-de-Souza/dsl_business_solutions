# Site da DSL

Site estático em Astro. Precisa de Node 22 ou mais novo.

```
npm install
npm run dev       # abre em http://localhost:4321/pt/
npm test          # testa as regras da demonstração
npm run build     # gera a pasta dist/, que é o que vai para a hospedagem
```

## Antes de publicar

Preencha `src/config.json` e rode `npm run build` de novo:

- `dominio`: endereço completo, como `https://exemplo.com.br`. Liga os links canônicos e a imagem de compartilhamento.
- `formulario.chave`: chave do Web3Forms. Crie em https://web3forms.com/#start com o e-mail que vai receber os pedidos; a chave chega nesse e-mail. Enquanto estiver vazia, a página de contato avisa que o envio não está ligado.
- `whatsapp`: só números, com 55 e DDD.
- `email`: opcional. Se preenchido, aparece escrito no rodapé.

A chave é pública e fica visível no site. Não coloque senhas nesse arquivo.

Se trocar de serviço de formulário, mude `formulario.url` e também o endereço em `public/_headers`.

## Onde mexer

- Textos: `src/conteudo/`, um arquivo por idioma. Nenhum texto fica no código.
- Idiomas: `pt.json`, `en.json`, `de.json` e `es.json`, na mesma pasta. Ao mudar um texto em português, mude também nos outros três; `npm test` acusa se faltar algum campo.
- Cores, fontes e tamanhos: início de `src/estilos/global.css`.
- Animação do símbolo: `src/scripts/nexo.js`. Cada seção com `data-cena` aponta para uma pose em `cenas`.

## Hospedagem

`public/_headers` traz os cabeçalhos de segurança no formato da Cloudflare e do Netlify. `wrangler.jsonc` diz à Cloudflare para publicar a pasta `dist`; o `name` dele precisa ser igual ao nome do projeto no painel. Em outra hospedagem, configure os mesmos cabeçalhos no servidor.
