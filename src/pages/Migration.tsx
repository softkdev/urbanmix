import { Link } from 'react-router-dom';

import { Button } from '@mui/material';

import {
  initializeUnitSummaries,
  migrateDBToV2,
} from '@/shared/data/firebase/migrate';

const MigrationPage = () => {
  const handleMigration = () => {
    migrateDBToV2();
  };

  const handleInitUnitSummary = () => {
    initializeUnitSummaries();
  };

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-16">
      <Button variant="contained" color="primary" onClick={handleMigration}>
        Migrate V1 to V2
      </Button>

      <Button
        variant="contained"
        color="primary"
        onClick={handleInitUnitSummary}
      >
        Initialize Unit Summary
      </Button>

      <Link to="/" className="button">
        Go back to Home
      </Link>
    </div>
  );
};

export default MigrationPage;
