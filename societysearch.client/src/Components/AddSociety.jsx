import * as React from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { ApiError } from '../api/httpClient';
import { getAmenities } from '../api/amenityApi';
import { createSociety } from '../api/societyApi';
import Checkbox from '@mui/material/Checkbox';

const emptySociety = {
  name: '',
  imageUrl: '',
  address: '',
  summary: '',
  managerName: '',
  managerEmail: '',
  managerContactNumber: '',
  establishmentYear: '',
  amenityIds: [],
};

const readOnlyFieldSx = {
  '& .MuiInputBase-input.Mui-readOnly': {
    backgroundColor: 'action.disabledBackground',
  },
};

function getLoggedInManagerInfo() {
  try {
    const managerInfo = JSON.parse(localStorage.getItem('managerInfo'));
    return {
      managerName: managerInfo?.name ?? '',
      managerEmail: managerInfo?.email ?? '',
      managerContactNumber: managerInfo?.phoneNumber ?? '',
    };
  } catch {
    return { managerName: '', managerEmail: '', managerContactNumber: '' };
  }
}

export default function AddSociety({ open, onClose, onAdd }) {
  const [society, setSociety] = React.useState(emptySociety);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [amenities, setAmenities] = React.useState([]);
  const [loadingAmenities, setLoadingAmenities] = React.useState(false);
  const [wasOpen, setWasOpen] = React.useState(open);

  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setSociety((currentSociety) => ({ ...currentSociety, ...getLoggedInManagerInfo() }));
    }
  }

  const resetForm = () => {
    setSociety({ ...emptySociety, ...getLoggedInManagerInfo() });
    setError(null);
    setSubmitting(false);
  };

  React.useEffect(() => {
    if (!open) {
      return;
    }

    const loadAmenities = async () => {
      setLoadingAmenities(true);
      try {
        const amenityList = await getAmenities();
        setAmenities(Array.isArray(amenityList) ? amenityList : []);
      } catch {
        setAmenities([]);
      } finally {
        setLoadingAmenities(false);
      }
    };

    loadAmenities();
  }, [open]);

  const handleClose = () => {
    resetForm();
    onClose?.();
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setSociety((currentSociety) => ({ ...currentSociety, [name]: value }));
  };

  const handleAmenityChange = (event) => {
    const { value, checked } = event.target;

    setSociety((currentSociety) => ({
      ...currentSociety,
      amenityIds: checked
        ? [...currentSociety.amenityIds, value]
        : currentSociety.amenityIds.filter((amenityId) => amenityId !== value),
    }));
  };


  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const createdSociety = await createSociety(society);
      onAdd?.(createdSociety);
      handleClose();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to add society. Please try again.';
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
        aria-labelledby="add-society-title"
        fullWidth
        maxWidth="sm"
      >
        <form onSubmit={handleSubmit}>
          <DialogTitle id="add-society-title">Add Society</DialogTitle>
          <DialogContent>
            <DialogContentText sx={{ mb: 2 }}>
              Add the society details below.
            </DialogContentText>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}
            <Stack spacing={2}>
              <TextField
                label="Society Name"
                name="name"
                value={society.name}
                onChange={handleChange}
                required
                fullWidth
              />
              <TextField
                label="Society Image URL"
                name="imageUrl"
                type="url"
                value={society.imageUrl}
                onChange={handleChange}
                placeholder="https://example.com/society-image.jpg"
                helperText="Add a publicly accessible image URL"
                required
                fullWidth
              />
              <TextField
                label="Address"
                name="address"
                value={society.address}
                onChange={handleChange}
                required
                fullWidth
                multiline
                minRows={2}
              />
              <TextField
                label="Summary"
                name="summary"
                value={society.summary}
                onChange={handleChange}
                fullWidth
                multiline
                minRows={3}
              />
              <DialogContentText>Manager Contact Information</DialogContentText>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label="Manager Name"
                  name="managerName"
                  value={society.managerName}
                  onChange={handleChange}
                  required
                  fullWidth
                  slotProps={{ input: { readOnly: true } }}
                  sx={readOnlyFieldSx}
                />
                <TextField
                  label="Manager Email"
                  name="managerEmail"
                  type="email"
                  value={society.managerEmail}
                  onChange={handleChange}
                  required
                  fullWidth
                  slotProps={{ input: { readOnly: true } }}
                  sx={readOnlyFieldSx}
                />
              </Stack>
              
              <TextField
                label="Manager Contact Number"
                name="managerContactNumber"
                type="tel"
                value={society.managerContactNumber}
                onChange={handleChange}
                inputProps={{ inputMode: 'tel' }}
                required
                fullWidth
                slotProps={{ input: { readOnly: true } }}
                sx={readOnlyFieldSx}
              />
              
              <TextField
                label="Establishment Year"
                name="establishmentYear"
                type="number"
                value={society.establishmentYear}
                onChange={handleChange}
                inputProps={{ min: 1800, max: new Date().getFullYear() }}
                required
                fullWidth
              />
              <DialogContentText>Amenities</DialogContentText>
              {loadingAmenities ? (
                <DialogContentText>Loading amenities...</DialogContentText>
              ) : amenities.length === 0 ? (
                <DialogContentText>No amenities available.</DialogContentText>
              ) : (
                <FormGroup row sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 2 }}>
                  {amenities.map((amenity) => {
                    const amenityId = amenity.id ?? amenity.Id;
                    const amenityName = amenity.name ?? amenity.Name;

                    return (
                      <FormControlLabel
                        key={amenityId}
                        sx={{ mr: 0 }}
                        control={(
                          <Checkbox
                            value={amenityId}
                            checked={society.amenityIds.includes(amenityId)}
                            onChange={handleAmenityChange}
                          />
                        )}
                        label={amenityName}
                      />
                    );
                  })}
                </FormGroup>
              )}
              
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose} disabled={submitting}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={submitting}>
              {submitting ? 'Adding...' : 'Add'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </React.Fragment>
  );
}