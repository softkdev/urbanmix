import { useEffect, useState } from 'react';
import SearchIcon from '@mui/icons-material/Search';
import ArrowCircleRightOutlinedIcon from '@mui/icons-material/ArrowCircleRightOutlined';
import { Autocomplete, InputAdornment } from '@mui/material';
import TextField from '@mui/material/TextField';
import { matchSorter } from 'match-sorter';
import { SearchMixTypeItem } from '@/components/GlobalSearchBar/SearchMixTypeItem';
import SearchResult from '@/components/GlobalSearchBar/SearchResult';
import { getAllProjects } from '@/shared/data/data_connector';
import { Project } from '@/shared/interfaces/Project';
import dayjs from 'dayjs';
import { convertPseudoDateToRealDate } from '@/helpers/common';
import { Link } from 'react-router-dom';

const GlobalSearchBar = () => {
  const [list, setList] = useState<SearchMixTypeItem[]>([]);
  const [anchorEl, setAnchorEl] = useState<HTMLDivElement | null>(null);

  const filterData = (
    query: string,
    data: SearchMixTypeItem[]
  ): SearchMixTypeItem[] => {
    const ret = matchSorter(data, query, {
      keys: ['project', 'building', 'unitId'],
    });
    console.log('filterData:', ret);

    return ret;
  };

  const mapProjectsToSearchMixType = (
    projects: Project[]
  ): SearchMixTypeItem[] => {
    const searchMixItems: SearchMixTypeItem[] = [];

    projects.forEach((project) => {
      project.buildings.forEach((building) => {
        building.units.forEach((unit) => {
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
      });
    });
    return searchMixItems;
  };

  useEffect(() => {
    const fetcheData = async () => {
      try {
        const dataFromDB = await getAllProjects();
        if (dataFromDB !== null) {
          const result: SearchMixTypeItem[] =
            mapProjectsToSearchMixType(dataFromDB);
          setList(result);
          // console.log("result", result);
        }
      } catch (error) {
        console.error('Error fetching project data:', error);
      }
    };

    fetcheData();
  }, []);

  const gridHeader = [
    'Project',
    'Building',
    'Unit ID',
    // 'BR',
    // 'Baths',
    'SqFt',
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
    'sqft',
    'stage',
  ];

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
            keys: ['project', 'building', 'unitId'],
          })
        }
        options={list}
        groupBy={() => '1'}
        renderGroup={(params) => (
          <div
            className="flex min-w-[875px] flex-col gap-5 bg-black "
            key={params.key}
          >
            <div className="flex justify-between rounded-[100px] bg-white pl-17 pr-43 text-sm">
              {gridHeader.map((item, key) => (
                <>
                  {key > 0 && <span className="my-3 w-1 bg-[#6F79A6]" />}
                  {/* eslint-disable-next-line react/no-array-index-key */}
                  <div className="flex-1 text-center text-[#6F79A6] " key={key}>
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
        renderOption={(props, option, { inputValue }) => (
          <li {...props} className="bg-black">
            <div className="flex justify-between rounded-[100px] bg-[#4A4E6B] pl-17 pr-43 text-sm">
              {Object.keys(option)
                .filter((key) => gridRows.includes(key))
                .map((keyItem, index) => (
                  <>
                    {index > 0 && <span className="my-3 w-1 bg-[#6F79A6]" />}
                    <div
                      // eslint-disable-next-line react/no-array-index-key
                      key={keyItem + index}
                      className="flex-1 truncate text-center "
                    >
                      {option[keyItem as keyof SearchMixTypeItem]}
                    </div>
                    {keyItem === 'stage' && (
                      <Link
                        to={`/projects/${option.projectId}/${option.buildingId}/units/${option.unitId}`}
                      >
                        <ArrowCircleRightOutlinedIcon sx={{ color: 'white' }} />
                      </Link>
                    )}
                  </>
                ))}
            </div>
          </li>
        )}
        renderInput={(params) => (
          <TextField
            {...params}
            label=""
            variant="standard"
            size="small"
            // onChange={(e) => setSearchQuery(e.target.value.toLowerCase())}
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
      {/* <SearchIcon sx={{ fill: 'black', marginX: 0.5 }} />
      <Popover
        id={id}
        // open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        style={{ width: 800 }}
      >
        <Table>
          <TableBody>
            {filterData1(searchQuery, list).map((option) => (
              <TableRow key={option.id}>
                <TableCell color="red">{option.project}</TableCell>
                <TableCell>{option.building}</TableCell>
                <TableCell>{option.unitId}</TableCell>
                <TableCell>
                  <Button
                    onClick={() => {
                      // Handle navigation to specific unit or project
                    }}
                  >
                    View Details
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Popover>
      <Modal
        //open={open}
        onClose={handleClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Paper className="absolute left-1/2 top-1/2 w-[800px] -translate-x-1/2 -translate-y-1/2 bg-black p-[16px]">
          <SearchResult data={list} />
        </Paper>
      </Modal> */}
    </div>
  );
};

export default GlobalSearchBar;
