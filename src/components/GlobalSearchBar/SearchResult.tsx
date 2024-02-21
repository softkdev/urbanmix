import { SearchMixTypeItem } from '@/components/GlobalSearchBar/SearchMixTypeItem';

type SearchResultProps = {
  data: SearchMixTypeItem[];
};

const SearchResult = ({ data }: SearchResultProps) => {
  const gridHeader = [
    'Project',
    'Building',
    'Unit ID',
    'BR',
    'Baths',
    'SqFt',
    'Lease End',
    'Rent ($)',
    'Stage',
  ];

  return (
    <div className="flex min-w-[570px] flex-col gap-5 ">
      <div className="flex justify-between rounded-[100px] bg-white pl-17 pr-43 text-sm">
        {gridHeader.map((item, key) => (
          <>
            {key > 0 && <span className="my-3 w-1 bg-[#6F79A6]" />}
            {/* eslint-disable-next-line react/no-array-index-key */}
            <div className="flex-1 text-center" key={key}>
              {item}
            </div>
          </>
        ))}
      </div>
      <div className="flex max-h-[400px] flex-col gap-5 overflow-auto">
        {data?.map((item, key) => (
          <div
            // eslint-disable-next-line react/no-array-index-key
            key={key}
            className="flex justify-between rounded-[100px] bg-[#4A4E6B] pl-17 pr-43 text-sm"
          >
            {Object.keys(item).map((keyItem, index) => (
              <>
                {console.log(item)}

                {index > 0 && <span className="my-3 w-1 bg-[#6F79A6]" />}
                {/* eslint-disable-next-line react/no-array-index-key */}
                {/* <div key={keyItem + index} className="flex-1 text-center">
                  {item[keyItem as keyof SearchMixTypeItem]}
                </div> */}
              </>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default SearchResult;
