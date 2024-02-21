import { Link } from 'react-router-dom';
import ArrowCircleRightOutlinedIcon from '@mui/icons-material/ArrowCircleRightOutlined';
import { SearchMixTypeItem } from './SearchMixTypeItem';

const ResultRow = (
  index: number,
  keyItem: string,
  searchKeys: string[],
  parts: Record<string, { text: string; highlight: boolean }[]>,
  option: SearchMixTypeItem
) => {
  return (
    <>
      {index > 0 && <span className="my-3 w-1 bg-[#6F79A6]" />}
      <div
        // eslint-disable-next-line react/no-array-index-key
        key={keyItem + index}
        className="flex-1 truncate text-center "
      >
        {searchKeys.includes(keyItem) &&
          parts[keyItem].map((part, idx) => (
            <span
              // eslint-disable-next-line react/no-array-index-key
              key={keyItem + idx}
              style={{
                fontWeight: part.highlight ? 700 : 400,
              }}
            >
              {part.text}
            </span>
          ))}
        {searchKeys.includes(keyItem)
          ? ''
          : option[keyItem as keyof SearchMixTypeItem]}
      </div>
      {keyItem === 'stage' && (
        <Link
          to={`/projects/${option.projectId}/${option.buildingId}/units/${option.unitId}`}
        >
          <ArrowCircleRightOutlinedIcon sx={{ color: 'white' }} />
        </Link>
      )}
    </>
  );
};

export default ResultRow;
