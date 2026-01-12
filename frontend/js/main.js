// ===================================================
// ELEMENTOS DOM
// ===================================================
const tabela = document.getElementById('tabela_colaboradores');

const btnTodos = document.getElementById('btnTodos');
const btnAtivos = document.getElementById('btnAtivos');
const btnInativos = document.getElementById('btnInativos');

const formCadastro = document.getElementById('formCadastro');

const modalCadastro = document.getElementById('modalCadastro');
const modalColaborador = document.getElementById('modalColaborador');
const modalReajuste = document.getElementById('modalReajuste');

// cadastro
const cad_nome = document.getElementById('cad_nome');
const cad_re = document.getElementById('cad_re');
const cad_empresa = document.getElementById('cad_empresa');
const cad_cargo = document.getElementById('cad_cargo');
const cad_salario = document.getElementById('cad_salario');

// edição
const edit_id = document.getElementById('edit_id');
const edit_nome = document.getElementById('edit_nome');
const edit_re = document.getElementById('edit_re');
const edit_empresa = document.getElementById('edit_empresa');
const edit_cargo = document.getElementById('edit_cargo');
const edit_salario = document.getElementById('edit_salario');

// reajuste
const reajuste_id = document.getElementById('reajuste_id');
const reajuste_atual = document.getElementById('reajuste_atual');
const reajuste_percentual = document.getElementById('reajuste_percentual');
const reajuste_bonus = document.getElementById('reajuste_bonus');

// ===================================================
// ESTADO
// ===================================================
let todosColaboradores = [];

// ===================================================
// INIT
// ===================================================
document.addEventListener('DOMContentLoaded', () => {
  buscarColaboradores();

  btnTodos.onclick = () => mostrarColaboradores(todosColaboradores);
  btnAtivos.onclick = () =>
    mostrarColaboradores(todosColaboradores.filter(c => c.status === 'Ativo'));
  btnInativos.onclick = () =>
    mostrarColaboradores(todosColaboradores.filter(c => c.status === 'Inativo'));
});

// ===================================================
// FETCH
// ===================================================
function buscarColaboradores() {
  fetch('http://localhost:3000/colaboradores')
    .then(r => r.json())
    .then(dados => {
      todosColaboradores = dados;
      mostrarColaboradores(dados);
    });
}

// ===================================================
// TABELA
// ===================================================
function mostrarColaboradores(lista) {
  const tbody = document.getElementById('tabela_colaboradores');
  tbody.innerHTML = '';

  lista.forEach(c => {
    tbody.innerHTML += `
      <tr>
        <td>${c.nome}</td>
        <td class="text-danger fw-semibold">${c.re}</td>
        <td>${c.cargo}</td>
        <td>${c.empresa}</td>
        <td class="fw-bold">R$ ${Number(c.salario_atual).toFixed(2)}</td>
        <td>${c.salario_anterior ? 'R$ ' + Number(c.salario_anterior).toFixed(2) : '—'}</td>
        <td>
          <span class="${c.status === 'Ativo' ? 'badge-ativo' : 'badge-inativo'}">
            ${c.status}
          </span>
        </td>
        <td class="text-center">
          <button class="btn-icon ${c.status === 'Inativo' ? 'disabled' : ''}" onclick="editarColaborador(${c.id})">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn-icon ${c.status === 'Inativo' ? 'disabled' : ''}" onclick="abrirReajuste(${c.id})">
            <i class="bi bi-currency-dollar"></i>
          </button>
          <button class="btn-icon" onclick="alterarStatus(${c.id})">
            <i class="bi ${c.status === 'Ativo' ? 'bi-person-x text-danger' : 'bi-person-check text-success'}"></i>
          </button>
        </td>
      </tr>
    `;
  });

  atualizarResumo(lista);
}

function atualizarResumo(lista) {
  const total = lista.length;
  const ativos = lista.filter(c => c.status === 'Ativo').length;
  const inativos = total - ativos;

  const salarios = lista.filter(c => c.status === 'Ativo').map(c => Number(c.salario_atual));
  const media = salarios.length
    ? salarios.reduce((a, b) => a + b, 0) / salarios.length
    : 0;

  document.getElementById('totalColaboradores').innerText = total;
  document.getElementById('ativosColaboradores').innerText = ativos;
  document.getElementById('inativosColaboradores').innerText = inativos;
  document.getElementById('mediaSalarial').innerText = `R$ ${media.toFixed(2)}`;
  document.getElementById('contadorRegistros').innerText = `${total} registro(s) encontrado(s)`;
}


// ===================================================
// STATUS
// ===================================================
function alterarStatus(id) {
  fetch(`http://localhost:3000/colaboradores/${id}/status`, { method: 'PATCH' })
    .then(() => {
      buscarColaboradores();

      // 🔥 se o modal estiver aberto, atualiza o histórico
      if (edit_id.value == id) {
        carregarHistoricoStatus(id);
      }
    });
}

