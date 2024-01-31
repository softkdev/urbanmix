import { SvgIcon, type SvgIconProps } from '@mui/material';

export function InfoCircle(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <path
        d="M10.5345 18.7174C15.1369 18.7174 18.8678 14.9865 18.8678 10.3841C18.8678 5.78174 15.1369 2.05078 10.5345 2.05078C5.93213 2.05078 2.20117 5.78174 2.20117 10.3841C2.20117 14.9865 5.93213 18.7174 10.5345 18.7174Z"
        stroke="currentColor"
        fill="none"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.5352 7.05078V10.3841"
        stroke="currentColor"
        fill="none"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.5352 13.7188H10.5441"
        stroke="currentColor"
        fill="none"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </SvgIcon>
  );
}
