// Turns the readable files in source/ into the scrambled files in public/ that visitors get.
import { cp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { minify as js } from "terser";
import { minify as html } from "html-minifier-terser";

await rm("public", { recursive: true, force: true });
await cp("source", "public", { recursive: true });
for (const name of await readdir("public", { recursive: true })) {
  const path = "public/" + name;
  if (name.endsWith(".js")) await writeFile(path, (await js(await readFile(path, "utf8"))).code);
  if (name.endsWith(".html")) await writeFile(path, await html(await readFile(path, "utf8"),
    { collapseWhitespace: true, conservativeCollapse: true, removeComments: true, minifyCSS: true, minifyJS: true }));
}

const { uvPath } = await import("@titaniumnetwork-dev/ultraviolet");
const { epoxyPath } = await import("@mercuryworkshop/epoxy-transport");
const { baremuxPath } = await import("@mercuryworkshop/bare-mux/node");

for (const [from, to] of [[uvPath, "public/uv"], [epoxyPath, "public/epoxy"], [baremuxPath, "public/baremux"]]) {
  await cp(from, to, { recursive: true, force: false });
}
