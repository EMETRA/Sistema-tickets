import type { DetalleJuzgado } from "@/features/juzgado/servicios/graphql/juzgado";
import { Boton } from "@/components/atoms/Boton";
import { AnalisisEvidencias } from "./AnalisisEvidencias";
import { EvidenciasCaso } from "./EvidenciasCaso";
import styles from "./DetalleJUZ01.module.scss";

type Caso = DetalleJuzgado["caso"];

const fn_obtenerFecha = (valor?: string | null) => {
    if (!valor) return "—";
    if (!valor.endsWith("Z")) return valor;
    return new Date(valor).toLocaleString("es-GT", { timeZone: "America/Guatemala" });
};

function Datos({ campos }: { campos: [string, string | null | undefined][] }) {
    return (
        <dl className={styles.pmtFacts}>
            {campos.map(([etiqueta, dato]) => (
                <div key={etiqueta}>
                    <dt>{etiqueta}</dt>
                    <dd>{dato || "—"}</dd>
                </div>
            ))}
        </dl>
    );
}

export function ConsultaMultaPmt({ caso, onBack }: { caso: Caso; onBack: () => void }) {
    const v_multa = caso.multa;
    if (!v_multa) return null;
    const v_monto =
        v_multa.monto && Number.isFinite(Number(v_multa.monto))
            ? new Intl.NumberFormat("es-GT", { style: "currency", currency: "GTQ" }).format(
                  Number(v_multa.monto),
              )
            : v_multa.monto;
    return (
        <div className={styles.mainContainer}>
            <header className={styles.pmtHeader}>
                <div>
                    <h2>
                        Multa {v_multa.serie}-{v_multa.numero}
                    </h2>
                    <p>
                        {v_multa.placa} · Caso {caso.codigoCaso}
                    </p>
                </div>
                <Boton variant="outlined" onClick={onBack}>
                    Volver a la consulta
                </Boton>
            </header>
            <div className={styles.pmtColumns}>
                <section className={styles.sectionCard} aria-labelledby="pmt-evidencias">
                    <h2 id="pmt-evidencias">Evidencias del aviso</h2>
                    <EvidenciasCaso
                        archivos={caso.evidenciasDenuncia
                            .filter((e) => e.estado === "DISPONIBLE")
                            .map((e) => ({
                                id: e.id,
                                name: "Evidencia " + e.id,
                                size: e.tamanoBytes,
                                mime: e.mime,
                                capturadaEn: e.capturadaEn,
                            }))}
                    />
                    <h3>Datos reportados</h3>
                    <Datos
                        campos={[
                            ["Placa", [caso.usoPlaca, caso.placa].join("-")],
                            ["Regla", caso.regla],
                            [
                                caso.procedimiento === "REVISION_PMT_V2"
                                    ? "Fecha de captura"
                                    : "Fecha del hecho",
                                fn_obtenerFecha(caso.fechaHecho),
                            ],
                            ["Recibido", fn_obtenerFecha(caso.registradaEn)],
                            [
                                "Lugar",
                                caso.lugar ||
                                    (caso.latitud && caso.longitud
                                        ? caso.latitud + ", " + caso.longitud
                                        : null),
                            ],
                            ["Observaciones", caso.observaciones],
                        ]}
                    />
                </section>
                <div className={styles.pmtRail}>
                    <section className={styles.sectionCard} aria-labelledby="pmt-multa">
                        <h2 id="pmt-multa">Multa emitida por PMT</h2>
                        <Datos
                            campos={[
                                ["Ciudad", v_multa.ciudad],
                                ["Regla aplicada", v_multa.regla],
                                ["Agente", v_multa.agente],
                                ["Fecha de la multa", fn_obtenerFecha(v_multa.fecha)],
                                ["Fecha de pago", fn_obtenerFecha(v_multa.fechaPago)],
                                ["Monto", v_monto],
                                ["Lugar", v_multa.lugar],
                                ["Fundamento", v_multa.fundamento],
                            ]}
                        />
                    </section>
                    <AnalisisEvidencias analisis={caso.analisisEvidencias} />
                </div>
            </div>
        </div>
    );
}
