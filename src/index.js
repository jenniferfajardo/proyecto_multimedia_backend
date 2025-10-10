import express, { json, urlencoded } from "express";
import cors from "cors";
import path, { join } from "path";
import session from "express-session";
import routerUsuarios from "./routes/usuarios.routes.js";
import routerSolicitud from "./routes/solicitud.routes.js";
import routerCategoria from "./routes/categoria.routes.js";
import routerListasReproduccion from "./routes/listasReproduccion.routes.js";
import routerSectorEmpresarial from "./routes/sectorEmpresarial.routes.js";
import routerRespuesta from "./routes/respuesta.routes.js";
import routerEmpresa from "./routes/empresa.routes.js";
import routerContenidoMultimedia from "./routes/contenidoMultimedia.routes.js";
import routerAuth from "./routes/auth.routes.js";
import { dirnamePath } from "./helper/__dirname__.js";
import routerEtiquetas from "./routes/etiquetas.routes.js";
import routerPaquete from "./routes/paquete.routes.js";
import routerBanner from "./routes/banner.routes.js";
import routerGenero from "./routes/genero.routes.js";
import routerUsuarioLista from "./routes/usuarioLista.routes.js";
import routerArtista from "./routes/artista.routes.js";
import routerEnlaces from "./routes/links.routes.js";
import routerPromocionales from "./routes/promocionales.routes.js"
import routerSubscription from "./routes/epayco.routes.js"
import routerSecuencias from "./routes/secuencias.routes.js"
import { liberarTokensInactivos } from "./services/linkService.js";


const app = express();
const PORT = 3300;
const prefix = "/api/v1";
const corsOptions = {
  origin: [
    "http://localhost:3000",      // para pruebas locales
    "http://145.223.75.85:3000",
    "http://145.223.75.85",
    "https://echonexus.co",
    "http://echonexus.co",
    "https://www.echonexus.co",
    "http://www.echonexus.co"
  ],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
};


app.use(cors(corsOptions));

app.use(json());
app.use(express.json());
app.use(urlencoded({ extended: true })); 

// Configuración de archivos estáticos
app.use(express.static(join(dirnamePath, "/public"))); 
app.use("/uploads", express.static(join(dirnamePath, "/uploads"))); 

// Configuración de sesión
app.use(
  session({
    secret: "fa3c7448dd72d349acbd0e44cff39f73e6646a863309a245a85c3cf303181abd",
    resave: false,
    saveUninitialized: false,
  })
);

app.use((error, req, res, next) => {
  console.error("💥 Error capturado:", error.message);

  const status = error.status || 500;
  const message = error.message || "Error interno del servidor";

  res.status(status).json({ message });
});

// Rutas
app.use(`${prefix}/usuarios`, routerUsuarios);
app.use(`${prefix}/solicitud`, routerSolicitud);
app.use(`${prefix}/respuesta`, routerRespuesta);
app.use(`${prefix}/artista`, routerArtista);
app.use(`${prefix}/categoria`, routerCategoria);
app.use(`${prefix}/contenido`, routerContenidoMultimedia);
app.use(`${prefix}/etiqueta`, routerEtiquetas);
app.use(`${prefix}/genero`, routerGenero);
app.use(`${prefix}/banner`, routerBanner);
app.use(`${prefix}/paquete`, routerPaquete);
app.use(`${prefix}/enlace`, routerEnlaces);
app.use(`${prefix}/promocionales`,routerPromocionales)
app.use(`${prefix}/listas-reproduccion`, routerListasReproduccion);
app.use(`${prefix}/empresa`, routerEmpresa);
app.use(`${prefix}/sector-empresarial`, routerSectorEmpresarial);
app.use(`${prefix}/auth`, routerAuth);
app.use(`${prefix}/usuario-lista`, routerUsuarioLista);
app.use(`${prefix}/subscriptions`, routerSubscription);
app.use(`${prefix}/secuencias`, routerSecuencias);


// Revisar tokens inactivos cada 30 segundos y liberarlos si no hay latido en 60s
setInterval(async () => {
  try {
    await liberarTokensInactivos(60); // segundos sin latido antes de liberar
  } catch (err) {
    console.error("Error liberando tokens automáticamente:", err);
  }
}, 30000); // ejecuta cada 30s

app.listen(PORT, () => console.log(`Server app in port ${PORT}!✨`));
