import { AppContextProvider } from '@/shared/context/AppContextProvider';
import { LeaseLifecycle } from '@/shared/enums';
import { useContext } from 'react';

const LeaseLifecycleBar = () => {
  const { setInspectMode, inspectMode } = useContext(AppContextProvider);

  const colorByStatus: Record<LeaseLifecycle, string> = {
    NOTICE: '#D9D9D9',
    DONE: '#D9D9D9',
    INSPECT: '#CD3185',
    TURNOVER: '#F8BE1C',
    LEASE: '#71DC6D',
  };

  const handleClickInstance = (e: number) => {
    const newE = e - 1 === -1 ? undefined : e - 1;
    setInspectMode(newE);
  };

  return (
    <div className="relative z-[1000] bg-black ">
      <div className="absolute top-1 -z-[1] flex h-[99%] w-26 justify-center rounded-full bg-tuna">
        <div className="-ml-1 h-full w-3 bg-kimberly-2" />
      </div>

      <div className="flex flex-col gap-18">
        {...Object.values(LeaseLifecycle).map((v, i) => (
          // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
          <div
            title={v}
            className="flex cursor-pointer items-center gap-13"
            onClick={() => handleClickInstance(i)}
          >
            <div
              className="h-25 w-25 rounded-full border-2 border-solid transition-all"
              style={{
                backgroundColor: colorByStatus[v],
                borderColor:
                  inspectMode === (i - 1 === -1 ? undefined : i - 1)
                    ? 'white'
                    : colorByStatus[v],
              }}
            />

            {/* <span style={{ color: colorByStatus[v] }}>{v}</span> */}
          </div>
        ))}
      </div>
    </div>
  );
};

export default LeaseLifecycleBar;
