// server.js
const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

const lastTasks = [];

function q(req, name, def = undefined) {
  return req.query && req.query[name] !== undefined ? req.query[name] : def;
}

// Helper para leer query params
function q(req, name, def = undefined) {
  return req.query && req.query[name] !== undefined ? req.query[name] : def;
}
// =====================
// 1) TOKEN (GET /accesstoken)
// =====================
app.get("/accesstoken", (req, res) => {
  const forcedStatus = parseInt(q(req, "status", 200), 10);
  if (forcedStatus !== 200) {
    return res.status(forcedStatus).json({
      error: "Token error (simulado)",
      detail: "Token expirado o inválido (simulado)"
    });
  }
  return res.status(200).json({ token: "DUMMY_TOKEN_ABC123" });
});
// =====================
// 2) GESTOR (GET /gestores/:codigo)
// =====================
app.get("/gestores/:codigo", (req, res) => {
  const codigo = req.params.codigo;
  const code = parseInt(q(req, "code", 301), 10);
  const activo = q(req, "activo", "true") === "true";
  const equiposCount = parseInt(q(req, "equipos", 1), 10);
  const equipos = [];
  for (let i = 0; i < equiposCount; i++) {
    equipos.push({
      idProyecto: `PRJ-${i + 1}`,
      idEquipo: `EQ-${i + 1}`,
      activo: activo && i === 0
    });
  }
  const payload = {
    codigo,
    nombreCompleto: "Juan Carlos",
    apellidoCompleto: "Ramírez Paredes",
    equipos,
    respuestaServicio: {
      codigo: code,
      descripcion: code === 301 ? "Gestor encontrado" : "Gestor no encontrado"
    }
  };
  const forcedStatus = parseInt(q(req, "status", 200), 10);
  return res.status(forcedStatus).json(payload);
});
// =====================
// 3) INSERTAR TAREA (POST /tareas)
// =====================
app.post("/tareas", (req, res) => {
  const body = req.body || {};
  const codigoFuncional = parseInt(q(req, "codigo", 110), 10);
  const forcedStatus = parseInt(q(req, "status", 200), 10);
  
  const response = {
    id: `GP-${(Math.random() * 1e6).toFixed(0)}`,
    codigosRespuesta: [{ codigo: codigoFuncional }]
  };

  lastTasks.push({ timestamp: new Date().toISOString(), body });
  if (lastTasks.length > 50) lastTasks.shift();

  console.log("📥 Tarea recibida:", body);
  return res.status(forcedStatus).json(response);
});

// 4) Endpoints para consultar lo recibido
  app.get("/tareas/ultima", (req, res) => {
    if (lastTasks.length === 0) {
      return res.status(204).send(); // No Content
    }
    return res.status(200).json(lastTasks[lastTasks.length - 1]);
  }); 
  app.get("/tareas/historial", (req, res) => {
    return res.status(200).json(lastTasks);
  });
// =====================
// Iniciar servidor
// =====================
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`🚀 Dummy Geopoint API corriendo en http://localhost:${PORT}`);
});
