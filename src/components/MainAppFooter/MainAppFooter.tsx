import MainAppLayoutPattern from '@/components/MainAppLayoutPattern/MainAppLayoutPattern';
import AvgDataCard from '@/components/AvgDataCard/AvgDataCard';
import MainAppCornerNav from '@/components/MainAppCornerNav/MainAppCornerNav';
import MainAppBottomNav from '@/components/MainAppBottomNav/MainAppBottomNav';

const MainAppFooter = () => {
  const avgData = [
    { title: 'VACANCY', value: '60 d' },
    { title: 'NET $/SF', value: '$100' },
    { title: 'LOSS FACTOR', value: '$4,200' },
  ];

  const largeSlot = (
    <div className="flex w-full items-center gap-10 overflow-auto">
      {...avgData.map((i) => <AvgDataCard key={i.title} item={i} />)}
    </div>
  );

  return (
    <div className="relative h-[93px] w-full shrink-0">
      <MainAppLayoutPattern
        largeSlot={null && largeSlot}
        smallSlot={<MainAppBottomNav />}
        cornerSlot={<MainAppCornerNav />}
      />
    </div>
  );
};

export default MainAppFooter;
