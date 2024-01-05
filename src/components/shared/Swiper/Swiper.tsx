import { useRef, useEffect, ReactNode, CSSProperties, useState } from 'react';
import { Stack } from '@mui/material';

import AppIcon from '@/components/shared/AppIcon/AppIcon';
import ControlButton from './ControlButton';

type SwiperProps = {
  slideWidth: number;
  children: ReactNode[];
  className?: string;
  style?: CSSProperties;
  onScroll(value: boolean, scrollLeft: number, scrollRight: number): void;
};

const Swiper = ({
  slideWidth,
  children,
  className,
  style,
  onScroll,
}: SwiperProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollableRef = useRef<HTMLDivElement>(null);
  const [disabledLeftControl, setDisabledLeftControl] = useState(true);
  const [disabledRightControl, setDisabledRightControl] = useState(false);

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

      let timer: NodeJS.Timeout | null = null;

      onScroll(
        false,
        scrollable.scrollLeft,
        scrollable.scrollLeft + scrollable.offsetWidth
      );

      scrollable.addEventListener('scroll', () => {
        if (scrollable.scrollLeft < 30) {
          setDisabledLeftControl(true);
        } else {
          setDisabledLeftControl(false);
        }

        if (
          scrollable.scrollWidth -
            scrollable.scrollLeft -
            scrollable.offsetWidth <
          30
        ) {
          setDisabledRightControl(true);
        } else {
          setDisabledRightControl(false);
        }

        if (timer !== null) {
          clearTimeout(timer);
        }

        onScroll(
          true,
          scrollable.scrollLeft,
          scrollable.scrollLeft + scrollable.offsetWidth
        );

        timer = setTimeout(() => {
          onScroll(
            false,
            scrollable.scrollLeft,
            scrollable.scrollLeft + scrollable.offsetWidth
          );
        }, 300);
      });
    }
  }, [onScroll]);

  const handleLeftClick = () => {
    const scrollable = scrollableRef.current;

    if (scrollable && scrollable.scrollLeft < 30) {
      scrollable.scrollBy({
        left: -scrollable.scrollLeft,
        top: 0,
        behavior: 'smooth',
      });
    } else if (scrollable) {
      scrollable.scrollBy({
        left: -slideWidth - 16,
        top: 0,
        behavior: 'smooth',
      });
    }
  };

  const handleRightClick = () => {
    const scrollable = scrollableRef.current;

    if (
      scrollable &&
      scrollable.scrollWidth - scrollable.scrollLeft - scrollable.offsetWidth <
        30
    ) {
      scrollable.scrollTo({
        left: scrollable.scrollWidth,
        top: 0,
        behavior: 'smooth',
      });
    } else if (scrollable) {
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
        <ControlButton onClick={handleLeftClick} disabled={disabledLeftControl}>
          <AppIcon
            name="navArrowLeft"
            className="scale-x-[150%] scale-y-[350%]"
          />
        </ControlButton>
      </div>
      <div className="absolute right-[-90px] top-1/2">
        <ControlButton
          onClick={handleRightClick}
          disabled={disabledRightControl}
        >
          <AppIcon
            name="navArrowRight"
            className="scale-x-[150%] scale-y-[350%]"
          />
        </ControlButton>
      </div>
    </div>
  );
};

export default Swiper;
