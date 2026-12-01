export interface PropsModalSeleccionUsuario {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (selectedUserId: string) => void;
}
