import { defineConfig } from "@medusajs/framework/utils";
import { config as loadLocalEnvironment } from "dotenv";
import { resolve } from "node:path";

loadLocalEnvironment({ path: resolve(process.cwd(), ".env.local") });

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    },
  },
  admin: {
    disable: process.env.DISABLE_MEDUSA_ADMIN === "true",
    backendUrl: process.env.MEDUSA_BACKEND_URL,
  },
  // The built-in `pp_system` provider is intentionally retained as the
  // manual/mock PaymentProvider until the principal selects a live processor.
});
