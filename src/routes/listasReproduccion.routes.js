import { Router } from "express";
import { autenticacion } from "../middleware/auth.js";
import {
  crearListaReproduccion,
  listarListasReproduccion,
  añadirContenidoMul,
  verCancionesLista,
  deleteContenidoMul,
  verListaPaquete,
  CambiarListaPaqueteC,
  verListasUser,
  verListasRecursos,
  verArchivosCarpeta,
  crearListaRecursos,
  añadirRecursoLista,
  obtenerListaRecursosPorId,
  obtenerListaReproduccionPorId,
} from "../controller/listaReproduccionController.js";
const router = Router();

router.get("/", listarListasReproduccion);
router.post("/", crearListaReproduccion);
router.post("/recursos", crearListaRecursos);
router.post("/addRecurso", añadirRecursoLista);
router.post("/addContenido", añadirContenidoMul);
router.get("/:lista_reproduccion_fk", verCancionesLista);
router.get("/lista-usuario/:user", verListasUser);
router.get("/lista-carpeta/:carpeta", verArchivosCarpeta);
router.get("/lista-recursos/:enlace", verListasRecursos);
router.get("/ver-paquete/:paqueteId", verListaPaquete);
router.delete("/:id", deleteContenidoMul);
router.post("/actualizar-paquete", CambiarListaPaqueteC);
router.get("/carpetas/:id", obtenerListaRecursosPorId);
router.get("/playlist/:id", obtenerListaReproduccionPorId);

export default router;

