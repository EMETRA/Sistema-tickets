import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Chat } from "./index";

const META: Meta<typeof Chat> = {
    title: "Organisms/Chat",
    component: Chat,
    tags: ["autodocs"],
};

export default META;
type Historia = StoryObj<typeof META>;

export const Predeterminado: Historia = {
    args: {
        ticketId: "12345",
    },
};

export const EjemploInteractivo = () => {
    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: "20px",
                padding: "20px",
                width: "80%",
                height: "300px",
            }}
        >
            <Chat ticketId="12345" />
        </div>
    );
};
