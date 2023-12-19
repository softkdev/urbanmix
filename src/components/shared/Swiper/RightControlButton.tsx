import AppIcon from '@/components/shared/AppIcon/AppIcon';

type RightControlButtonProps = {
  onClick(): void;
};

const RightControlButton = ({ onClick }: RightControlButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-[30px] border-none p-20  transition-all hover:rounded-[18px] hover:bg-[rgb(215,227,255,0.2)] focus:outline-none"
    >
      <AppIcon name="navArrowRight" className="scale-x-[150%] scale-y-[350%]" />{' '}
    </button>
  );
};

export default RightControlButton;
