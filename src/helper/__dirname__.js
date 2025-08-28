import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
// __dirname = src/helper → sube a src
const dirnamePath = join(dirname(__filename), "..");

export { dirnamePath };
