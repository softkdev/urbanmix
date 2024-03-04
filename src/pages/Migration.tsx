import { Link } from 'react-router-dom';

import { Button, Typography } from '@mui/material';

import { useLoading } from '@/shared/context/UIContextProvider';

import {
  initializeUnitSummaries,
  migrateDBToV2,
} from '@/shared/data/firebase/migrate';

const MigrationPage = () => {
  const { createLoading } = useLoading();

  const handleMigration = async () => {
    const loader = createLoading();

    loader.startLoading({ title: 'Migrating from v1 to v2...' });

    await migrateDBToV2();

    loader.stopLoading();
  };

  const handleInitUnitSummary = async () => {
    const loader = createLoading();

    loader.startLoading({ title: 'Initializing Unit Summary...' });

    await initializeUnitSummaries();

    loader.stopLoading();
  };

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-16">
      <Typography>
        Please migrate first, and click initalize unit summary button
      </Typography>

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
