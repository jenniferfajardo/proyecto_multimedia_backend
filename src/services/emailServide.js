import nodemailer from "nodemailer";
import hbs from "nodemailer-express-handlebars";
import { resolve } from "path";
import dotenv from "dotenv";
import { dirnamePath } from "../helper/__dirname__.js";

dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail", // Servidor SMTP de Gmail
  auth: {
    user: process.env.EMAIL, // Dirección de correo de Gmail
    pass: process.env.PASSWORDEMAIL, // Contraseña de aplicación de Gmail
  },
});

const handlebarOptions = {
  viewEngine: {
    extName: ".handlebars",
    partialsDir: resolve(dirnamePath, "./view"),
    defaultLayout: false,
  },
  viewPath: resolve(dirnamePath, "./view"),
  extName: ".handlebars",
};

transporter.use("compile", hbs(handlebarOptions));
transporter.verify((error, success) => {
  if (error) {
    console.error('Error en la conexión SMTP:', error);
  } else {
    console.log('Conexión SMTP establecida correctamente:', success);
  }
});


const enviarCorreo = async (opcionesEmail) => {
  try {
    const info = await transporter.sendMail(opcionesEmail);
    console.log(`Correo electrónico enviado: ${info.response}`);
  } catch (error) {
    console.error("Error al enviar el correo:", error);
  }
};

export { enviarCorreo };
