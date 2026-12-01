export interface PropsEnviarMensaje {
    onSend: (message: string, files: File[]) => Promise<void> | void;
    placeholder?: string;
    disabled?: boolean;
    className?: string;
}
