import React, { useState } from 'react';
import {
  Box,
  Button,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { AuthErrorCodes } from 'firebase/auth';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/shared/context/AuthProvider';
import { reportAppError } from '@/shared/monitoring';

import { UserRole } from '@/types/enums';
import AnimationLogo from '@/components/AnimationLogo/AnimationLogo';

interface RegisterError extends Error {
  code: string;
}

export default function Register() {
  const [loading, setLoading] = useState(false);

  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [userData, setUserData] = useState<Partial<UserData>>({
    fullName: '',
    email: '',
    profileImageUrl: '',
    role: '',
  });
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (password !== confirmPassword) {
      setError('Passwords do not match!');
      return;
    }
    try {
      setLoading(true);
      // For demonstration, we'll use a setTimeout to show loading animation at least 2s
      await new Promise((resolve) => setTimeout(resolve, 2000));

      if (userData.email && password && userData.fullName) {
        await signUp(userData.email, password, userData);
        navigate('/');
      } else {
        setError('Invalid registration details');
      }
    } catch (err) {
      let errMessage = 'Invalid registration';

      if ((err as RegisterError).code) {
        switch ((err as RegisterError).code) {
          case AuthErrorCodes.EMAIL_EXISTS:
            errMessage = 'Email address already exists';
            break;
          case AuthErrorCodes.INVALID_EMAIL:
            errMessage = 'Invalid email address';
            break;
          case AuthErrorCodes.WEAK_PASSWORD:
            errMessage = 'Weak password (at least 6 characters)';
            break;
          default:
            errMessage = 'Invalid registration';
            break;
        }
      }

      setError(errMessage);
      reportAppError(err as RegisterError, errMessage);
    } finally {
      setLoading(false);
    }
  };

  return !loading ? (
    <Box
      component="form"
      className="flex w-full flex-col items-center sm:min-w-[550px]"
      onSubmit={handleSubmit}
    >
      <Typography
        variant="h4"
        className="mb-[40px] text-lg font-semibold text-white sm:mb-[64px] sm:text-[25px]"
      >
        Create an account
      </Typography>
      <div className="flex w-full max-w-[476px] flex-col gap-16">
        <TextField
          className="py-16"
          label="Full Name"
          variant="outlined"
          onChange={(e) =>
            setUserData((prevUserData) => {
              return { ...prevUserData, fullName: e.target.value };
            })
          }
          type="name"
          required
          fullWidth
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          className="py-16"
          fullWidth
          label="Email"
          variant="outlined"
          onChange={(e) =>
            setUserData((prevUserData) => {
              return { ...prevUserData, email: e.target.value };
            })
          }
          type="email"
          required
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          className="py-16"
          label="Password"
          fullWidth
          variant="outlined"
          type="password"
          onChange={(e) => setPassword(e.target.value)}
          required
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          className="py-16"
          label="Confirm Password"
          fullWidth
          variant="outlined"
          type="password"
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          required
          defaultValue=""
          className="py-16"
          select
          onChange={(e) =>
            setUserData((prevUserData) => {
              return { ...prevUserData, role: e.target.value };
            })
          }
          fullWidth
          label="Role"
          InputLabelProps={{ shrink: true }}
        >
          {Object.keys(UserRole).map((roleKey) => (
            <MenuItem key={roleKey} value={roleKey}>
              {UserRole[roleKey as keyof typeof UserRole]}
            </MenuItem>
          ))}
        </TextField>
        {error && (
          <Typography variant="subtitle2" color="red">
            {error}
          </Typography>
        )}
        <Button variant="contained" className="bg-primary" type="submit">
          Sign up
        </Button>
      </div>
      <Stack direction="row" gap={1} marginTop={5}>
        <Typography variant="subtitle2" className="text-white">
          Already have an account?
        </Typography>
        <Typography variant="subtitle2">
          <Link to="/login" className="text-info-400 hover:no-underline">
            Log in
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
