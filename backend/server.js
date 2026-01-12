const express = require('express');
const cors = require('cors');

const { sql, poolPromise } = require('./db');

const app = express();
const PORT = 3000;

// ===================================================
// MIDDLEWARES
// ===================================================
app.use(cors());
app.use(express.json());

// ===================================================
// ROTA TESTE
// ===================================================
app.get('/', (req, res) => {
  res.send('Servidor rodando corretamente 🚀');
});

// ===================================================
// LISTAR COLABORADORES
// ===================================================
app.get('/colaboradores', async (req, res) => {
  try {
    const pool = await poolPromise;

    const result = await pool.request().query(`
      SELECT
        id,
        nome,
        re,
        empresa,
        cargo,
        salario_atual,
        salario_anterior,
        status,
        data_cadastro,
        data_desativacao
      FROM colaboradores
    `);

    res.json(result.recordset);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao buscar colaboradores' });
  }
});

// ===================================================
// CADASTRAR COLABORADOR + HISTÓRICO
// ===================================================
// ===================================================
// CADASTRAR COLABORADOR
// ===================================================
app.post('/colaboradores', async (req, res) => {
  const { nome, re, empresa, cargo, salario_atual } = req.body;

  if (!nome || !re || !salario_atual) {
    return res.status(400).json({ erro: 'Nome, RE e salário são obrigatórios' });
  }

  if (Number(salario_atual) <= 0) {
    return res.status(400).json({ erro: 'Salário deve ser maior que zero' });
  }

  try {
    const pool = await poolPromise;

    // 1️⃣ Inserir colaborador e capturar ID
    const insertResult = await pool.request()
      .input('nome', sql.VarChar, nome)
      .input('re', sql.VarChar, re)
      .input('empresa', sql.VarChar, empresa)
      .input('cargo', sql.VarChar, cargo)
      .input('salario', sql.Decimal(10,2), salario_atual)
      .query(`
        INSERT INTO colaboradores
        (nome, re, empresa, cargo, salario_atual, status)
        OUTPUT INSERTED.id
        VALUES
        (@nome, @re, @empresa, @cargo, @salario, 'Ativo')
      `);

    const novoId = insertResult.recordset[0].id;

    // 2️⃣ Registrar histórico de status
    await pool.request()
      .input('id', sql.Int, novoId)
      .input('acao', sql.VarChar, 'Cadastro')
      .query(`
        INSERT INTO historico_status (colaborador_id, acao)
        VALUES (@id, @acao)
      `);

    res.status(201).json({ mensagem: 'Colaborador cadastrado com sucesso' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao cadastrar colaborador' });
  }
});

// ===================================================
// EDITAR COLABORADOR
// ===================================================
app.put('/colaboradores/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, re, empresa, cargo, salario_atual } = req.body;

    const pool = await poolPromise;

    await pool.request()
      .input('id', sql.Int, id)
      .input('nome', sql.VarChar, nome)
      .input('re', sql.VarChar, re)
      .input('empresa', sql.VarChar, empresa)
      .input('cargo', sql.VarChar, cargo)
      .input('salario_atual', sql.Decimal(10,2), salario_atual)
      .query(`
        UPDATE colaboradores
        SET
          nome = @nome,
          re = @re,
          empresa = @empresa,
          cargo = @cargo,
          salario_atual = @salario_atual
        WHERE id = @id
      `);

    res.json({ mensagem: 'Colaborador atualizado' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao editar colaborador' });
  }
});

// ===================================================
// ATIVAR / INATIVAR COLABORADOR + HISTÓRICO
// ===================================================
app.patch('/colaboradores/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await poolPromise;

    const result = await pool.request()
      .input('id', sql.Int, id)
      .query(`SELECT status FROM colaboradores WHERE id = @id`);

    if (result.recordset.length === 0) {
      return res.status(404).json({ erro: 'Colaborador não encontrado' });
    }

    const statusAtual = result.recordset[0].status;
    const novoStatus = statusAtual === 'Ativo' ? 'Inativo' : 'Ativo';
    const acao = novoStatus === 'Inativo' ? 'Inativação' : 'Ativação';

    await pool.request()
      .input('id', sql.Int, id)
      .query(`
        UPDATE colaboradores
        SET
          status = '${novoStatus}',
          data_desativacao = CASE
            WHEN '${novoStatus}' = 'Inativo' THEN GETDATE()
            ELSE NULL
          END
        WHERE id = @id
      `);

    await pool.request()
      .input('id', sql.Int, id)
      .input('acao', sql.VarChar, acao)
      .query(`
        INSERT INTO historico_status (colaborador_id, acao)
        VALUES (@id, @acao)
      `);

    res.json({ mensagem: `Colaborador ${novoStatus}` });

  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao alterar status' });
  }
});

