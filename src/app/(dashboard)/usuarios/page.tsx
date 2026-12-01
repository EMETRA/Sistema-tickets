import { redirect } from "next/navigation";

// La vista clásica se retiró: la ruta se conserva para enlaces guardados.
export default function Pagina() {
    redirect("/espacio/organizacion?view=personas");
}
