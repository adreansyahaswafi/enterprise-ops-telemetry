import type { ComponentProps } from 'react';
import { Button as UiButton } from '@/components/ui/button';

const VARIANTS = { primary: 'default', secondary: 'outline', danger: 'destructive' } as const;

type ButtonProps = Omit<ComponentProps<'button'>, 'className'> & {
  className?: string;
  intent?: keyof typeof VARIANTS;
  size?: 'sm' | 'md';
};

export function Button({
  intent = 'primary',
  size = 'md',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <UiButton
      type={type}
      variant={VARIANTS[intent]}
      size={size === 'sm' ? 'sm' : 'default'}
      {...props}
    />
  );
}
