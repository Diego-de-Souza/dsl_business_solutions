const form = document.getElementById('contato');
const situacao = form.querySelector('.situacao');
const botao = form.querySelector('button');
const rotulo = botao.textContent;

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  if (!form.getAttribute('action')) return void (situacao.textContent = form.dataset.teste);
  const dados = new FormData(form);
  if (dados.get('botcheck')) return;
  dados.set('subject', `${dados.get('subject')}: ${dados.get('empresa')}`);
  // Assim o botão Responder do e-mail já vai para quem escreveu.
  if (dados.get('contato').includes('@')) dados.set('replyto', dados.get('contato'));
  botao.disabled = true;
  botao.textContent = form.dataset.enviando;
  situacao.textContent = '';
  try {
    const r = await fetch(form.action, {
      method: 'POST', body: dados, headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(15000),
    });
    if (!r.ok || !(await r.json()).success) throw new Error(r.status);
    form.reset();
    situacao.textContent = form.dataset.sucesso;
  } catch {
    situacao.textContent = form.dataset.erro;
  } finally {
    botao.disabled = false;
    botao.textContent = rotulo;
  }
});
