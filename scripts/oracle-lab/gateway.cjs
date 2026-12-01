// Entrada local para el Panel REAL + APIs REALES + Oracle local.
// La contraseña se valida en Auth; no se generan JWT ni permisos en este proceso.
const http = require("node:http");
const net = require("node:net");
const { randomUUID } = require("node:crypto");
const { sessionPage: fn_obtenerPaginaSesion } = require("../laboratorio/interfaz.cjs");
const CUENTAS = [
  "admin",
  "secretaria",
  "jefatura",
  "tecnico",
  "desarrollador",
  "devops",
  "usuario",
];
async function fn_iniciar(c) {
  const v_base = `http://127.0.0.1:${c.panelPort}`,
    v_api = `http://127.0.0.1:${c.apiPort}`,
    v_nonce = randomUUID(),
    v_sockets = new Set();
  const fn_obtenerPortada = (error) =>
    `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Tickets · Oracle local</title><style>body{font:16px system-ui;background:#f4f6fb;color:#263b58}main{max-width:700px;margin:50px auto;padding:24px}form{display:grid;gap:16px;background:white;border:1px solid #d8dfed;padding:28px;border-radius:16px}input,button{font:inherit;padding:12px;border-radius:8px;border:1px solid #c6d2e8}button{background:#4560ee;color:white}aside{background:#fff1c2;padding:18px;border-radius:12px;line-height:1.6}p{line-height:1.7}</style><main><h1>Sistema Tickets con Oracle local</h1><aside>Panel y APIs reales con datos ficticios en Oracle Free. El CAPTCHA externo se omite mediante la configuración local existente; usuario, contraseña, JWT y permisos se validan en Auth y Oracle.</aside><p>Usuarios: ${CUENTAS.map((a) => a + "@laboratorio.invalid").join(", ")}.<br>Contraseña de prueba: <strong>PruebasTickets2026!</strong></p>${error ? '<p role="alert">No se pudo iniciar sesión. Revisa las credenciales y que las APIs hayan terminado de iniciar.</p>' : ""}<form method="post" action="/__oracle/login"><input type="hidden" name="nonce" value="${v_nonce}"><label>Correo de prueba<input style="display:block;width:95%" name="correo" type="email" required value="admin@laboratorio.invalid" list="cuentas"></label><datalist id="cuentas">${CUENTAS.map((a) => `<option value="${a}@laboratorio.invalid">`).join("")}</datalist><label>Contraseña<input style="display:block;width:95%" name="clave" type="password" required value="PruebasTickets2026!" autocomplete="off"></label><button>Ingresar con Auth real</button></form><p><a href="http://127.0.0.1:${c.mailPort}">Abrir buzón local de pruebas</a>. Todos los correos se capturan aquí; no se entrega correo fuera del laboratorio.</p><p>La base tiene la estructura real (diccionario de datos y esquemas antiguos) con datos ficticios. SAT, Noticias (api-portal) y otros servicios externos no están en el laboratorio: esas pantallas muestran su error. Guía: api-tickets/laboratorio/oracle/README.md.</p></main></html>`;
  const v_banner = `<aside style="position:fixed;z-index:99999;top:0;left:0;right:0;background:#dff6e8;color:#164e35;font:12px system-ui;text-align:center;padding:5px">ORACLE LOCAL REAL · DATOS FICTICIOS · <a href="/__oracle">Cambiar usuario</a> · <a href="http://127.0.0.1:${c.mailPort}" target="_blank" rel="noreferrer">Buzón local</a></aside>`;
  const v_servidor = http.createServer(async (req, res) => {
    const fn_obtenerHtml = (value, status = 200) => {
      res.writeHead(status, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "Referrer-Policy": "same-origin",
      });
      res.end(value);
    };
    try {
      if (req.headers.host !== `127.0.0.1:${c.panelPort}`) {
        res.writeHead(403);
        return res.end("Abrir desde 127.0.0.1.");
      }
      const v_u = new URL(req.url, v_base);
      if (v_u.pathname === "/") {
        res.writeHead(302, { Location: "/__oracle" });
        return res.end();
      }
      if (v_u.pathname === "/__oracle") return fn_obtenerHtml(fn_obtenerPortada());
      if (v_u.pathname === "/__oracle/login" && req.method === "POST") {
        if (req.headers.origin && req.headers.origin !== v_base)
          return fn_obtenerHtml(fn_obtenerPortada(true), 403);
        let v_crudo = "";
        for await (const v_b of req) {
          v_crudo += v_b;
          if (v_crudo.length > 5000) return fn_obtenerHtml(fn_obtenerPortada(true), 413);
        }
        const v_formulario = new URLSearchParams(v_crudo);
        if (
          v_formulario.get("nonce") !== v_nonce ||
          !/@laboratorio\.invalid$/i.test(v_formulario.get("correo") || "")
        )
          return fn_obtenerHtml(fn_obtenerPortada(true), 400);
        const fn_obtenerConsulta = async (query, variables, token) => {
          const v_r = await fetch(v_api + "/graphql", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: "Bearer " + token } : {}),
            },
            body: JSON.stringify({ query, variables }),
            signal: AbortSignal.timeout(25000),
          });
          const v_json = await v_r.json();
          if (!v_r.ok || v_json.errors?.length) throw Error("Login no disponible");
          return v_json.data;
        };
        const v_inicioSesion = await fn_obtenerConsulta(
          "mutation($input:LoginInput!){login(input:$input){token}}",
          { input: { email: v_formulario.get("correo"), clave: v_formulario.get("clave") } },
        );
        const v_token = v_inicioSesion.login.token,
          v_usuario = (
            await fn_obtenerConsulta(
              "query{usuario{id_usuario nombre email rol departamento permisos}}",
              {},
              v_token,
            )
          ).usuario;
        return fn_obtenerHtml(fn_obtenerPaginaSesion(v_token, v_usuario));
      }
      const v_origen = http.request(
        {
          hostname: "127.0.0.1",
          port: c.nextPort,
          path: req.url,
          method: req.method,
          headers: {
            ...req.headers,
            host: `127.0.0.1:${c.nextPort}`,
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
              const v_valor = Buffer.concat(v_fragmentos)
                .toString("utf8")
                .replace("</body>", v_banner + "</body>");
              delete v_encabezados["content-length"];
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
        if (!res.headersSent) res.writeHead(503);
        res.end("El Panel está iniciando. Espera y recarga.");
      });
      req.pipe(v_origen);
    } catch {
      return fn_obtenerHtml(fn_obtenerPortada(true), 503);
    }
  });
  v_servidor.on("connection", (socket) => {
    v_sockets.add(socket);
    socket.once("close", () => v_sockets.delete(socket));
  });
  v_servidor.on("upgrade", (req, socket, head) => {
    const v_p = net.connect(c.nextPort, "127.0.0.1", () => {
      v_p.write(
        `${req.method} ${req.url} HTTP/${req.httpVersion}\r\n${Object.entries(
          req.headers,
        )
          .map(([k, v]) => `${k}: ${v}`)
          .join("\r\n")}\r\n\r\n`,
      );
      if (head.length) v_p.write(head);
      socket.pipe(v_p).pipe(socket);
    });
    v_p.on("error", () => socket.destroy());
    socket.on("error", () => v_p.destroy());
  });
  await new Promise((resolve, reject) => {
    v_servidor.once("error", reject);
    v_servidor.listen(c.panelPort, "127.0.0.1", resolve);
  });
  return {
    close: () =>
      new Promise((resolve) => {
        for (const v_s of v_sockets) v_s.destroy();
        v_servidor.close(resolve);
      }),
  };
}
module.exports = { start: fn_iniciar };
