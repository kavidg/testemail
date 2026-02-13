import express from "express";
import { Resend } from "resend";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const resend = new Resend(process.env.RESEND_API_KEY);

const allowedOrigins = [
  "https://testemail-production.up.railway.app",
  "https://estimation.armyone.co",
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("No permitido por CORS"));
    }
  },
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type"],
  credentials: true
}));

app.use(express.json({ limit: "10mb" }));

// 🕓 Fecha formateada (ej: 24 de octubre de 2025)
const fecha = new Date().toLocaleDateString("es-ES", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

// 📧 Configura tu transporte de correo
// const transporter = nodemailer.createTransport({
//   service: "gmail",
//   auth: {
//     user: process.env.EMAIL_USER, // desde .env o variables de Hostinger
//     pass: process.env.EMAIL_PASS, // clave de aplicación Gmail
//   },
// });

app.post("/send-email", async (req, res) => {
  const { idCliente, email, nombreCliente, nombreProyecto, pdfBase64 } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Email requerido" });
  }

  try {
    await resend.emails.send({
      from: `"ArmyOne Cotizador" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: nombreProyecto
        ? `Cotización ${nombreProyecto}`
        : "Cotización ArmyOne",
      text: `Hola ${nombreCliente},\nAdjuntamos la cotización para el proyecto "${nombreProyecto}".`,
      attachments: [
        {
          filename: `${idCliente}_${nombreCliente}_${nombreProyecto}_${fecha}.pdf`,
          content: pdfBase64.split("base64,")[1],
          encoding: "base64",
        },
      ],
    });

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});
// 📨 Endpoint para enviar el correo con PDF
app.post("/send-email", async (req, res) => {

  const { idCliente, email, nombreCliente, nombreProyecto, pdfBase64 } = req.body;

  if (!email || !pdfBase64) {
    return res.status(400).json({ success: false, message: "Faltan datos" });
  }

  try {
    const mailOptions = {
      from: `"ArmyOne Cotizador" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: nombreProyecto
        ? `Cotización ${nombreProyecto}`
        : "Cotización ArmyOne",
      text: `Hola ${nombreCliente},\nAdjuntamos la cotización para el proyecto "${nombreProyecto}".`,
      attachments: [
        {
          filename: `${idCliente}_${nombreCliente}_${nombreProyecto}_${fecha}.pdf`,
          content: pdfBase64.split("base64,")[1],
          encoding: "base64",
        },
      ],
    };

    await transporter.sendMail(mailOptions);
    res.json({ success: true, message: "Correo enviado correctamente 🎉" });
  } catch (error) {
    console.error("Error al enviar correo:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 🟢 Iniciar servidor
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 Servidor corriendo en puerto ${PORT}`));