// ===================================================
// REAJUSTE SALARIAL (REGRA DO TESTE)
// ===================================================
app.patch('/colaboradores/:id/reajuste', async (req, res) => {
  const { id } = req.params;
  const { percentual, bonus } = req.body;

  if (!percentual || percentual <= 0) {
    return res.status(400).json({ erro: 'Percentual inválido' });
  }

  try {
    const pool = await poolPromise;

    const result = await pool.request()
      .input('id', sql.Int, id)
      .query(`SELECT salario_atual, status FROM colaboradores WHERE id = @id`);

    if (result.recordset.length === 0) {
      return res.status(404).json({ erro: 'Colaborador não encontrado' });
    }

    if (result.recordset[0].status === 'Inativo') {
      return res.status(400).json({ erro: 'Colaborador inativo não pode receber reajuste' });
    }

    const salarioAtual = Number(result.recordset[0].salario_atual);
    let novoSalario = salarioAtual + (salarioAtual * percentual / 100);

    if (salarioAtual < 1500) {
      if (!bonus || bonus <= 0) {
        return res.status(400).json({
          erro: 'Bônus obrigatório para salários abaixo de R$ 1.500'
        });
      }
      novoSalario += Number(bonus);
    }

    await pool.request()
      .input('id', sql.Int, id)
      .input('salarioAnterior', sql.Decimal(10,2), salarioAtual)
      .input('salarioNovo', sql.Decimal(10,2), novoSalario)
      .query(`
        INSERT INTO historico_reajustes
        (colaborador_id, salario_anterior, salario_novo)
        VALUES
        (@id, @salarioAnterior, @salarioNovo)
      `);

    await pool.request()
      .input('id', sql.Int, id)
      .input('novoSalario', sql.Decimal(10,2), novoSalario)
      .query(`
        UPDATE colaboradores
        SET
          salario_anterior = salario_atual,
          salario_atual = @novoSalario
        WHERE id = @id
      `);

    res.json({ mensagem: 'Reajuste aplicado com sucesso' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao aplicar reajuste' });
  }
});

// ===================================================
// HISTÓRICO DE REAJUSTES
// ===================================================
app.get('/colaboradores/:id/reajustes', async (req, res) => {
  try {
    const pool = await poolPromise;

    const result = await pool.request()
      .input('id', sql.Int, req.params.id)
      .query(`
        SELECT salario_anterior, salario_novo, data_reajuste
        FROM historico_reajustes
        WHERE colaborador_id = @id
        ORDER BY data_reajuste DESC
      `);

    res.json(result.recordset);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao buscar histórico de reajustes' });
  }
});

// ===================================================
// HISTÓRICO DE STATUS
// ===================================================
app.get('/colaboradores/:id/status', async (req, res) => {
  try {
    const pool = await poolPromise;

    const result = await pool.request()
      .input('id', sql.Int, req.params.id)
      .query(`
        SELECT acao, data_acao
        FROM historico_status
        WHERE colaborador_id = @id
        ORDER BY data_acao ASC
      `);

    res.json(result.recordset);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao buscar histórico de status' });
  }
});

// ===================================================
// INICIAR SERVIDOR
// ===================================================
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
