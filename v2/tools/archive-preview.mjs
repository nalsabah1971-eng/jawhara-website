// The existing Pages job copies this directory to /preview/.
// Preserve old bookmarks without shipping the superseded model experiment.
import {mkdir,writeFile,rm} from "node:fs/promises";
await rm("dist",{recursive:true,force:true});
await mkdir("dist");
await writeFile("dist/index.html",`<!doctype html><html lang="en"><meta charset="utf-8"><title>Jawhara Al-Shuwaikh</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=../"><a href="../">Jawhara Al-Shuwaikh</a></html>`);
