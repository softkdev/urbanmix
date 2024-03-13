import { DropdownSelect } from '../shared/Selects/DropdownSelect';

export type PortfolioFilterItem = {
  type: string;
  list: string[];
};

export type PortfolioFilterItemProps = {
  filterItems: PortfolioFilterItem[];
};

export function PortfolioFilterBar({ filterItems }: PortfolioFilterItemProps) {
  return (
    <div className="flex justify-start gap-[16px]">
      {filterItems.map((item) => (
        <DropdownSelect key={item.type} label={item.type} list={item.list} />
      ))}
    </div>
  );
}
