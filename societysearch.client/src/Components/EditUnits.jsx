import * as React from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import { ApiError } from '../api/httpClient';
import { updateUnit } from '../api/unitApi';

const unitTypeOptions = ['1 BHK', '2 BHK', '3 BHK', '4 BHK', 'Penthouse', 'Studio'];

const buildUnitState = (initialUnit) => ({
  type: initialUnit?.type ?? '',
  availableUnits: initialUnit?.availableUnits ?? '',
  availabilityStatus: initialUnit?.availabilityStatus ?? true,
});

export default function EditUnits({ open, onClose, initialUnit, onSave }) {
  const [unit, setUnit] = React.useState(buildUnitState(initialUnit));
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState(null);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setUnit((currentUnit) => ({
      ...currentUnit,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const updatedUnit = await updateUnit(initialUnit.id, unit);
      onSave?.(updatedUnit);
      onClose?.();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update unit. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="edit-units-title">
      <form onSubmit={handleSubmit}>
        <DialogTitle id="edit-units-title">Edit Unit</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Update the unit details below.
          </DialogContentText>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <Stack spacing={2} sx={{ mt: 1 }}>
            <FormControl fullWidth required>
              <InputLabel id="edit-unit-type-label">Unit Type</InputLabel>
              <Select
                labelId="edit-unit-type-label"
                label="Unit Type"
                name="type"
                value={unit.type}
                onChange={handleChange}
              >
                {unitTypeOptions.map((unitType) => (
                  <MenuItem key={unitType} value={unitType}>
                    {unitType}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Available Units"
              name="availableUnits"
              type="number"
              value={unit.availableUnits}
              onChange={handleChange}
              inputProps={{ min: 0 }}
              required
              fullWidth
            />
            <FormControlLabel
              control={(
                <Switch
                  name="availabilityStatus"
                  checked={unit.availabilityStatus}
                  onChange={handleChange}
                />
              )}
              label={unit.availabilityStatus ? 'Available' : 'Occupied'}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
