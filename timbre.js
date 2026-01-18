import mysql from 'mysql2/promise';

async function main() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'timbre_user',
    password: 'TimbreApp2026!',
    database: 'timbre_qr'
  });

  async function tocarTimbre(usuario) {
    const [result] = await connection.execute(
      'INSERT INTO timbres (usuario) VALUES (?)',
      [usuario]
    );
    console.log('Timbre registrado con ID:', result.insertId);
  }

  // Probar la función
  await tocarTimbre("Elías");
}

main();
