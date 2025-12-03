import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { db } from "./db.js";

const app = express();

// Config rutas absolutas
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Archivos públicos
app.use(express.static(path.join(__dirname, "public")));

// Para recibir formularios (POST)
app.use(express.urlencoded({ extended: true }));

// Motor de vistas
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Rutas
app.get("/", (req, res) => res.render("index"));
app.get("/consultorios", (req, res) => res.render("consultorios"));
app.get("/precios", (req, res) => res.render("precios"));

// Guardar cita
app.post("/citas", async (req, res) => {
  console.log("Datos recibidos:", req.body);

  const { nombre, correo, fecha, hora, servicio } = req.body;

  try {
    const sql =
      "INSERT INTO citas (nombre, correo, fecha, hora, servicio) VALUES (?, ?, ?, ?, ?)";

    const [result] = await db.query(sql, [
      nombre,
      correo,
      fecha,
      hora,
      servicio
    ]);

    const nuevaCitaId = result.insertId;

    res.redirect(`/citas-confirmacion?id=${nuevaCitaId}`);

  } catch (error) {
    console.error("ERROR DETALLADO AL GUARDAR CITA ↓↓↓");
    console.error(error);
    res.status(500).send("Error al guardar cita");
  }
});

// Página de confirmación (AHORA USANDO EJS + DISEÑO CSS)
app.get("/citas-confirmacion", async (req, res) => {
  const id = req.query.id;

  try {
    const [citaNueva] = await db.query("SELECT * FROM citas WHERE id = ?", [id]);
    const [todas] = await db.query("SELECT * FROM citas ORDER BY fecha ASC, hora ASC");

    res.render("citas-confirmacion", {
      cita: citaNueva[0],
      citas: todas
    });

  } catch (error) {
    console.error(error);
    res.status(500).send("Error al mostrar la confirmación");
  }
});

// Ruta opcional para ver citas
app.get("/admin/citas", async (req, res) => {
  const [rows] = await db.query("SELECT * FROM citas ORDER BY creada_en DESC");
  res.json(rows);
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`));
