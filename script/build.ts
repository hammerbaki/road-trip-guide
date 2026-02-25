import { build as esbuild } from "esbuild";
import { build as viteBuild } from "vite";
import { rm, readFile, writeFile, cp, mkdir } from "fs/promises";

// server deps to bundle to reduce openat(2) syscalls
// which helps cold start times
const allowlist = [
  "@google/generative-ai",
  "axios",
  "connect-pg-simple",
  "cors",
  "date-fns",
  "drizzle-orm",
  "drizzle-zod",
  "express",
  "express-rate-limit",
  "express-session",
  "jsonwebtoken",
  "memorystore",
  "multer",
  "nanoid",
  "nodemailer",
  "openai",
  "passport",
  "passport-local",
  "pg",
  "stripe",
  "uuid",
  "ws",
  "xlsx",
  "zod",
  "zod-validation-error",
];

async function buildAll() {
  await rm("dist", { recursive: true, force: true });

  console.log("building client...");
  await viteBuild();

  console.log("building server...");
  const pkg = JSON.parse(await readFile("package.json", "utf-8"));
  const allDeps = [
    ...Object.keys(pkg.dependencies || {}),
    ...Object.keys(pkg.devDependencies || {}),
  ];
  const externals = allDeps.filter((dep) => !allowlist.includes(dep));

  await esbuild({
    entryPoints: ["server/index.ts"],
    platform: "node",
    bundle: true,
    format: "esm",
    outfile: "dist/index.mjs",
    banner: {
      js: [
        'import { createRequire as __banner_cR } from "module";',
        'import { fileURLToPath as __banner_fU } from "url";',
        'import { dirname as __banner_dn } from "path";',
        "const require = __banner_cR(import.meta.url);",
        "const __filename = __banner_fU(import.meta.url);",
        "const __dirname = __banner_dn(__filename);",
      ].join("\n"),
    },
    define: {
      "process.env.NODE_ENV": '"production"',
    },
    minify: true,
    external: externals,
    logLevel: "info",
  });

  console.log("creating CJS entry point wrapper...");
  await writeFile(
    "dist/index.cjs",
    'import("./index.mjs").catch(e => { console.error(e); process.exit(1); });\n',
    "utf-8",
  );

  console.log("copying server data files...");
  await mkdir("data", { recursive: true });
  await cp("server/data", "data", { recursive: true });
  await cp("server/rag/CAREER_rag_knowledge_base.jsonl", "dist/CAREER_rag_knowledge_base.jsonl");
  await cp("server/rag/kjobs_cases.jsonl", "dist/kjobs_cases.jsonl");
}

buildAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
