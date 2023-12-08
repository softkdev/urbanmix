import React, { useState } from 'react';
import { Box, Button, Stack, TextField, Typography } from '@mui/material';
import { AuthErrorCodes } from 'firebase/auth';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/shared/context/AuthProvider';
import colors from '@/mui/colors';
import styles from './Register.module.css';
import { UserData } from '@/shared/interfaces/UserData';

export default function Register() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [userData, setUserData] = useState<Partial<UserData>>({
    firstName: '',
    lastName: '',
    email: '',
    profileImageUrl: '',
    projects: [],
    simulations: [],
    isAdmin: false,
  });
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      if (
        userData.email &&
        password &&
        userData.firstName &&
        userData.lastName
      ) {
        await signUp(userData.email, password, userData);
        navigate('/');
      } else {
        setError('Invalid registration details');
      }
    } catch (err: any) {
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
    }
  };

  return (
    <Box className={styles.mainBox} component="form" onSubmit={handleSubmit}>
      <Typography variant="h4">
        Welcome to <b>Agasim</b>
      </Typography>
      <Typography variant="h4">
        (<b>Ag</b>ile <b>A</b>dvisory <b>Sim</b>ulator)
      </Typography>
      <Typography variant="h5">Create an account</Typography>
      <TextField
        className={styles.textfield}
        label="First Name"
        variant="outlined"
        onChange={(e) =>
          setUserData((prevUserData) => {
            return { ...prevUserData, firstName: e.target.value };
          })
        }
        type="name"
        required
        size="small"
      />
      <TextField
        className={styles.textfield}
        label="Last Name"
        variant="outlined"
        onChange={(e) =>
          setUserData((prevUserData) => {
            return { ...prevUserData, lastName: e.target.value };
          })
        }
        type="name"
        required
        size="small"
      />
      <TextField
        className={styles.textfield}
        label="Email"
        variant="outlined"
        onChange={(e) =>
          setUserData((prevUserData) => {
            return { ...prevUserData, email: e.target.value };
          })
        }
        type="username"
        required
        size="small"
      />
      <TextField
        className={styles.textfield}
        label="Password"
        variant="outlined"
        type="password"
        onChange={(e) => setPassword(e.target.value)}
        required
        size="small"
      />
      {error && (
        <Typography variant="subtitle2" color="red">
          {error}
        </Typography>
      )}
      <Button variant="contained" color="primary" type="submit">
        Sign up
      </Button>
      <Stack direction="row" gap={1}>
        <Typography variant="subtitle2">Already have an account?</Typography>
        <Typography variant="subtitle2" color={colors.primary}>
          <Link to="/auth/login">Log in</Link>
        </Typography>
      </Stack>
    </Box>
  );
}
