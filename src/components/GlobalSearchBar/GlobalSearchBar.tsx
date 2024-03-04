import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { Autocomplete, InputAdornment } from '@mui/material';
import TextField from '@mui/material/TextField';
import SearchIcon from '@mui/icons-material/Search';
import { matchSorter } from 'match-sorter';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import { getProjects, getUnitsByProjectId } from '@/shared/data/data_connector';
import { Project, Unit, Building } from '@/shared/interfaces/Project';
import { SearchMixTypeItem } from '@/components/GlobalSearchBar/SearchMixTypeItem';
import { convertPseudoDateToRealDate } from '@/helpers/common';
import ResultRow from './ResultRow';

const GlobalSearchBar = () => {
  const [list, setList] = useState<SearchMixTypeItem[]>([]);

  const mapProjectsToSearchMixType = (
    projects: Project[],
    units: Unit[]
  ): SearchMixTypeItem[] => {
    const searchMixItems: SearchMixTypeItem[] = [];

    const projectMap = new Map<string, Project>();
    const buildingMap = new Map<string, Building>();

    projects.forEach((project) => {
      projectMap.set(project.id, project);

      project.buildings.forEach((building) => {
        buildingMap.set(
          JSON.stringify({ projectId: project.id, buildingId: building.id }),
          building
        );
      });
    });

    units.forEach((unit) => {
      const project = projectMap.get(unit.projectId);
      const building = buildingMap.get(
        JSON.stringify({
          projectId: unit.projectId,
          buildingId: unit.buildingId,
        })
      );

      if (!project || !building) {
        return;
      }

      searchMixItems.push({
        id: unit.id,
        project: project.name,
        projectId: project.id,
        building: building.name,
        buildingId: building.id,
        unit: unit.name || unit.id,
        unitId: unit.id,
        br: unit.numBedrooms,
        baths: unit.numBathrooms,
        sqft: unit.sqft,
        leaseEndDate: dayjs(
          convertPseudoDateToRealDate(unit.leaseEndDate)
        ).format('MM/DD/YYYY'),
        marketRent: unit.marketRent,
        stage: unit.currentState,
      });
    });

    return searchMixItems;
  };

  useEffect(() => {
    const fetcheData = async () => {
      try {
        const projects = await getProjects();
        const units: Unit[] = [];

        const promises = projects.map(async (project) =>
          getUnitsByProjectId(project.id)
        );

        await Promise.all(promises).then((values) => {
          units.push(...values.reduce((acc, item) => [...acc, ...item], []));
        });

        if (projects !== null) {
          const result: SearchMixTypeItem[] = mapProjectsToSearchMixType(
            projects,
            units
          );
          setList(result);
        }
      } catch (error) {
        console.error('Error fetching project data:', error);
      }
    };

    fetcheData();
  }, []);

  const searchKeys = ['project', 'building', 'unit'];
  const gridHeader = [
    'Project',
    'Building',
    'Unit ID',
    // 'BR',
    // 'Baths',
    // 'SqFt',
    // 'Lease End',
    // 'Rent ($)',
    'Stage',
  ];

  const gridRows = [
    'project',
    'building',
    'unit',
    // 'br',
    // 'baths',
    // 'sqft',
    // 'leaseEndDate',
    // 'marketRent',
    'stage',
  ];

  function queryMatches(value: string, inputValue: string) {
    const matches = match(value, inputValue, {
      insideWords: true,
      findAllOccurrences: true,
    });
    return parse(value, matches);
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-end',
        backgroundColor: 'white',
        borderRadius: 2,
        borderWidth: 1,
        borderColor: 'white',
      }}
    >
      <Autocomplete
        id="input-query"
        disableClearable
        forcePopupIcon={false}
        size="small"
        disablePortal
        filterOptions={(options, { inputValue }) =>
          matchSorter(options, inputValue, {
            keys: searchKeys,
          })
        }
        options={list}
        groupBy={() => '1'}
        renderGroup={(params) => (
          <div
            className="flex min-w-[875px] flex-col gap-5 bg-black "
            key={`group-${params.key}`}
          >
            <div
              key={`heade-${params.key}`}
              className="flex justify-between rounded-[100px] bg-white pl-17 pr-43 text-sm"
            >
              {gridHeader.map((item, key) => (
                <>
                  {key > 0 && (
                    <span
                      className="my-3 w-1 bg-[#6F79A6]"
                      key={`head-divider${item}`}
                    />
                  )}
                  <div
                    className="flex-1 text-center text-[#6F79A6] "
                    key={`head-${item}`}
                  >
                    {item}
                  </div>
                </>
              ))}
            </div>
            {params.children}
          </div>
        )}
        getOptionLabel={(option: SearchMixTypeItem) => option.unitId}
        componentsProps={{
          popper: {
            placement: 'bottom-end',
            className: 'min-w-[875px] bg-black',
            style: {
              width: 'fit-content',
            },
          },
        }}
        renderOption={(props, option, { inputValue }) => {
          const parts: Record<
            string,
            Array<{ text: string; highlight: boolean }>
          > = {};
          searchKeys.forEach((key) => {
            const value = option[key as keyof SearchMixTypeItem];
            if (value != null && typeof value === 'string') {
              parts[key] = queryMatches(value, inputValue);
            }
          });
          return (
            <li {...props} className="bg-black" key={`option-${option.id}`}>
              <div className="flex justify-between rounded-[100px] bg-[#4A4E6B] pl-19 pr-20 text-sm">
                {gridRows.map((keyItem, index) => (
                  <ResultRow
                    key={`keyItem-${keyItem}`}
                    index={index}
                    keyItem={keyItem}
                    searchKeys={searchKeys}
                    parts={parts}
                    option={option}
                  />
                ))}
              </div>
            </li>
          );
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            label=""
            variant="standard"
            size="small"
            InputProps={{
              ...params.InputProps,
              startAdornment: (
                <InputAdornment
                  sx={{
                    backgroundColor: 'white',
                    height: '100%',
                  }}
                  position="start"
                >
                  <SearchIcon
                    sx={{
                      fill: 'black',
                      backgroundColor: 'white',
                    }}
                  />
                </InputAdornment>
              ),
              disableUnderline: true,
            }}
          />
        )}
        sx={{
          backgroundColor: '#000  !important',
          border: 'none',
          minWidth: '300px',
          '& input': {
            margin: '0px 10px',
            width: '100%',
            color: 'white !important',
            backgroundColor: '#000000 !important',
          },
        }}
      />
    </div>
  );
};

export default GlobalSearchBar;
