import * as React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';
import Alert from '@mui/material/Alert';
import { ApiError } from '../api/httpClient';
import { loginManager } from '../api/authApi';

export default function Login({ open, onClose, onLogin }) {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState(null);

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setError(null);
    setSubmitting(false);
  };

  const handleClose = () => {
    resetForm();
    onClose?.();
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const response = await loginManager(email, password);
      const token = response?.token ?? response?.Token;

      if (!token) {
        throw new Error('Token not returned from login API.');
      }

      localStorage.setItem('authToken', token);
      localStorage.setItem('managerInfo', JSON.stringify({
        name: response?.name ?? response?.Name ?? '',
        email: response?.email ?? response?.Email ?? '',
        phoneNumber: response?.phoneNumber ?? response?.PhoneNumber ?? '',
      }));
      onLogin?.(response);
      handleClose();
    } catch (err) {
      const message = err instanceof ApiError
        ? err.message
        : 'Login failed. Please check your credentials and try again.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <React.Fragment>
    
      <Dialog
        open={open}
        onClose={handleClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        role="alertdialog"
      >
        <form onSubmit={handleLogin}>
        <DialogTitle id="alert-dialog-title">
          {"Manager Login"}
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            <TextField
              label="Email"
              type="email"
              variant="standard"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              sx={{ width: "500px", height: "50px" }}
              required
            /><br/><br/>
            <TextField
              label="Password"
              type="password"
              variant="standard"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              sx={{ width: "500px", height: "50px" }}
              required
            />
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={submitting}>Cancel</Button>
          <Button type='submit' disabled={submitting}>{submitting ? 'Logging in...' : 'Login'}</Button>
        </DialogActions>
        </form>
      </Dialog>
    </React.Fragment>
  );
}
