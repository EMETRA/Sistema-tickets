import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Divisor } from "./index";

const META: Meta<typeof Divisor> = {
    title: "Atoms/Divider",
    component: Divisor,
    tags: ["autodocs"],
    argTypes: {
        orientation: {
            control: { type: "radio" },
            options: ["horizontal", "vertical"],
        },
    },
};

export default META;
type Historia = StoryObj<typeof META>;

export const Horizontal: Historia = {
    args: {
        orientation: "horizontal",
    },
    render: (args) => (
        <div style={{ width: "400px" }}>
            <p style={{ fontFamily: "Montserrat" }}>Texto Superior</p>
            <Divisor {...args} />
            <p style={{ fontFamily: "Montserrat" }}>Texto Inferior</p>
        </div>
    ),
};

export const Vertical: Historia = {
    args: {
        orientation: "vertical",
    },
    render: (args) => (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                height: "50px",
                fontFamily: "Montserrat",
            }}
        >
            <span style={{ fontFamily: "Montserrat" }}>Sección A</span>
            <Divisor {...args} />
            <span style={{ fontFamily: "Montserrat" }}>Sección B</span>
        </div>
    ),
};
