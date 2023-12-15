import { Paper } from '@mui/material';
import ApartmentTable from '@/components/ApartmentTable/ApartmentTable';
import BuildingModel from '@/components/BuildingModel/BuildingModel';

const Home = () => {
  return (
    <div className="relative w-full h-full border-red-500">
      <div className="absolute inset-40 w-4/5 h-3/5">
        <div className="w-full h-full flex flex-row">
          <div className="w-1/2 h-full">
            <Paper
              elevation={3}
              sx={{ maxHeight: '100%', overflowY: 'scroll' }}
            >
              <ApartmentTable />
            </Paper>
          </div>
          <div className="w-1/2 h-full">
            <BuildingModel />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
