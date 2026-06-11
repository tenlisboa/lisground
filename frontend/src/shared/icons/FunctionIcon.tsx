import { SVGProps } from 'react';

interface IconProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

export function FunctionIcon({ size = 24, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M4 7c0-1.5 1-3 3-3s3 1 3 3c0 3-4 7-4 10s1 3 3 3s2.833-1.5 4-3" />
      <circle cx="17" cy="7" r="1" />
      <circle cx="17" cy="17" r="1" />
    </svg>
  );
}
