// POST /api/registro  ->  guarda asistencia + evaluacion en MongoDB
// Base/coleccion NUEVAS, aisladas de tus otros proyectos del mismo cluster:
//   Base:      MONGODB_DB  (por defecto "bootcamp_pruebas_python")
//   Coleccion: "registros"
// Variables de entorno necesarias en Vercel:
//   MONGODB_URI  (cadena de conexion de MongoDB Atlas)
//   MONGODB_DB   (opcional, por defecto "bootcamp_pruebas_python")
const { MongoClient } = require('mongodb');

const DB_NAME = process.env.MONGODB_DB || 'bootcamp_pruebas_python';
const COLLECTION = 'registros';

// Reutiliza la conexion entre invocaciones (importante en serverless)
let cached = global._mongoConn;
if (!cached) cached = global._mongoConn = { client: null, promise: null };

async function getDb() {
  if (cached.client) return cached.client.db(DB_NAME);
  if (!cached.promise) {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('Falta la variable de entorno MONGODB_URI');
    cached.promise = MongoClient.connect(uri, { maxPoolSize: 5 });
  }
  cached.client = await cached.promise;
  return cached.client.db(DB_NAME);
}

// Limita el largo de los textos para evitar payloads gigantes
const clip = (v, n = 2000) =>
  typeof v === 'string' ? v.slice(0, n) : v;

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST')
    return res.status(405).json({ ok: false, error: 'Metodo no permitido' });

  try {
    const body =
      typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};

    if (!body.nombre || !body.programa || !body.jornada) {
      return res
        .status(400)
        .json({ ok: false, error: 'Faltan campos obligatorios (nombre, programa, jornada)' });
    }

    const doc = {
      nombre: clip(body.nombre, 120),
      programa: clip(body.programa, 80),
      jornada: clip(body.jornada, 20),
      correo: clip(body.correo, 120) || null,
      evaluacion: {
        claridad: Number(body.claridad) || null,
        utilidad: Number(body.utilidad) || null,
        recomienda: Number(body.recomienda) || null,
      },
      gusto: clip(body.gusto),
      comentario: clip(body.comentario),
      puntajeJuegos: Number(body.puntajeJuegos) || 0,
      memorias: body.memorias || null,
      retoCompletado: Number(body.retoCompletado) || 0,
      userAgent: clip(req.headers['user-agent'] || '', 300),
      createdAt: new Date(),
    };

    const db = await getDb();
    const result = await db.collection(COLLECTION).insertOne(doc);

    return res.status(200).json({ ok: true, id: result.insertedId });
  } catch (err) {
    console.error('Error en /api/registro:', err);
    return res.status(500).json({ ok: false, error: 'Error al guardar el registro' });
  }
};
