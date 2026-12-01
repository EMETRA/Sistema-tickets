import { PropsBarraSuperior } from "../../organisms/BarraSuperior/tipos";

export interface PropsPlantillaSistema {
    children: React.ReactNode;
    topBarProps: PropsBarraSuperior;
    className?: string;
}
