import Link from "next/link";
import styles from "@/components/templates/PaginaPlataforma/PaginaPlataforma.module.scss";
export default function AplicacionRetirada() {
    return (
        <section className={styles.card}>
            <h1>Aplicación en desuso</h1>
            <p>Este proceso fue retirado del catálogo institucional. Su información histórica se conserva.</p>
            <Link href="/aplicaciones">Volver a aplicaciones</Link>
        </section>
    );
}
