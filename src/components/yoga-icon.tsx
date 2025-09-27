import type { SVGProps } from "react";

export function YogaIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 12c0-2.76-2.24-5-5-5s-5 2.24-5 5c0 1.38.56 2.63 1.46 3.54" />
      <path d="M12 12c0 2.76 2.24 5 5 5s5-2.24 5-5c0-1.38-.56-2.63-1.46-3.54" />
      <path d="M12 21v-9" />
      <path d="M12 3a3 3 0 1 0 0 6 3 3 0 1 0 0-6z" />
      <path d="M4 12h16" />
    </svg>
  );
}
