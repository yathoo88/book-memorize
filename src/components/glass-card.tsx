import { ReactNode } from "react";
import styles from "./glass-card.module.css";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export function GlassCard({
  children,
  className = "",
  hover = true,
}: GlassCardProps) {
  const cardClass = hover ? styles.cardHover : styles.card;

  return (
    <div className={`${cardClass} ${className}`}>
      {children}
    </div>
  );
}
