import type { SVGProps } from 'react';

export interface ZoomOutIconProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  /** Width and height in px. */
  size?: number;
}

/** Map zoom-out minus. Strokes with `currentColor`, so set `color` to theme it. */
export function ZoomOutIcon({ size = 20, ...props }: ZoomOutIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M4.1665 10H15.8332" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
    </svg>
  );
}
