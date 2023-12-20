import { Paper } from '@mui/material';
import ApartmentTable from '@/components/ApartmentTable/ApartmentTable';
import BuildingModel from '@/components/BuildingModel/BuildingModel';

const Home = () => {
  return (
    <div className="relative h-full w-full border-red-500">
      <div className="absolute inset-40 h-3/5 w-4/5">
        <div className="flex h-full w-full flex-row">
          <div className="h-full w-1/2">
            <Paper
              elevation={3}
              sx={{ maxHeight: '100%', overflowY: 'scroll' }}
            >
              <ApartmentTable />
            </Paper>
          </div>
          <div className="h-full w-1/2">
            <BuildingModel />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
