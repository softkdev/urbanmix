import { useRef, useEffect, ReactNode, CSSProperties, useState } from 'react';
import { Stack } from '@mui/material';

import AppIcon from '@/components/shared/AppIcon/AppIcon';
import ControlButton from './ControlButton';

type SwiperProps = {
  slideWidth: number;
  slides: number;
  children: ReactNode[];
  className?: string;
  style?: CSSProperties;
  onScroll(value: boolean, scrollLeft: number, scrollRight: number): void;
};

const Swiper = ({
  slideWidth,
  slides,
  children,
  className,
  style,
  onScroll,
}: SwiperProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollableRef = useRef<HTMLDivElement>(null);
  const [disabledLeftControl, setDisabledLeftControl] = useState(true);
  const [disabledRightControl, setDisabledRightControl] = useState(false);
  const [viewSlides, setViewSlides] = useState<number | null>(null);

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

  useEffect(() => {
    if (!containerRef.current || !scrollableRef.current) {
      return () => {};
    }
    const container = containerRef.current;
    const scrollable = scrollableRef.current;

    const observer = new ResizeObserver(() => {
      const width = container.offsetWidth - 2 * 65;

      if (width <= slideWidth) {
        setViewSlides(1);
      } else {
        setViewSlides(Math.floor((width + 16) / (slideWidth + 16)));
      }

      scrollable.scrollTo({
        left: 0,
        top: 0,
        behavior: 'smooth',
      });
    });

    observer.observe(container);

    return () => {
      if (observer) {
        observer.disconnect();
      }
    };
  }, [slideWidth]);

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
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="center"
      className={`relative w-full ${className}`}
      sx={style}
      ref={containerRef}
    >
      {slides > 0 ? (
        <ControlButton onClick={handleLeftClick} disabled={disabledLeftControl}>
          <AppIcon
            name="navArrowLeft"
            className="scale-x-[150%] scale-y-[350%]"
          />
        </ControlButton>
      ) : null}

      <Stack
        direction="row"
        justifyItems="flex-start"
        gap="16px"
        className="relative w-fit flex-nowrap overflow-x-hidden"
        ref={scrollableRef}
        sx={{
          width: viewSlides
            ? `${Math.min(slides, viewSlides) * (slideWidth + 16)}px !important`
            : 'fit-content',
        }}
      >
        {children}
      </Stack>

      {slides > 0 ? (
        <ControlButton
          onClick={handleRightClick}
          disabled={disabledRightControl || (viewSlides || 0) >= slides}
        >
          <AppIcon
            name="navArrowRight"
            className="scale-x-[150%] scale-y-[350%]"
          />
        </ControlButton>
      ) : null}
    </Stack>
  );
};

export default Swiper;
