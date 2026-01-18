import express from 'express';
import mysql from 'mysql2/promise';
import path from 'path';
import { fileURLToPath } from 'url';
import http from 'http';
import { Server } from 'socket.io';

const app = express();
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 🔒 Conexión MySQL
const pool = mysql.createPool({
  host: 'localhost',
  user: 'timbre_user',
  password: 'TimbreApp2026!',
  database: 'timbre_qr'
});

// 🖼️ Servir frontend visitante
app.use(express.static(path.join(__dirname, 'public')));

// 🖥️ Servir frontend admin
app.use('/admin', express.static(path.join(__dirname, 'admin-panel')));

// 📄 Rutas explícitas
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin-panel', 'index.html'));
});

// 🔔 Crear servidor HTTP y Socket.IO
const server = http.createServer(app);
const io = new Server(server);

// 📩 Tocar timbre (visitante)
app.post('/tocar', async (req, res) => {
  const { usuario } = req.body;
  try {
    const [result] = await pool.execute(
      'INSERT INTO timbres (usuario, estado, fecha) VALUES (?, "pendiente", NOW())',
      [usuario]
    );
    io.emit('nuevo-timbre', { id: result.insertId, usuario });
    res.json({ message: 'Timbre registrado', id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 📥 Obtener timbres pendientes
app.get('/pendientes', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, usuario, fecha FROM timbres WHERE estado = "pendiente" ORDER BY fecha DESC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Atender timbre
app.put('/atender/:id', async (req, res) => {
  try {
    await pool.execute(
      'UPDATE timbres SET estado = "atendido" WHERE id = ?',
      [req.params.id]
    );
    res.json({ message: 'Timbre atendido' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ⚙️ Obtener configuración de timbres
app.get('/config-timbres', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM timbres_config');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ➕ Crear nuevo timbre
app.post('/config-timbres', async (req, res) => {
  const { nombre } = req.body;
  try {
    await pool.execute(
      'INSERT INTO timbres_config (nombre, activo) VALUES (?, true)',
      [nombre]
    );
    res.json({ message: 'Timbre creado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🔄 Activar/desactivar timbre
app.put('/config-timbres/:id', async (req, res) => {
  const { activo } = req.body;
  try {
    await pool.execute(
      'UPDATE timbres_config SET activo = ? WHERE id = ?',
      [activo, req.params.id]
    );
    res.json({ message: 'Estado actualizado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🗑️ Eliminar timbre
app.delete('/config-timbres/:id', async (req, res) => {
  try {
    await pool.execute(
      'DELETE FROM timbres_config WHERE id = ?',
      [req.params.id]
    );
    res.json({ message: 'Timbre eliminado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 👉 Obtener timbres activos para el visitante
app.get('/timbres-disponibles', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, nombre FROM timbres_config WHERE activo = true ORDER BY nombre ASC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});






// 🧠 Conexión Socket.IO
io.on('connection', (socket) => {
  console.log('Admin conectado');
});

// 🚀 Iniciar servidor
const PORT = 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor corriendo en http://0.0.0.0:${PORT}`);
});
