import { useState } from 'react';
import AppIcon from '@/components/shared/AppIcon/AppIcon';

export type TableData = Record<string, unknown>;

type SortColumnProps = {
  label: string;
  curKey: keyof TableData;
  sortKey: keyof TableData;
  ascOrder: boolean;
  setSortKey: (val: string) => void;
  setAscOrder: (val: boolean) => void;
};

export const SortColumn = ({
  label,
  curKey,
  sortKey,
  ascOrder,
  setSortKey,
  setAscOrder,
}: SortColumnProps) => {
  const [currentOrder, setCurrentOrder] = useState<boolean>(ascOrder);

  const handleDir = () => {
    if (curKey === sortKey) {
      setCurrentOrder(!currentOrder);
      setAscOrder(currentOrder);
    } else {
      setCurrentOrder(currentOrder);
      setSortKey(curKey);
    }
  };

  return (
    <div className="flex !cursor-pointer gap-2" onClick={() => handleDir()}>
      {label}
      <AppIcon name="sort" />
    </div>
  );
};
