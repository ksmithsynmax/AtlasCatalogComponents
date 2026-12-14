import { ActionIcon, Tooltip, type FloatingPosition } from '@mantine/core';
import type { ReactNode } from 'react';
import { useBrand } from '../../../ThemeProvider';
import classes from './IconButton.module.css';

export interface IconButtonProps {
  /** Accessible name, also shown as the tooltip. */
  label: string;
  icon: ReactNode;
  onClick?: () => void;
  /** Square size in px. */
  size?: number;
  /** Circular with a border, e.g. the composer's send button. */
  round?: boolean;
  tooltipPosition?: FloatingPosition;
  /** Primary filled while on, e.g. Edit dashboard. */
  pressed?: boolean;
  disabled?: boolean;
}

/**
 * Quiet icon-only button for card surfaces. Hovers with the Border token, since
 * `--atlas-hover` matches the card color in dark mode.
 */
export function IconButton({
  label,
  icon,
  onClick,
  size = 28,
  round,
  tooltipPosition = 'top',
  pressed,
  disabled,
}: IconButtonProps) {
  const { brand } = useBrand();
  // Editorial is boxy: round controls become square rather than soft pills.
  const roundRadius = brand === 'editorial' ? '0' : 'var(--atlas-pill-radius)';
  return (
    <Tooltip label={label} position={tooltipPosition}>
      <ActionIcon
        variant={pressed ? 'filled' : 'transparent'}
        color={pressed ? 'primary' : undefined}
        size={size}
        radius="sm"
        style={round ? { borderRadius: roundRadius } : undefined}
        className={pressed ? undefined : classes.button}
        data-round={round || undefined}
        aria-label={label}
        aria-pressed={pressed}
        disabled={disabled}
        onClick={onClick}
      >
        {icon}
      </ActionIcon>
    </Tooltip>
  );
}
