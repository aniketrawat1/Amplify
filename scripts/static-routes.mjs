// Keep direct visits and reloads working on static hosts without SPA rewrites.
import { mkdir, copyFile } from "node:fs/promises";
for (const route of ["cart", "saved", "login"]) {
  await mkdir(`dist/${route}`, { recursive: true });
  await copyFile("dist/index.html", `dist/${route}/index.html`);
}
