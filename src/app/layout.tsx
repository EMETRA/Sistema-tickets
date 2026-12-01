import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SCRIPT_ARRANQUE_TEMA } from "@/compartido/plataforma/theme";
import { AtributosTema } from "@/compartido/plataforma/theme-attributes";

// const geistSans = Geist({
//     variable: "--font-geist-sans",
//     subsets: ["latin"],
// });

// const geistMono = Geist_Mono({
//     variable: "--font-geist-mono",
//     subsets: ["latin"],
// });

// const montserrat = Montserrat({
//     subsets: ['latin'],
//     weight: ['400', '500', '600', '700'],
//     variable: '--font-montserrat',
// });

const MONTSERRAT = localFont({
    src: [
        { path: "../compartido/fuentes/Montserrat-Regular.woff2", weight: "400", style: "normal" },
        { path: "../compartido/fuentes/Montserrat-Medium.woff2", weight: "500", style: "normal" },
        { path: "../compartido/fuentes/Montserrat-SemiBold.woff2", weight: "600", style: "normal" },
        { path: "../compartido/fuentes/Montserrat-Bold.woff2", weight: "700", style: "normal" },
    ],
    variable: "--font-montserrat",
});

export const metadata: Metadata = {
    title: "Sistema Tickets - EMETRA",
    description: "Portal administrativo para la gestión de tickets del departamento de informática de EMETRA",
};

export default function PlantillaRaiz({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="es" suppressHydrationWarning>
            <head>
                {/* Aplica el tema guardado antes del primer pintado. */}
                <script dangerouslySetInnerHTML={{ __html: SCRIPT_ARRANQUE_TEMA }} />
            </head>
            <body className={MONTSERRAT.variable}>
                <AtributosTema />
                {children}
            </body>
        </html>
    );
}
