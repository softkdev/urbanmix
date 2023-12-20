import { ReactNode } from 'react';

type ControlButtonProps = {
  onClick(): void;
  disabled?: boolean;
  children?: ReactNode;
};

const ControlButton = ({ onClick, children, disabled }: ControlButtonProps) => {
  const classes = disabled
    ? '!opacity-10'
    : 'hover:rounded-[18px] hover:bg-[rgb(215,227,255,0.2)]';
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`${classes} rounded-[30px] border-none p-20  transition-all focus:outline-none`}
    >
      {children}
    </button>
  );
};

export default ControlButton;
