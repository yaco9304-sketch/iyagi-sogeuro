import type { ButtonHTMLAttributes } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'quiet';
export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> & {
  variant?: ButtonVariant | undefined;
  className?: string | undefined;
  [dataAttribute: `data-${string}`]: string | boolean | undefined;
};

/** One real button for every screen. `story-button` and the variant name stay on the element for older rules and browser tests. */
export function Button({ variant = 'secondary', type = 'button', className, ...rest }: ButtonProps) {
  const classes = ['story-button', variant, 'ui-button', `ui-button--${variant}`, className].filter(Boolean).join(' ');
  return <button {...rest} type={type} className={classes} />;
}
