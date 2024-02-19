import SearchIcon from '@mui/icons-material/Search';
import { Modal, Paper, Typography } from '@mui/material';
import TextField from '@mui/material/TextField';
import React from 'react';

const GlobalSearchBar = () => {
  const [open, setOpen] = React.useState(false);
  const handleClose = () => setOpen(false);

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
      <SearchIcon sx={{ fill: 'black', marginX: 0.5 }} />
      <TextField
        id="input-query"
        size="small"
        variant="standard"
        sx={{
          background: 'black',
          border: 'none',
          '& input': { background: 'black', color: 'white', padding: 0.5 },
        }}
      />
      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Paper className="absolute left-1/2 top-1/2 w-[800px] -translate-x-1/2 -translate-y-1/2 bg-black p-[16px]">
          <Typography id="modal-modal-title" variant="h6" component="h2">
            Text in a modal
          </Typography>
          <Typography id="modal-modal-description" sx={{ mt: 2 }}>
            Duis mollis, est non commodo luctus, nisi erat porttitor ligula.
          </Typography>
        </Paper>
      </Modal>
    </div>
  );
};

export default GlobalSearchBar;
