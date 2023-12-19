import { useRef, useEffect, ReactNode, CSSProperties } from 'react';
import { Stack } from '@mui/material';

import LeftControlButton from './LeftControlButton';
import RightControlButton from './RightControlButton';

type SwiperProps = {
  slideWidth: number;
  children: ReactNode[];
  className?: string;
  style?: CSSProperties;
};

const Swiper = ({ slideWidth, children, className, style }: SwiperProps) => {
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
    <div className={`relative ${className}`} style={style} ref={containerRef}>
      <Stack
        direction="row"
        justifyItems="flex-start"
        gap="16px"
        className="w-auto flex-nowrap overflow-x-hidden"
        ref={scrollableRef}
      >
        {children}
      </Stack>
      <div className="absolute left-[-90px] top-1/2">
        <LeftControlButton onClick={handleLeftClick} />
      </div>
      <div className="absolute right-[-90px] top-1/2">
        <RightControlButton onClick={handleRightClick} />
      </div>
    </div>
  );
};

export default Swiper;
