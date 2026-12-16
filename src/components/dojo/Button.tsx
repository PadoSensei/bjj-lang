import React from 'react';
import { ActivityIndicator, Pressable, PressableProps, Text } from 'react-native';
import { cn } from './cn';

export type DojoButtonVariant = 'primary' | 'secondary' | 'quiet';
export type DojoButtonSize = 'sm' | 'md' | 'lg';

/** Minimum touch target height in dp for each size (never below 44). */
export const BUTTON_MIN_HEIGHT: Record<DojoButtonSize, number> = { sm: 44, md: 44, lg: 52 };

const SIZE_CLASS: Record<DojoButtonSize, string> = {
  sm: 'px-4 py-2',
  md: 'px-5 py-2.5',
  lg: 'px-6 py-3',
};

const VARIANT_CLASS: Record<DojoButtonVariant, string> = {
  primary: 'bg-ink active:bg-ink-muted',
  secondary: 'border border-ink bg-transparent active:bg-line',
  quiet: 'bg-transparent active:bg-line',
};

const TEXT_VARIANT_CLASS: Record<DojoButtonVariant, string> = {
  primary: 'text-paper',
  secondary: 'text-ink',
  quiet: 'text-ink',
};

const TEXT_SIZE_CLASS: Record<DojoButtonSize, string> = {
  sm: 'text-body-sm',
  md: 'text-body',
  lg: 'text-body-lg',
};

export function buttonClassName(variant: DojoButtonVariant, size: DojoButtonSize, inactive: boolean): string {
  return cn('flex-row items-center justify-center rounded-sm', SIZE_CLASS[size], VARIANT_CLASS[variant], inactive && 'opacity-50');
}

export function buttonTextClassName(variant: DojoButtonVariant, size: DojoButtonSize): string {
  return cn('font-body-semibold text-center', TEXT_SIZE_CLASS[size], TEXT_VARIANT_CLASS[variant]);
}

export interface DojoButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  title: string;
  variant?: DojoButtonVariant;
  size?: DojoButtonSize;
  loading?: boolean;
  disabled?: boolean;
  /** Extra layout classes, for example `flex-1`. */
  className?: string;
  testID?: string;
}

/** Dojo-style button: filled ink, outlined, or quiet. Same props as the older `Button`. */
export const Button: React.FC<DojoButtonProps> = ({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className,
  testID,
  ...pressableProps
}) => {
  const isInteractive = !disabled && !loading;

  return (
    <Pressable
      testID={testID}
      disabled={!isInteractive}
      accessibilityRole="button"
      accessibilityState={{ disabled: !isInteractive, busy: loading }}
      className={cn(buttonClassName(variant, size, disabled), className)}
      style={{ minHeight: BUTTON_MIN_HEIGHT[size] }}
      {...pressableProps}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? '#F6F2EA' : '#1B1B1B'}
          testID={testID ? `${testID}-loading` : 'button-loading'}
        />
      ) : (
        <Text className={buttonTextClassName(variant, size)}>{title}</Text>
      )}
    </Pressable>
  );
};
