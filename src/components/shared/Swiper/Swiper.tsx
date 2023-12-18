import { useRef, useEffect, ReactNode } from 'react';

import LeftControlButton from './LeftControlButton';
import RightControlButton from './RightControlButton';

type SwiperProps = {
  slideWidth: number;
  children: ReactNode[];
  className?: string;
};

const Swiper = ({ slideWidth, children, className }: SwiperProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollableRef = useRef<HTMLDivElement>(null);
  console.log(slideWidth);

  useEffect(() => {
    const container = containerRef.current;
    const scrollable = scrollableRef.current;

    if (container && scrollable) {
      let mousePressed = false;

      const mousePress = () => {
        mousePressed = true;
      };

      const mouseUp = () => {
        mousePressed = false;
      };

      container.addEventListener('mousedown', mousePress);
      container.addEventListener('mouseup', mouseUp);
      container.addEventListener('mouseleave', mouseUp);

      container.addEventListener('mousemove', (ev) => {
        if (mousePressed) {
          scrollable.scrollBy(-ev.movementX, 0);
        }
      });
    }
  }, []);

  const handleLeftClick = () => {
    const scrollable = scrollableRef.current;

    if (scrollable) {
      scrollable.scrollBy({
        left: -slideWidth - 16,
        top: 0,
        behavior: 'smooth',
      });
    }
  };

  const handleRightClick = () => {
    const scrollable = scrollableRef.current;

    if (scrollable) {
      scrollable.scrollBy({
        left: slideWidth + 16,
        top: 0,
        behavior: 'smooth',
      });
    }
  };

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <div
        className="flex h-[670px] w-auto select-none flex-row flex-nowrap items-start gap-16 overflow-x-hidden"
        ref={scrollableRef}
      >
        {children}
      </div>
      <div className="absolute left-[-90px] top-[275px]">
        <LeftControlButton onClick={handleLeftClick} />
      </div>
      <div className="absolute right-[-90px] top-[275px]">
        <RightControlButton onClick={handleRightClick} />
      </div>
    </div>
  );
};

export default Swiper;
