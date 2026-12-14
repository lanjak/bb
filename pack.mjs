import { copyFile, mkdir, mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
const [, , repo, packageRoot, outDir] = process.argv;
const source = (path) => import(pathToFileURL(resolve(repo, "apps/server/src/services", path)).href);
const { createBbAppArtifactService } = await source("install/bb-app-artifact.ts");
const { createFullBbAppArtifactService } = await source("server-move/full-artifact.ts");
const options = {
  dataDir: await mkdtemp(join(tmpdir(), "bb-pack-")),
  serverEntryUrl: pathToFileURL(resolve(packageRoot, "server/dist/index.js")).href,
};
await mkdir(outDir, { recursive: true });
const host = await createBbAppArtifactService(options).getArtifact();
await copyFile(host.path, join(outDir, "host.tgz"));
const full = await createFullBbAppArtifactService(options).build();
await copyFile(full.path, join(outDir, "full.tgz"));
console.log(process.platform, host.size, full.sizeBytes);
