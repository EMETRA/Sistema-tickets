import type { Meta } from "@storybook/nextjs-vite";
import { EncabezadoPerfil } from "./index";
import { useState } from "react";

const META: Meta<typeof EncabezadoPerfil> = {
    title: "Organisms/EncabezadoPerfil",
    component: EncabezadoPerfil,
};

export default META;

export const Predeterminado = () => {
    const [v_vista, fn_asignarVista] = useState("perfil");

    return (
        <EncabezadoPerfil
            bannerSrc="/images/city.png"
            initials="G"
            name="Gildder Alberto Caceres Urizar"
            role="Administrador"
            switchOptions={[
                { label: "Perfil", value: "perfil" },
                { label: "Mantenimiento", value: "mantenimiento" },
            ]}
            switchValue={v_vista}
            onSwitchChange={fn_asignarVista}
        />
    );
};
