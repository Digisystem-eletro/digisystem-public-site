// recommend.js (com correções: load assíncrono + link para detalhes)

let products = [];
let _productsLoaded = false;

async function loadProducts() {
  if (_productsLoaded) return;
  try {
    const res = await fetch('products.json');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    products = data;
    _productsLoaded = true;
  } catch (err) {
    console.error('Erro ao carregar products.json:', err);
    throw err;
  }
}

async function showByNeed(){
  const content = document.getElementById("content");
  try {
    await loadProducts();
  } catch (err) {
    content.innerHTML = `<div class="card"><strong>Erro ao carregar o catálogo.</strong>
      <p>Se você abriu o arquivo localmente (file://), o navegador pode bloquear o carregamento. Use um servidor local ou publique no GitHub Pages/Netlify.</p></div>`;
    return;
  }

  content.innerHTML = `
    <h2>Recomendação por Necessidade</h2>
    <form onsubmit="recommend(event)">
      <label>Espécie da madeira:
        <select id="especie">
          <option value="mole">Mole</option>
          <option value="media">Média</option>
          <option value="dura">Dura</option>
        </select>
      </label><br><br>
      <label>Tipo:
        <select id="tipo">
          <option value="serrada">Serrada</option>
          <option value="lamina">Lâmina</option>
          <option value="rolica">Roliça</option>
        </select>
      </label><br><br>
      <label>Secagem:
        <select id="secagem">
          <option value="natural">Natural</option>
          <option value="estufa">Estufa</option>
        </select>
      </label><br><br>
      <label>Espessura (em polegadas): <input type="number" id="espessura" step="0.1" value="1"></label><br><br>
      <label><input type="checkbox" id="semperf"> Não quero perfuração</label><br><br>
      <button type="submit">Recomendar</button>
    </form>
    <div id="results"></div>
  `;
}

async function recommend(ev){
  ev.preventDefault();
  try {
    await loadProducts();
  } catch (err) {
    document.getElementById("results").innerHTML = `<div class="card"><strong>Não foi possível carregar o catálogo.</strong></div>`;
    return;
  }

  const especie = document.getElementById("especie").value;
  const tipo = document.getElementById("tipo").value;
  const secagem = document.getElementById("secagem").value;
  const espessura_in = parseFloat(document.getElementById("espessura").value);
  const sem_perf = document.getElementById("semperf").checked;

  let recs = [];

  if (tipo === 'lamina') {
    recs = [
      { product: 'dul2020', rationale: 'Econômico, LED' },
      { product: 'duo2070', rationale: 'Mais resolução' }
    ];
  } else if (tipo === 'rolica' || (tipo === 'serrada' && espessura_in > 1)) {
    recs = [
      { product: 'dl2020', accessories: ['martelete'], rationale: 'Mede toras/densas até 2"' },
      { product: 'dac2020', rationale: 'Híbrido completo' }
    ];
  } else if (tipo === 'serrada' && espessura_in <= 1 && ['mole','media'].includes(especie)) {
    recs = [
      { product: 'dl2020', accessories: ['cabo-sensor'], rationale: 'Serrada até 1"' }
    ];
  } else if (secagem === 'estufa') {
    recs = [
      { product: 'dl2020', accessories: ['dpc2251m'], rationale: 'Monitoramento em estufa' }
    ];
  } else if (sem_perf) {
    recs = [
      { product: 'duc2020', rationale: 'Medição por contato (sem perfuração)' },
      { product: 'duc2050l', rationale: 'Medição por contato (sem perfuração)' }
    ];
  } else {
    recs = [
      { product: 'dac2020', rationale: 'Versátil para qualquer uso' }
    ];
  }

  const results = document.getElementById("results");
  results.innerHTML = recs.map(r => {
    const prod = products.find(p => p.slug === r.product);
    return `<div class='card'>
      <h3>${prod ? prod.name : r.product}</h3>
      <p><strong>Motivo:</strong> ${r.rationale}</p>
      ${prod ? `<p>${prod.description}</p>` : ''}
      ${prod ? `<p>
        <a href="manuals/${prod.slug}.pdf" target="_blank">📄 Manual</a> | 
        <a href="#" onclick="showProductDetails('${prod.slug}');return false;">🔗 Ver detalhes</a>
      </p>` : ''}
    </div>`;
  }).join("");
}

function showProductDetails(slug){
  const prod = products.find(p => p.slug === slug);
  const content = document.getElementById("content");
  if (!prod) {
    content.innerHTML = `<div class="card"><p>Produto não encontrado.</p></div>`;
    return;
  }
  content.innerHTML = `
    <div class="card">
      <h2>${prod.name}</h2>
      <p>${prod.description}</p>
      <p><a href="manuals/${prod.slug}.pdf" target="_blank">📄 Abrir Manual</a></p>
      <p><a href="#" onclick="showByModel();return false;">⬅ Voltar à lista de modelos</a></p>
    </div>
  `;
}

async function showByModel(){
  const content = document.getElementById("content");
  try {
    await loadProducts();
  } catch (err) {
    content.innerHTML = `<div class="card"><strong>Erro ao carregar o catálogo.</strong>
      <p>Se estiver abrindo o site localmente (file://), rode um servidor HTTP ou publique no GitHub Pages.</p></div>`;
    return;
  }

  content.innerHTML = "<h2>Escolha um modelo</h2>" +
    products.map(p => `
      <div class='card'>
        <h3>${p.name}</h3>
        <p>${p.description}</p>
        <a href="manuals/${p.slug}.pdf" target="_blank">📄 Abrir Manual</a>
      </div>
    `).join("");
}
