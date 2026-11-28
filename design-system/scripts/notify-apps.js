// Après `yalc push` : chaque app qui a installé socle-ui par yalc et déclare le script `socle:updated` le lance en
// arrière-plan (Alfred : recompiler et redéployer, puis proposer « Relancer »). Une app sans ce script n'est pas
// touchée. Journal : <dossier temporaire>/socle-updated-<app>.log.
import { spawn } from "node:child_process";
import { existsSync, openSync, readFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { basename, join } from "node:path";

const installations = join(homedir(), ".yalc", "installations.json");
const apps = existsSync(installations) ? (JSON.parse(readFileSync(installations, "utf8"))["socle-ui"] ?? []) : [];
for (const app of apps) {
  const manifest = join(app, "package.json");
  if (!existsSync(manifest)) continue;
  const scripts = JSON.parse(readFileSync(manifest, "utf8")).scripts ?? {};
  if (!scripts["socle:updated"]) continue;
  const log = join(tmpdir(), `socle-updated-${basename(app)}.log`);
  const out = openSync(log, "a");
  spawn("pnpm", ["run", "socle:updated"], { cwd: app, detached: true, stdio: ["ignore", out, out] }).unref();
  console.log(`socle:updated lancé dans ${app} (journal : ${log})`);
}
