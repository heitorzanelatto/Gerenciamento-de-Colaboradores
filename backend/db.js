const sql = require('mssql');

// ===============================
// CONFIGURAÇÃO DO BANCO
// ===============================
const config = {
  user: 'node_user',
  password: '123456',
  server: 'localhost',
  database: 'colaboradores_db',
  options: {
    encrypt: false,
    trustServerCertificate: true
  }
};

// ===============================
// CRIA UM POOL ÚNICO
// ===============================
const poolPromise = new sql.ConnectionPool(config)
  .connect()
  .then(pool => {
    console.log('Conectado ao SQL Server com sucesso!');
    return pool;
  })
  .catch(err => {
    console.error('Erro ao conectar no SQL Server:', err);
  });

module.exports = {
  sql,
  poolPromise
};
