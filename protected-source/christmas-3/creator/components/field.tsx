import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';
import styles from './field.module.css';

interface FieldShellProps {
  label: string;
  hint?: string;
  children: (id: string) => ReactNode;
  counter?: string;
}

function FieldShell({ label, hint, counter, children }: FieldShellProps) {
  const id = useId();
  return (
    <div className={styles.field}>
      <div className={styles.row}>
        <label htmlFor={id} className={styles.label}>{label}</label>
        {counter ? <span className={styles.counter}>{counter}</span> : null}
      </div>
      {children(id)}
      {hint ? <p className={styles.hint}>{hint}</p> : null}
    </div>
  );
}

/** Props for {@link TextField}. */
export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
}

/**
 * Labelled single-line input.
 * @param props - label, value and change handler
 * @returns a form field
 */
export function TextField({ label, hint, value, onChange, maxLength, ...rest }: TextFieldProps) {
  return (
    <FieldShell label={label} hint={hint} counter={maxLength ? `${value.length}/${maxLength}` : undefined}>
      {(id) => <input id={id} className={styles.input} value={value} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} {...rest} />}
    </FieldShell>
  );
}

/** Props for {@link TextArea}. */
export interface TextAreaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
}

/**
 * Labelled multi-line input.
 * @param props - label, value and change handler
 * @returns a form field
 */
export function TextArea({ label, hint, value, onChange, maxLength, rows = 4, ...rest }: TextAreaProps) {
  return (
    <FieldShell label={label} hint={hint} counter={maxLength ? `${value.length}/${maxLength}` : undefined}>
      {(id) => <textarea id={id} className={`${styles.input} ${styles.area}`} rows={rows} value={value} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} {...rest} />}
    </FieldShell>
  );
}
