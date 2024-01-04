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

import { UserRole } from '@/types/enums';
import AnimationLogo from '@/components/AnimationLogo/AnimationLogo';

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
    } catch (err: any) {
      console.log(err);
      if (err.code) {
        switch (err.code) {
          case AuthErrorCodes.EMAIL_EXISTS:
            setError('Email address already exists');
            break;
          case AuthErrorCodes.INVALID_EMAIL:
            setError('Invalid email address');
            break;
          case AuthErrorCodes.WEAK_PASSWORD:
            setError('Weak password (at least 6 characters)');
            break;
          default:
            setError('Invalid registration');
            break;
        }
      } else {
        setError('Invalid registration');
      }
    } finally {
      setLoading(false);
    }
  };

  return !loading ? (
    <Box
      component="form"
      className="flex flex-col items-center w-full sm:min-w-[550px]"
      onSubmit={handleSubmit}
    >
      <Typography
        variant="h4"
        className="text-white text-lg sm:text-[25px] font-semibold mb-[40px] sm:mb-[64px]"
      >
        Create an account
      </Typography>
      <div className="flex flex-col w-full max-w-[476px] gap-16">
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
        className="text-white text-[25px] font-semibold mb-[96px]"
      >
        Launching Aulder Capital Workspace...
      </Typography>
      <AnimationLogo />
    </Stack>
  );
}
