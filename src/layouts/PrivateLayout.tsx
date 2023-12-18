import { FC, PropsWithChildren } from 'react';
import MainAppHeader from "@/components/MainAppHeader/MainAppHeader";
import LeaseLifecycleBar from "@/components/LeaseLifecycleBar/LeaseLifecycleBar";
import MainAppFooter from "@/components/MainAppFooter/MainAppFooter";

const PrivateLayout: FC<PropsWithChildren> = ({ children }) => {

  return (
    <div className="flex flex-col w-screen h-screen overflow-hidden">
      <MainAppHeader />

      <div className="fixed left-30 top-1/2 -translate-y-1/2">
        <LeaseLifecycleBar />
      </div>

      <div className="flex-1 overflow-auto pt-20 border-l-[25px] border-tuna bg-black">
        {children}
      </div>

      <MainAppFooter />
    </div>
  );
};

export default PrivateLayout;