// ===================================================
// EDITAR
// ===================================================
function editarColaborador(id) {
  const c = todosColaboradores.find(x => x.id === id);
  if (!c) return;

  edit_id.value = c.id;
  edit_nome.value = c.nome;
  edit_re.value = c.re;
  edit_empresa.value = c.empresa;
  edit_cargo.value = c.cargo;
  edit_salario.value = c.salario_atual;

  // 🔥 correto: passar o ID
  carregarHistoricoStatus(c.id, c.data_cadastro);


  new bootstrap.Modal(modalColaborador).show();
}

function salvarEdicao() {
  if (!edit_nome.value.trim()) return alert('Nome é obrigatório');
  if (!edit_re.value.trim()) return alert('RE é obrigatório');
  if (Number(edit_salario.value) <= 0) return alert('Salário inválido');

  fetch(`http://localhost:3000/colaboradores/${edit_id.value}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nome: edit_nome.value,
      re: edit_re.value,
      empresa: edit_empresa.value,
      cargo: edit_cargo.value,
      salario_atual: edit_salario.value
    })
  })
  .then(() => {
    buscarColaboradores();
    bootstrap.Modal.getInstance(modalColaborador).hide();
  });
}

// ===================================================
// HISTÓRICO DE STATUS
// ===================================================
function carregarHistoricoStatus(colaboradorId, dataCadastro) {
  fetch(`http://localhost:3000/colaboradores/${colaboradorId}/status`)
    .then(r => r.json())
    .then(lista => {
      const tabela = document.getElementById('tabela_historico_status');
      tabela.innerHTML = '';

      // 🔥 Linha fixa: Cadastro do colaborador
      if (dataCadastro) {
        const data = new Date(dataCadastro).toLocaleDateString('pt-BR');
        tabela.innerHTML += `
          <tr>
            <td>Cadastro</td>
            <td>${data}</td>
          </tr>
        `;
      }

      if (!lista || lista.length === 0) return;

      lista.forEach(item => {
        const data = new Date(item.data_acao).toLocaleDateString('pt-BR');
        tabela.innerHTML += `
          <tr>
            <td>${item.acao}</td>
            <td>${data}</td>
          </tr>
        `;
      });
    })
    .catch(err => console.error('Erro ao carregar histórico:', err));
}


// ===================================================
// REAJUSTE
// ===================================================
function abrirReajuste(id) {
  const c = todosColaboradores.find(x => x.id === id);
  if (!c) return;

  reajuste_id.value = c.id;
  reajuste_atual.value = c.salario_atual;
  reajuste_percentual.value = '';
  reajuste_bonus.value = '';

  carregarHistoricoReajustes(c.id);

  new bootstrap.Modal(modalReajuste).show();
}

function carregarHistoricoReajustes(colaboradorId) {
  fetch(`http://localhost:3000/colaboradores/${colaboradorId}/reajustes`)
    .then(r => r.json())
    .then(lista => {
      const tbody = document.getElementById('tabela_historico_reajustes');
      tbody.innerHTML = '';

      if (!lista || lista.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="2" class="text-center text-muted">
              Nenhum reajuste registrado
            </td>
          </tr>
        `;
        return;
      }

      lista.forEach(item => {
        const data = new Date(item.data_reajuste).toLocaleDateString('pt-BR');
        tbody.innerHTML += `
          <tr>
            <td>${data}</td>
            <td>
              R$ ${item.salario_anterior} →
              <strong>R$ ${item.salario_novo}</strong>
            </td>
          </tr>
        `;
      });
    });
}

function salvarReajuste() {
  const salarioAtual = Number(reajuste_atual.value);
  const percentual = Number(reajuste_percentual.value);
  const bonus = Number(reajuste_bonus.value || 0);

  if (!percentual || percentual <= 0)
    return alert('Informe um percentual válido');

  if (salarioAtual < 1500 && bonus <= 0)
    return alert('Bônus é obrigatório para salários abaixo de R$ 1.500');

  fetch(`http://localhost:3000/colaboradores/${reajuste_id.value}/reajuste`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ percentual, bonus })
  })
  .then(() => {
    buscarColaboradores();
    bootstrap.Modal.getInstance(modalReajuste).hide();
  });
}

// ===================================================
// CADASTRO
// ===================================================
formCadastro.addEventListener('submit', e => {
  e.preventDefault();

  if (!cad_nome.value.trim()) return alert('Nome é obrigatório');
  if (!cad_re.value.trim()) return alert('RE é obrigatório');
  if (Number(cad_salario.value) <= 0)
    return alert('Salário deve ser maior que zero');

  fetch('http://localhost:3000/colaboradores', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nome: cad_nome.value,
      re: cad_re.value,
      empresa: cad_empresa.value,
      cargo: cad_cargo.value,
      salario_atual: cad_salario.value
    })
  })
  .then(() => {
    buscarColaboradores();
    bootstrap.Modal.getInstance(modalCadastro).hide();
  });
});
