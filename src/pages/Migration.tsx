import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@mui/material';

import { useLoading } from '@/shared/context/UIContextProvider';

import { getMigrationVersion } from '@/shared/data/data_connector';
import {
  initializeUnitSummaries,
  syncUnitStateWithActionItems,
  migrateDBToV2,
} from '@/shared/data/firebase/migrate';
import { MigrationVersion } from '@/shared/interfaces/Migration';

// This variable should be saved in the .env file in the future
const MIGRATION_VERSION = 2;

const MigrationPage = () => {
  const { createLoading } = useLoading();
  const [version, setVersion] = useState<MigrationVersion | null>(null);

  useEffect(() => {
    getMigrationVersion().then((value) => {
      if (value) {
        setVersion(value);
      }
    });
  }, []);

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

  const handleSyncUnitStateWithActionItems = async () => {
    const loader = createLoading();

    loader.startLoading({
      title: 'Synchronizing Unit State With ActionItems...',
    });

    await syncUnitStateWithActionItems();

    loader.stopLoading();
  };

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-16">
      {!version || version.version < MIGRATION_VERSION ? (
        <Button variant="contained" color="primary" onClick={handleMigration}>
          Migrate V1 to V2
        </Button>
      ) : null}

      <Button
        variant="contained"
        color="primary"
        onClick={handleInitUnitSummary}
      >
        Initialize Unit Summary
      </Button>

      <Button
        variant="contained"
        color="primary"
        onClick={handleSyncUnitStateWithActionItems}
      >
        Sync Unit State with Action Items
      </Button>

      <Link to="/" className="button">
        Go back to Home
      </Link>
    </div>
  );
};

export default MigrationPage;
