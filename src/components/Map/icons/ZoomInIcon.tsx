import type { SVGProps } from 'react';

export interface ZoomInIconProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  /** Width and height in px. */
  size?: number;
}

/** Map zoom-in plus. Strokes with `currentColor`, so set `color` to theme it. */
export function ZoomInIcon({ size = 20, ...props }: ZoomInIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path
        d="M9.99984 4.16675V10.0001M9.99984 10.0001V15.8334M9.99984 10.0001H4.1665M9.99984 10.0001H15.8332"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
    </svg>
  );
}
