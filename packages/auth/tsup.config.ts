import { nimasuTsup } from "@nimasu/tsup-config";
import { defineConfig } from "tsup";

export default defineConfig(nimasuTsup({ entry: ["src/index.ts","src/server.ts","src/client.ts"] }));

