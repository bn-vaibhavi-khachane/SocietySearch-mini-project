import * as React from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import LocationOnIcon from '@mui/icons-material/LocationOn';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import EventIcon from '@mui/icons-material/Event';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

import { ApiError } from '../api/httpClient';
import { getAmenities } from '../api/amenityApi';
import { getSocietyById } from '../api/societyApi';
import { getUnits } from '../api/unitApi';

const placeholderImage = 'https://placehold.co/1200x420?text=Society+Image';

function InfoRow({ icon: Icon, label, value }) {
    return (
        <Stack direction="row" spacing={1.5} alignItems="flex-start">
            <Icon color="primary" />
            <Box sx={{ textAlign: 'left' }}>
                <Typography variant="caption" color="text.secondary">
                    {label}
                </Typography>
                <Typography variant="body1">{value || '-'}</Typography>
            </Box>
        </Stack>
    );
}

export default function SocietyDetails({ society, onBack }) {
    const [details, setDetails] = React.useState(society ?? {});
    const [units, setUnits] = React.useState([]);
    const [amenities, setAmenities] = React.useState([]);
    const [unitAvailabilityFilter, setUnitAvailabilityFilter] = React.useState('all');
    const [loading, setLoading] = React.useState(Boolean(society?.id));
    const [error, setError] = React.useState(null);

    React.useEffect(() => {
        if (!society?.id) {
            return undefined;
        }

        let cancelled = false;

        const loadSocietyDetails = async () => {
            setLoading(true);
            setError(null);
            try {
                const [societyDetails, societyUnits, amenityList] = await Promise.all([
                    getSocietyById(society.id),
                    getUnits(society.id),
                    getAmenities(),
                ]);
                if (!cancelled) {
                    setDetails(societyDetails);
                    setUnits(Array.isArray(societyUnits) ? societyUnits : []);
                    setAmenities(Array.isArray(amenityList) ? amenityList : []);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err instanceof ApiError ? err.message : 'Unable to load society details.');
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadSocietyDetails();

        return () => {
            cancelled = true;
        };
    }, [society]);

    if (loading) {
        return (
            <Box sx={{ maxWidth: 1200, mx: 'auto', mt: '90px', px: 2, pb: 6 }}>
                {onBack && (
                    <Box sx={{ textAlign: 'left', mb: 2 }}>
                        <Button startIcon={<ArrowBackIcon />} onClick={onBack}>
                            Back to Societies
                        </Button>
                    </Box>
                )}
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                    <CircularProgress />
                </Box>
            </Box>
        );
    }

    if (error) {
        return (
            <Box sx={{ maxWidth: 1200, mx: 'auto', mt: '90px', px: 2, pb: 6 }}>
                {onBack && (
                    <Box sx={{ textAlign: 'left', mb: 2 }}>
                        <Button startIcon={<ArrowBackIcon />} onClick={onBack}>
                            Back to Societies
                        </Button>
                    </Box>
                )}
                <Alert severity="error">{error}</Alert>
            </Box>
        );
    }

    const loadedSociety = details ?? {};
    const selectedAmenityIds = loadedSociety.amenityIds ?? [];
    const amenityNameById = new Map(
        amenities.map((amenity) => [amenity.id ?? amenity.Id, amenity.name ?? amenity.Name]),
    );
    const selectedAmenityNames = selectedAmenityIds.map(
        (amenityId) => amenityNameById.get(amenityId) ?? amenityId,
    );
    const unitCountsByType = units
        .filter((unit) => unit.availabilityStatus)
        .reduce((counts, unit) => {
            const unitType = unit.type || 'Unspecified';
            counts.set(unitType, (counts.get(unitType) ?? 0) + (Number(unit.availableUnits) || 0));
            return counts;
        }, new Map());
    const filteredUnits = units.filter(
        (unit) => unitAvailabilityFilter === 'all'
            || unit.availabilityStatus === (unitAvailabilityFilter === 'available'),
    );

    return (
        <Box sx={{ maxWidth: 1200, mx: 'auto', mt: '90px', px: 2, pb: 6 }}>
            {onBack && (
                <Box sx={{ textAlign: 'left', mb: 2 }}>
                    <Button startIcon={<ArrowBackIcon />} onClick={onBack}>
                        Back to Societies
                    </Button>
                </Box>
            )}

            {/* Section 1: society image */}
            <Card sx={{ overflow: 'hidden' }}>
                <Box
                    component="img"
                    src={loadedSociety.societyImageUrl || loadedSociety.imageUrl || loadedSociety.img || placeholderImage}
                    alt={loadedSociety.name || loadedSociety.title || 'Society'}
                    sx={{ width: '100%', height: { xs: 220, md: 420 }, objectFit: 'cover', display: 'block' }}
                />
                <CardContent sx={{ textAlign: 'left' }}>
                    <Typography variant="h4" fontWeight="bold">
                        {loadedSociety.name || loadedSociety.title || 'Society Details'}
                    </Typography>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1 }}>
                        <LocationOnIcon fontSize="small" color="action" />
                        <Typography variant="body2" color="text.secondary">
                            {loadedSociety.address || 'Address not available'}
                        </Typography>
                    </Stack>
                </CardContent>
            </Card>

            {/* Section 2: society information */}
            <Card sx={{ mt: 3 }}>
                <CardContent sx={{ textAlign: 'left' }}>
                    <Typography variant="h6" fontWeight="bold" gutterBottom>
                        Society Information
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    {loadedSociety.summary && (
                        <Typography variant="body1" sx={{ mb: 3 }}>
                            {loadedSociety.summary}
                        </Typography>
                    )}
                    <Grid container spacing={3}>
                        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                            <InfoRow icon={PersonIcon} label="Manager" value={loadedSociety.managerName} />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                            <InfoRow icon={EmailIcon} label="Manager Email" value={loadedSociety.managerEmail} />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                            <InfoRow icon={PhoneIcon} label="Contact Number" value={loadedSociety.managerContactNumber} />
                        </Grid>
                        
                        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                            <InfoRow icon={EventIcon} label="Established" value={loadedSociety.establishmentYear} />
                        </Grid>
                        
                        <Grid item xs={12}>
                            <Box sx={{ textAlign: 'left' }}>
                                <Typography variant="body2" color="text.secondary">
                                    Amenities
                                </Typography>
                                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 0.5 }}>
                                    {selectedAmenityNames.length > 0 ? (
                                        selectedAmenityNames.map((amenityName) => (
                                            <Chip
                                                key={amenityName}
                                                label={amenityName}
                                                size="medium"
                                                color="primary"
                                                variant="outlined"
                                            />
                                        ))
                                    ) : (
                                        <Typography variant="body1">-</Typography>
                                    )}
                                </Stack>
                            </Box>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            <Card sx={{ mt: 3 }}>
                <CardContent sx={{ textAlign: 'left' }}>
                    <Stack
                        direction={{ xs: 'column', md: 'row' }}
                        alignItems={{ xs: 'stretch', md: 'center' }}
                        justifyContent="space-between"
                        spacing={2}
                    >
                        <Typography variant="h6" fontWeight="bold">
                            Units
                        </Typography>
                        <RadioGroup
                            row
                            name="details-unit-availability-filter"
                            value={unitAvailabilityFilter}
                            onChange={(event) => setUnitAvailabilityFilter(event.target.value)}
                            sx={{ columnGap: 1, flexWrap: 'wrap' }}
                        >
                            <FormControlLabel value="all" control={<Radio />} label="All" sx={{ mr: 1 }} />
                            <FormControlLabel value="available" control={<Radio color="success" />} label="Available" sx={{ mr: 1 }} />
                            <FormControlLabel value="occupied" control={<Radio color="error" />} label="Occupied" sx={{ mr: 0 }} />
                        </RadioGroup>
                    </Stack>
                    <Divider sx={{ my: 2 }} />

                    {units.length === 0 ? (
                        <Typography variant="body2" color="text.secondary">
                            No units added for this society yet.
                        </Typography>
                    ) : filteredUnits.length === 0 ? (
                        <Typography variant="body2" color="text.secondary">
                            No {unitAvailabilityFilter} units found for this society.
                        </Typography>
                    ) : (
                        filteredUnits.map((unit) => (
                            <Accordion key={unit.id} disableGutters>
                                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                    <Stack direction="row" spacing={1} alignItems="center" sx={{ width: '100%', pr: 1 }}>
                                        <Typography sx={{ fontWeight: 'bold', flexGrow: 1 }}>{unit.type}</Typography>
                                        <Chip
                                            label={unit.availabilityStatus ? 'Available' : 'Occupied'}
                                            color={unit.availabilityStatus ? 'success' : 'default'}
                                            size="small"
                                        />
                                    </Stack>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <Grid container spacing={3}>
                                        <Grid size={{ xs: 12, sm: 4 }}>
                                            <InfoRow icon={EventIcon} label="Unit Type" value={unit.type} />
                                        </Grid>
                                        <Grid size={{ xs: 12, sm: 4 }}>
                                            <InfoRow icon={EventIcon} label="Available Units" value={unit.availableUnits} />
                                        </Grid>
                                        <Grid size={{ xs: 12, sm: 4 }}>
                                            <InfoRow
                                                icon={EventIcon}
                                                label="Availability Status"
                                                value={unit.availabilityStatus ? 'Available' : 'Occupied'}
                                            />
                                        </Grid>
                                    </Grid>
                                </AccordionDetails>
                            </Accordion>
                        ))
                    )}
                </CardContent>
            </Card>
        </Box>
    );
}