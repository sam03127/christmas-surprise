import type { ButtonHTMLAttributes, ReactNode } from 'react';
import styles from './button.module.css';

/** Props for {@link Button}. */
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** `primary` is filled gold, `ghost` is an outlined gold button, `quiet` is text only. */
  variant?: 'primary' | 'ghost' | 'quiet';
  size?: 'md' | 'lg';
  /** Optional icon placed before the label. */
  icon?: ReactNode;
}

/**
 * The single button style of the product: refined, gold and unhurried.
 * @param props - native button props plus variant, size and icon
 * @returns a themed button
 */
export function Button({ variant = 'primary', size = 'md', icon, className, children, ...rest }: ButtonProps) {
  const classes = [styles.button, styles[variant], styles[size], className].filter(Boolean).join(' ');
  return (
    <button type="button" className={classes} {...rest}>
      {icon ? <span className={styles.icon}>{icon}</span> : null}
      <span>{children}</span>
    </button>
  );
}
