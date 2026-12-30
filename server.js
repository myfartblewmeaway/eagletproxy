import { randomBytes } from "node:crypto";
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

// Change the password by setting EAGLET_PASSWORD where you run the server.
const password = process.env.EAGLET_PASSWORD || "eaglefly";
const pass = "eaglet=" + randomBytes(24).toString("hex"); // handed out after a correct login
const allowed = req => (req.headers.cookie || "").split("; ").includes(pass);

app.post("/login", express.json({ limit: "1kb" }), (req, res) => {
  // The short wait slows down password guessing.
  if (req.body?.password !== password) return setTimeout(() => res.sendStatus(401), 1000);
  res.set("set-cookie", pass + "; HttpOnly; SameSite=Strict; Path=/").sendStatus(204);
});

// Our files come first so public/uv/uv.config.js replaces the packaged one.
app.use(express.static(fileURLToPath(new URL("./public", import.meta.url))));
app.use("/uv", express.static(uvPath));
app.use("/epoxy", express.static(epoxyPath));
app.use("/baremux", express.static(baremuxPath));

const server = createServer(app);
server.on("upgrade", (req, socket, head) => {
  if (req.url.startsWith("/wisp/") && allowed(req)) wisp.routeRequest(req, socket, head);
  else socket.destroy();
});
const port = process.env.PORT || 8080;
server.listen(port, () => console.log(`Eaglet running at http://localhost:${port}`));
