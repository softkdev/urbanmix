import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/shared/context/AuthProvider.tsx';
import colors from '@/mui/colors';
import ResetPasswordDialog from '@/containers/Auth/Login/ResetPasswordDialog.tsx';
import styles from './Login.module.css';

export default function Login() {
  const { signIn, resetPassword } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [openResetDialog, setOpenResetDialog] = React.useState(false);
  const [openSnackbar, setOpenSnackbar] = React.useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await signIn(email, password);
      navigate('/');
    } catch (err) {
      setError(true);
    }
  };

  const handleResetPassword = async (emailToReset: string) => {
    resetPassword(emailToReset).then(() => {
      setOpenSnackbar(true);
    });
  };

  return (
    <Box className={styles.mainBox} component="form" onSubmit={handleSubmit}>
      <Typography variant="h4">
        Welcome to <b>Agasim</b>
      </Typography>
      <Typography variant="h4">
        (<b>Ag</b>ile <b>A</b>dvisory <b>Sim</b>ulator)
      </Typography>
      <TextField
        className={styles.textfield}
        label="Email"
        variant="outlined"
        onChange={(e) => setEmail(e.target.value)}
        type="username"
        required
        size="small"
      />
      <TextField
        className={styles.textfield}
        label="Password"
        type="password"
        variant="outlined"
        onChange={(e) => setPassword(e.target.value)}
        required
        size="small"
      />
      {error && (
        <Typography variant="subtitle2" color="red">
          Invalid login details
        </Typography>
      )}
      <Button variant="contained" color="primary" type="submit">
        Login
      </Button>
      <Typography variant="subtitle2" color={colors.primary}>
        <Link to="#" onClick={() => setOpenResetDialog(true)}>
          Forgot Password?
        </Link>
      </Typography>
      <ResetPasswordDialog
        open={openResetDialog}
        onClose={() => setOpenResetDialog(false)}
        resetPassword={handleResetPassword}
      />
      <Stack direction="row" gap={1}>
        <Typography variant="subtitle2">Don&apos;t have an account?</Typography>
        <Typography variant="subtitle2" color={colors.primary}>
          <Link to="/auth/register">Sign up</Link>
        </Typography>
      </Stack>
      <Snackbar
        open={openSnackbar}
        autoHideDuration={4000}
        onClose={() => setOpenSnackbar(false)}
      >
        <Alert
          onClose={() => setOpenSnackbar(false)}
          severity="success"
          sx={{ width: '100%' }}
        >
          Password reset email was sent!
        </Alert>
      </Snackbar>
    </Box>
  );
}
