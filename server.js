import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import express from "express";
import { uvPath } from "@titaniumnetwork-dev/ultraviolet";
import { epoxyPath } from "@mercuryworkshop/epoxy-transport";
import { baremuxPath } from "@mercuryworkshop/bare-mux/node";
import { server as wisp } from "@mercuryworkshop/wisp-js/server";
// Stop visitors from using the proxy to reach your own machine or private network.
Object.assign(wisp.options, { allow_private_ips: false, allow_loopback_ips: false });

const app = express();

// Our files come first so public/uv/uv.config.js replaces the packaged one.
app.use(express.static(fileURLToPath(new URL("./public", import.meta.url))));
app.use("/uv", express.static(uvPath));
app.use("/epoxy", express.static(epoxyPath));
app.use("/baremux", express.static(baremuxPath));

const server = createServer(app);
server.on("upgrade", (req, socket, head) => {
  if (req.url.startsWith("/wisp/")) wisp.routeRequest(req, socket, head);
  else socket.destroy();
});
const port = process.env.PORT || 8080;
server.listen(port, () => console.log(`Eaglet running at http://localhost:${port}`));

export default server;
