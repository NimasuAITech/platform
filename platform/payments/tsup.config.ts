import { nimasuTsup } from "@nimasu/tsup-config";
import { defineConfig } from "tsup";

export default defineConfig(nimasuTsup({ entry: ["src/index.ts","src/interface.ts","src/providers/stripe.ts"] }));

