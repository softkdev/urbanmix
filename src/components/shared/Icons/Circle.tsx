import { SvgIcon, type SvgIconProps } from '@mui/material';

export function Circle(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <path
        d="M10.5356 18.745C15.1526 18.745 18.8954 15.0022 18.8954 10.3852C18.8954 5.76821 15.1526 2.02539 10.5356 2.02539C5.9186 2.02539 2.17578 5.76821 2.17578 10.3852C2.17578 15.0022 5.9186 18.745 10.5356 18.745Z"
        stroke="currentColor"
        fill="none"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </SvgIcon>
  );
}
