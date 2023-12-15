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
    <div className="flex items-center w-full overflow-auto gap-10">
      {...avgData.map((i) => <AvgDataCard key={i.title} item={i} />)}
    </div>
  );

  return (
    <div className="relative w-full h-[110px] shrink-0">
      <MainAppLayoutPattern
        largeSlot={largeSlot}
        smallSlot={<MainAppBottomNav />}
        cornerSlot={<MainAppCornerNav />}
      />
    </div>
  );
};

export default MainAppFooter;
