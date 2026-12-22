// Endereço da API do chat (Cloudflare Worker).
// Em produção: Worker publicado com `npm run deploy` (pasta worker/).
const PRODUCAO = 'https://catecismo-api.catecismo-api.workers.dev';

// Desenvolvimento: `npm run dev` no worker/ sobe em http://localhost:8787.
// Para testar outra porta/endereço: localStorage.setItem('api_url', 'http://localhost:8792')
function urlApi() {
  try {
    const manual = localStorage.getItem('api_url');
    if (manual) return manual.replace(/\/$/, '');
  } catch { /* sem armazenamento */ }
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  return local ? 'http://localhost:8787' : PRODUCAO;
}

export const API_URL = urlApi();

// Endereço-base das imagens pesadas (infográficos ilustrados e páginas dos quadrinhos),
// servidas pelo repositório de mídia separado para a publicação do site continuar rápida.
// Para migrar de hospedagem (ex.: Cloudflare), basta trocar esta linha.
// Teste local: localStorage.setItem('midia_url', 'http://127.0.0.1:8766/')
const MIDIA = 'https://ederdandan.github.io/conversando-com-catecismo-midia/';
export function urlMidia(caminho) {
  let base = MIDIA;
  try {
    const manual = localStorage.getItem('midia_url');
    if (manual) base = manual;
  } catch { /* sem armazenamento */ }
  return `${base.replace(/\/?$/, '/')}${caminho.replace(/^\//, '')}`;
}
