// GET /api/resultados?key=TU_CLAVE  ->  ver/exportar todos los registros
// Protegido con la variable de entorno ADMIN_KEY.
// Soporta ?format=csv para descargar en Excel.
const { MongoClient } = require('mongodb');

const DB_NAME = process.env.MONGODB_DB || 'bootcamp_pruebas_python';
const COLLECTION = 'registros';

let cached = global._mongoConn;
if (!cached) cached = global._mongoConn = { client: null, promise: null };

async function getDb() {
  if (cached.client) return cached.client.db(DB_NAME);
  if (!cached.promise) {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('Falta MONGODB_URI');
    cached.promise = MongoClient.connect(uri, { maxPoolSize: 5 });
  }
  cached.client = await cached.promise;
  return cached.client.db(DB_NAME);
}

const esc = (v) => {
  const s = v == null ? '' : String(v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};

module.exports = async (req, res) => {
  // Proteccion OPCIONAL: la clave solo se exige si defines ADMIN_KEY en Vercel.
  // Si NO defines ADMIN_KEY, el panel del facilitador funciona sin clave.
  const key = (req.query && req.query.key) || '';
  if (process.env.ADMIN_KEY && key !== process.env.ADMIN_KEY) {
    return res.status(401).json({ ok: false, error: 'No autorizado. Usa ?key=ADMIN_KEY' });
  }

  try {
    const db = await getDb();
    const rows = await db
      .collection(COLLECTION)
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    const format = (req.query && req.query.format) || 'json';

    if (format === 'csv') {
      const cols = ['createdAt','nombre','programa','jornada','correo','claridad','utilidad','recomienda','puntajeJuegos','retoCompletado','gusto','comentario'];
      const head = cols.join(',');
      const lines = rows.map((r) =>
        [
          r.createdAt && r.createdAt.toISOString ? r.createdAt.toISOString() : r.createdAt,
          r.nombre, r.programa, r.jornada, r.correo,
          r.evaluacion && r.evaluacion.claridad,
          r.evaluacion && r.evaluacion.utilidad,
          r.evaluacion && r.evaluacion.recomienda,
          r.puntajeJuegos, r.retoCompletado, r.gusto, r.comentario,
        ].map(esc).join(',')
      );
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="registros-bootcamp-python.csv"');
      return res.status(200).send('﻿' + head + '\n' + lines.join('\n'));
    }

    // Resumen rapido para mostrar en vivo
    const n = rows.length;
    const prom = (campo) => {
      const vals = rows.map((r) => r.evaluacion && r.evaluacion[campo]).filter(Boolean);
      return vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2) : null;
    };

    return res.status(200).json({
      ok: true,
      total: n,
      promedios: { claridad: prom('claridad'), utilidad: prom('utilidad'), recomienda: prom('recomienda') },
      porPrograma: rows.reduce((acc, r) => { acc[r.programa] = (acc[r.programa] || 0) + 1; return acc; }, {}),
      registros: rows,
    });
  } catch (err) {
    console.error('Error en /api/resultados:', err);
    return res.status(500).json({ ok: false, error: 'Error al leer los registros' });
  }
};
