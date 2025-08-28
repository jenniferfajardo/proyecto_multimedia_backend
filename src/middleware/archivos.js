import multer from "multer";
import { dirnamePath } from "../helper/__dirname__.js";
import { join } from "path";

const RUTAGUARDADO = dirnamePath;

export const guardarArchivo = multer.diskStorage({
  destination: (req, file, cb) => {
    const ruta = join(RUTAGUARDADO, "uploads");
    console.log("Ruta de guardado:", ruta);
    cb(null, ruta);
  },
  filename: (req, file, cb) => {
    const nombre = Date.now() + "_" + file.originalname;
    console.log("Nombre archivo:", nombre);
    cb(null, nombre);
  },
});

export const cargarArchivo = multer({ storage: guardarArchivo }).single("archivo");
