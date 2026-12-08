import type { SVGProps } from 'react';

export interface AreaOfInterestIconProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  /** Width and height in px. */
  size?: number;
}

/** Map draw-area tool: a triangle with square vertex handles. Strokes with `currentColor`, so set `color` to theme it. */
export function AreaOfInterestIcon({ size = 20, ...props }: AreaOfInterestIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M9.1 6.6L5.4 13.1M10.9 6.6L14.6 13.1M6.6 15H13.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="8.5" y="3" width="3" height="3" rx="0.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="3" y="13.5" width="3" height="3" rx="0.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="14" y="13.5" width="3" height="3" rx="0.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
