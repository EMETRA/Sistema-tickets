#!/usr/bin/env node
// Solo laboratorio de loopback. No introduce rutas ni accesos alternativos en producción.
const http = require("node:http");
const net = require("node:net");
const path = require("node:path");
const fs = require("node:fs");
const { spawn } = require("node:child_process");
const { randomUUID } = require("node:crypto");
const { once } = require("node:events");
const { createLab: fn_crearLab } = require("./servidor.cjs");
const { page: fn_obtenerPagina, sessionPage: fn_obtenerPaginaSesion, banner: fn_obtenerBanner } = require("./interfaz.cjs");
const RAIZ = path.resolve(__dirname, "../..");
function fn_obtenerCatalogoEjemplo() {
  const v_carga = require(path.join(RAIZ, "test/integracion/load-ts.cjs"))(RAIZ);
  return v_carga("src/compartido/api/graphql/aplicaciones/catalogoApps.ficticio.ts").CATALOGO_FICTICIO_APPS;
}
const fn_escuchar = async (server, port) => {
  server.listen(port, "127.0.0.1");
  await once(server, "listening");
};
async function fn_iniciar(options = {}) {
  const v_puerto = Number(options.port || process.env.TICKETS_LAB_PORT || 3030);
  if (!Number.isInteger(v_puerto) || v_puerto < 1024 || v_puerto > 65532)
    throw Error("TICKETS_LAB_PORT debe estar entre 1024 y 65532.");
  const v_puertoApi = v_puerto + 2,
    v_siguientePuerto = v_puerto + 1,
    v_base = "http://127.0.0.1:" + v_puerto;
  const v_archivo = options.file || path.join(RAIZ, ".laboratorio", "estado.json");
  const v_siguienteRuta = path.join(RAIZ, "node_modules/next/dist/bin/next");
  if (!fs.existsSync(v_siguienteRuta))
    throw Error("Primero ejecuta pnpm install --frozen-lockfile.");
  // Reservar los tres puertos antes de iniciar Next. Nunca detener un proceso ajeno.
  for (const v_p of [v_puerto, v_siguientePuerto, v_puertoApi]) {
    const v_verificacion = net.createServer();
    await fn_escuchar(v_verificacion, v_p);
    await new Promise((resolve) => v_verificacion.close(resolve));
  }
  const v_lab = await fn_crearLab(v_archivo, { graphql: options.graphql, incidentToken:options.incidentToken, incident:options.incident });
  await fn_escuchar(v_lab.server, v_puertoApi);
  const v_nonce = randomUUID(),
    v_baseApi = "http://127.0.0.1:" + v_puertoApi;
  const v_compilado = options.compiled || process.argv.includes("--compilado");
  const v_hijo = spawn(
    process.execPath,
    [
      v_siguienteRuta,
      v_compilado ? "start" : "dev",
      ...(!v_compilado ? ["--webpack"] : []),
      "-p",
      String(v_siguientePuerto),
      "-H",
      "127.0.0.1",
    ],
    {
      cwd: RAIZ,
      env: {
        ...process.env,
        NODE_ENV: v_compilado ? "production" : "development",
        TICKETS_LOCAL_LAB: v_compilado ? "0" : "1",
        GRAPHQL_ENDPOINT: v_baseApi + "/graphql",
        TICKETS_API_URL: v_baseApi,
        NEXT_PUBLIC_TICKETS_API_URL: v_baseApi,
        NEXT_PUBLIC_AUTH_API_URL: v_baseApi,
        NEXT_PUBLIC_API_URL: v_baseApi,
        AUTH_RECOVERY_BASE_URL: v_baseApi,
        AUTH_API_URL: v_baseApi,
        TICKETS_PLATFORM_ENABLED: "true",
        TICKETS_PANEL_ERROR_TOKEN: options.incidentToken || '',
        TICKETS_ERROR_QUEUE_DIR: path.join(path.dirname(v_archivo),'incidents-pending'),
        NEXT_TELEMETRY_DISABLED: "1",
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  v_hijo.stdout.on("data", (b) => process.stdout.write(b));
  v_hijo.stderr.on("data", (b) => process.stderr.write(b));
  const v_sockets = new Set();
  const v_gateway = http.createServer(async (req, res) => {
    try {
      const v_host = req.headers.host || "";
      if (!/^127\.0\.0\.1:\d+$/.test(v_host)) {
        res.writeHead(403);
        return res.end("Abrir el laboratorio desde 127.0.0.1.");
      }
      const v_url = new URL(req.url, v_base),
        fn_obtenerHtml = (value, status = 200) => {
          res.writeHead(status, {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
            "Referrer-Policy": "no-referrer",
          });
          res.end(value);
        };
      if (v_url.pathname.startsWith("/__laboratorio")) {
        const fn_obtenerExtras = () => ({
          catalogo: Object.keys(v_lab.state.data.applicationCatalog || {}).length > 0,
          activos: !!v_lab.state.data.assetExample,
        });
        if (req.method === "POST") {
          // La página de controles usa Referrer-Policy: no-referrer, por lo que
          // algunos navegadores envían Origin "null"; el nonce sigue protegiendo.
          if (req.headers.origin && req.headers.origin !== v_base && req.headers.origin !== "null") {
            res.writeHead(403);
            return res.end("Origen inválido.");
          }
          let v_crudo = "";
          for await (const v_b of req) {
            v_crudo += v_b;
            if (v_crudo.length > 5000) throw Error("Formulario demasiado grande.");
          }
          const v_formulario = new URLSearchParams(v_crudo);
          if (v_formulario.get("nonce") !== v_nonce) {
            res.writeHead(403);
            return res.end("Control de laboratorio inválido.");
          }
          if (v_url.pathname === "/__laboratorio/activos") {
            const v_esCarga = v_formulario.get("accion") === "cargar";
            const v_activos = require("./activos-ejemplo.cjs");
            await v_lab.state.change((s) => {
              if (v_esCarga) v_activos.seedAssets(s, s.ids);
              else v_activos.removeAssets(s);
            });
            return fn_obtenerHtml(
              fn_obtenerPagina(
                v_lab.state.data.users,
                v_nonce,
                v_esCarga
                  ? "Datos de ejemplo cargados: Activos Fijos simulado, fichas, mantenimientos, red y portafolio de sistemas."
                  : "Datos de ejemplo retirados.",
                fn_obtenerExtras(),
              ),
            );
          }
          if (v_url.pathname === "/__laboratorio/catalogo") {
            const v_esCarga = v_formulario.get("accion") === "cargar";
            const v_catalogo = v_esCarga ? fn_obtenerCatalogoEjemplo() : {};
            await v_lab.state.change((s) => {
              s.applicationCatalog = v_catalogo;
            });
            return fn_obtenerHtml(
              fn_obtenerPagina(
                v_lab.state.data.users,
                v_nonce,
                v_esCarga
                  ? "Catálogo de ejemplo cargado. Entra con un perfil y abre Aplicaciones."
                  : "Catálogo vaciado.",
                fn_obtenerExtras(),
              ),
            );
          }
          if (v_url.pathname === "/__laboratorio/reiniciar") {
            await v_lab.state.reset();
            v_lab.sessions?.clear();
            return fn_obtenerHtml(
              fn_obtenerPagina(
                v_lab.state.data.users,
                v_nonce,
                "Datos ficticios restaurados. Elige un perfil para continuar.",
              ),
            );
          }
          if (
            v_url.pathname === "/__laboratorio/fallo" &&
            [
              "/platform/records",
              "/platform/metrics",
              "/platform/tickets",
            ].includes(v_formulario.get("ruta"))
          ) {
            v_lab.failures.push({ ruta: v_formulario.get("ruta"), restantes: 1 });
            return fn_obtenerHtml(
              fn_obtenerPagina(
                v_lab.state.data.users,
                v_nonce,
                "Fallo preparado. Entra con un perfil y abre el recurso elegido.",
              ),
            );
          }
        }
        if (v_url.pathname === "/__laboratorio/entrar") {
          const { token: v_token, user: v_usuario } = v_lab.createSession(
            Number(v_url.searchParams.get("usuario")),
          );
          return fn_obtenerHtml(fn_obtenerPaginaSesion(v_token, v_usuario));
        }
        return fn_obtenerHtml(fn_obtenerPagina(v_lab.state.data.users, v_nonce, "", fn_obtenerExtras()));
      }
      if (
        v_url.pathname === "/" &&
        !req.headers.cookie?.includes("auth_token=laboratorio-")
      ) {
        res.writeHead(302, { Location: "/__laboratorio" });
        return res.end();
      }
      if (
        v_url.pathname.startsWith("/api/") &&
        !(typeof options.graphql === "function" && /^\/api\/MOD(?:01|04|05|06|07|08)\//.test(v_url.pathname)) &&
        !/^\/api\/(platform(?:\/|$)|graphql$|apps-catalog$|ticket(?:\/|$)|tickets(?:\/|$)|ticket-(?:categories|priorities|statuses|tag-catalog|tags|comments)(?:\/|$)|perfil-equipo$)/.test(
          v_url.pathname,
        )
      ) {
        res.writeHead(501, { "Content-Type": "application/json" });
        return res.end(
          JSON.stringify({
            message:
              "Esta integración está fuera del laboratorio local. No se contactó ningún servicio externo.",
          }),
        );
      }
      const v_origen = http.request(
        {
          hostname: "127.0.0.1",
          port: v_siguientePuerto,
          path: req.url,
          method: req.method,
          headers: {
            ...req.headers,
            host: "127.0.0.1:" + v_siguientePuerto,
            "accept-encoding": "identity",
          },
        },
        (response) => {
          const v_encabezados = {
            ...response.headers,
            "Cache-Control": "no-store",
            "Content-Security-Policy":
              "connect-src 'self' ws://127.0.0.1:* http://127.0.0.1:*; img-src 'self' data: blob:; media-src 'self' blob:; frame-src 'self' blob:",
          };
          if ((v_encabezados["content-type"] || "").includes("text/html")) {
            const v_fragmentos = [];
            response.on("data", (b) => v_fragmentos.push(b));
            response.on("end", () => {
              let v_valor = Buffer.concat(v_fragmentos).toString("utf8");
              v_valor = v_valor.replace("</body>", fn_obtenerBanner() + "</body>");
              delete v_encabezados["content-length"];
              delete v_encabezados["content-encoding"];
              res.writeHead(response.statusCode, v_encabezados);
              res.end(v_valor);
            });
          } else {
            res.writeHead(response.statusCode, v_encabezados);
            response.pipe(res);
          }
        },
      );
      v_origen.on("error", () => {
        if (!res.headersSent)
          res.writeHead(503, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Next todavía está iniciando. Espera unos segundos y recarga.");
      });
      req.pipe(v_origen);
    } catch {
      if (!res.headersSent) res.writeHead(400);
      res.end("No se pudo procesar el control local.");
    }
  });
  v_gateway.on("connection", (socket) => {
    v_sockets.add(socket);
    socket.once("close", () => v_sockets.delete(socket));
  });
  v_gateway.on("upgrade", (req, socket, head) => {
    const v_origen = net.connect(v_siguientePuerto, "127.0.0.1", () => {
      v_origen.write(
        `${req.method} ${req.url} HTTP/${req.httpVersion}\r\n${Object.entries(
          req.headers,
        )
          .map(([k, v]) => `${k}: ${v}`)
          .join("\r\n")}\r\n\r\n`,
      );
      if (head.length) v_origen.write(head);
      socket.pipe(v_origen).pipe(socket);
    });
    v_origen.on("error", () => socket.destroy());
    socket.on("error", () => v_origen.destroy());
  });
  await fn_escuchar(v_gateway, v_puerto);
  let v_estaCerrado = false;
  const fn_cerrar = async () => {
    if (v_estaCerrado) return;
    v_estaCerrado = true;
    v_hijo.kill("SIGTERM");
    for (const v_socket of v_sockets) v_socket.destroy();
    v_gateway.closeAllConnections();
    v_lab.server.closeAllConnections();
    await Promise.all([
      new Promise((resolve) => v_gateway.close(resolve)),
      new Promise((resolve) => v_lab.server.close(resolve)),
    ]);
    await v_lab.state.pending;
  };
  v_hijo.once("exit", () => {
    void fn_cerrar();
  });
  console.log(
    "\nLABORATORIO LOCAL: " +
      v_base +
      "/__laboratorio\nDatos ficticios persistentes: " +
      v_archivo +
      "\nSolo loopback; sin Oracle, SMTP ni servicios de la oficina. Detener con Ctrl+C.\n",
  );
  return { close: fn_cerrar, lab: v_lab, base: v_base, child: v_hijo };
}
if (require.main === module)
  fn_iniciar()
    .then((instance) => {
      for (const v_sig of ["SIGINT", "SIGTERM"])
        process.once(v_sig, () => void instance.close());
    })
    .catch((e) => {
      console.error(
        "LABORATORIO_NO_INICIADO: " +
          (e.code === "EADDRINUSE"
            ? "Uno de los tres puertos está ocupado. Usa otro TICKETS_LAB_PORT."
            : e.message),
      );
      process.exitCode = 1;
    });
module.exports = { start: fn_iniciar };
