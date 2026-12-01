import type { EntradaNombreIcono } from "../../atoms/Icono/tipos";

export interface PropsBarraSuperior {
    title: string;
    iconName: EntradaNombreIcono;
    userName: string;
    userRole: string;
    userAvatarUrl?: string;
    userStatus?: "online" | "offline";
    onSettingsClick?: () => void;
    onNotificationsClick?: () => void;
    onProfileClick?: () => void;
    className?: string;
    createTicketPath?: string;
    /** Si existe, "Crear ticket" abre la ventana en lugar de navegar. */
    onCreateTicket?: () => void;
    /** Abre el buscador global (aplicaciones, módulos, tickets y secciones). */
    onSearch: () => void;
    settingsPath?: string;
    notificationsPath?: string;
    onMenuClick?: () => void;
    menuOpen?: boolean;
    unit?: string;
    profilePath?: string;
    onChangeView?: () => void;
}
