import React, { useState } from 'react';
import { Box, Button, Stack, TextField, Typography } from '@mui/material';

import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/shared/context/AuthProvider';
import ResetPasswordDialog from '@/containers/Auth/Login/ResetPasswordDialog';
import { useAlert } from '@/contexts/Alert/AlertContext';
import AnimationLogo from '@/components/AnimationLogo/AnimationLogo';

export default function Login() {
  const { signIn, resetPassword } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [openResetDialog, setOpenResetDialog] = useState(false);
  const { showAlert } = useAlert();
  const location = useLocation();

  const from = location.state?.from || '/';

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      setLoading(true);
      // For demonstration, we'll use a setTimeout to show loading animation at least 2s
      await new Promise((resolve) => setTimeout(resolve, 2000));

      await signIn(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = (emailToReset: string) => {
    resetPassword(emailToReset).then(() => {
      showAlert('Password reset email was sent!', 'success');
    });
  };

  return !loading ? (
    <Box
      component="form"
      className="flex w-full flex-col items-center"
      onSubmit={handleSubmit}
    >
      <Typography
        variant="h4"
        className="mb-[40px] text-base font-semibold text-white sm:mb-[96px] sm:text-[25px]"
      >
        Welcome Back! Login to your workspace
      </Typography>
      <div className="flex w-full max-w-[476px] flex-col gap-16">
        <TextField
          className="py-16"
          label="Email"
          variant="outlined"
          onChange={(e) => setEmail(e.target.value)}
          type="username"
          fullWidth
          required
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          className="py-16"
          label="Password"
          type="password"
          fullWidth
          variant="outlined"
          onChange={(e) => setPassword(e.target.value)}
          required
          InputLabelProps={{ shrink: true }}
        />

        {error && (
          <Typography variant="subtitle2" color="red">
            Invalid login details
          </Typography>
        )}
        <Button
          variant="contained"
          className="bg-primary"
          fullWidth
          type="submit"
        >
          Login
        </Button>
      </div>
      <ResetPasswordDialog
        open={openResetDialog}
        onClose={() => setOpenResetDialog(false)}
        resetPassword={handleResetPassword}
      />
      <Stack direction="row" gap={1} marginTop={1}>
        <Typography
          variant="subtitle2"
          className="cursor-pointer text-info-400 underline hover:no-underline"
          onClick={() => setOpenResetDialog(true)}
        >
          Forgot Password?
        </Typography>
      </Stack>
      <Stack direction="row" gap={1} marginTop={5}>
        <Typography variant="subtitle2" className="text-white">
          Don&apos;t have an account?
        </Typography>
        <Typography variant="subtitle2">
          <Link to="/register" className="text-info-400 hover:no-underline">
            Sign up
          </Link>
        </Typography>
      </Stack>
    </Box>
  ) : (
    <Stack direction="column" alignItems="center" gap={1}>
      <Typography
        variant="h4"
        className="mb-[96px] text-[25px] font-semibold text-white"
      >
        Launching Your Workspace...
      </Typography>
      <AnimationLogo />
    </Stack>
  );
}
