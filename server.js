import express from "express";
import nodemailer from "nodemailer";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors({
  origin: ["https://estimation.armyone.co/"], // 👈 reemplaza por tu URL real del cotizador
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type"],
}));
app.use(express.json({ limit: "10mb" }));

// 🕓 Fecha formateada (ej: 24 de octubre de 2025)
const fecha = new Date().toLocaleDateString("es-ES", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

// 📧 Configura tu transporte de correo
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER, // desde .env o variables de Hostinger
    pass: process.env.EMAIL_PASS, // clave de aplicación Gmail
  },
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
      subject: `Cotización ${nombreProyecto}`,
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
