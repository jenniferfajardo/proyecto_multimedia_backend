import { Router } from "express";
import { registrarBanner, listarBanners, mostrarBanners, actualizarPosiciones } from "../controller/bannerController.js";
import { guardarArchivoAlCargar } from "../middleware/cargarArchivo.js";

const router = Router();

router.get("/", mostrarBanners);
router.get("/infobBanners", listarBanners);
// router.get("/:id", listarEmpresa);
router.patch("/actualizarPosiciones", actualizarPosiciones);
router.post("/", guardarArchivoAlCargar,registrarBanner);
// router.patch("/:id", actualizarEmpresa);

export default router;

