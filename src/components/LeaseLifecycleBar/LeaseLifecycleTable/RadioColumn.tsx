import { Column } from '../config';
import { TableColors } from './types';

type RadioColumnProps = {
  colors: TableColors;
  checked: boolean;
  column: Column;
};

const RadioColumn = ({ colors, checked, column }: RadioColumnProps) => {
  return (
    <div
      className="flex h-[15px] items-center justify-center"
      style={{ width: `${column.width}px` }}
    >
      <div
        className="h-[15px] w-[15px] rounded-full"
        style={{
          border: `2px solid ${colors.main}`,
          background: checked ? colors.main : 'transparent',
        }}
      />
    </div>
  );
};

export default RadioColumn;
