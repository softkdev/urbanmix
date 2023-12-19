import AppIcon from '@/components/shared/AppIcon/AppIcon';

type LeftControlButtonProps = {
  onClick(): void;
};

const LeftControlButton = ({ onClick }: LeftControlButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-[30px] border-none p-20  transition-all hover:rounded-[18px] hover:bg-[rgb(215,227,255,0.2)] focus:outline-none"
    >
      <AppIcon name="navArrowLeft" className="scale-x-[150%] scale-y-[350%]" />{' '}
    </button>
  );
};

export default LeftControlButton;
