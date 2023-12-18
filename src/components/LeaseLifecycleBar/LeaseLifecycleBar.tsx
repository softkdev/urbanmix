import { LeaseLifecycle } from '@/shared/enums';

const LeaseLifecycleBar = () => {
  const colorByStatus: Record<LeaseLifecycle, string> = {
    NOTICE: '#D9D9D9',
    INSPECT: '#CD3185',
    TURNOVER: '#F8BE1C',
    LEASE: '#71DC6D',
    DONE: '#D9D9D9',
  };

  return (
    <div className="relative shadow-super-dark bg-black z-[1000]">
      <div className="absolute flex justify-center top-1 h-[99%] w-26 rounded-full bg-tuna -z-[1]">
        <div className="h-full w-3 -ml-1 bg-kimberly-2" />
      </div>

      <div className="flex flex-col gap-18">
        {...Object.values(LeaseLifecycle).map((v) => (
          <div className="flex items-center gap-13">
            <div
              className="w-25 h-25 rounded-full"
              style={{ backgroundColor: colorByStatus[v] }}
            />

            <span style={{ color: colorByStatus[v] }}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LeaseLifecycleBar;
