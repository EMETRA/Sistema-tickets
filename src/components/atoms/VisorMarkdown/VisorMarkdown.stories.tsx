import { Meta, StoryObj } from "@storybook/nextjs-vite";
import { VisorMarkdown } from "./VisorMarkdown";

const META: Meta<typeof VisorMarkdown> = {
    title: "atoms/VisorMarkdown",
    component: VisorMarkdown,
};

export default META;

export const Predeterminado: StoryObj<typeof VisorMarkdown> = {
    args: {
        content:
            " swqswqsqw **Probando jejej *wedewd <u>wddwded </u>~~<u>dwedwe</u>~~***\n\n- ***~~<u>dwiwjwd</u>~~***\n- ***~~<u>wdwedwe</u>~~***\n- Hola\n- w\n- sw\n- swq\n- swq\n- s\n- qws\n- qws\n- qws\n\nqsqwsqwx",
    },
};
