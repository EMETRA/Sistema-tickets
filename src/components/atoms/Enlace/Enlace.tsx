"use client";
import React from "react";
import NextLink from "next/link";
import styles from "./Enlace.module.scss";
import classNames from "classnames";

interface PropsEnlace {
    children: React.ReactNode;
    href: string;
    className?: string;
}

export const Enlace = ({ children, href, className }: PropsEnlace) => {
    return (
        <NextLink href={href} className={classNames(styles.link, className)}>
            {children}
        </NextLink>
    );
};
export default Enlace;
