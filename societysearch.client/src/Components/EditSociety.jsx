import * as React from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import Grid from '@mui/material/Grid';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

import { ApiError } from '../api/httpClient';
import { getAmenities } from '../api/amenityApi';
import { updateSociety } from '../api/societyApi';
import { deleteUnit, getUnits } from '../api/unitApi';
import AddUnits from './AddUnits';
import EditUnits from './EditUnits';

const buildSocietyState = (initialSociety) => ({
	name: initialSociety?.name ?? initialSociety?.title ?? '',
	imageUrl: initialSociety?.imageUrl ?? initialSociety?.img ?? '',
	address: initialSociety?.address ?? '',
	summary: initialSociety?.summary ?? '',
	establishmentYear: initialSociety?.establishmentYear ?? '',
	amenityIds: initialSociety?.amenityIds ?? [],
});

function ReadOnlyField({ label, value }) {
	return (
		<Box sx={{ textAlign: 'left' }}>
			<Typography variant="caption" color="text.secondary">
				{label}
			</Typography>
			<Typography variant="body1">{value || '-'}</Typography>
		</Box>
	);
}

function SocietyImage({ imageUrl }) {
	const [failedUrl, setFailedUrl] = React.useState(null);
	const hasError = Boolean(imageUrl) && failedUrl === imageUrl;

	if (!imageUrl || hasError) {
		return (
			<Box
				sx={{
					height: 220,
					borderRadius: 1,
					border: '1px dashed',
					borderColor: 'divider',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
				}}
			>
				<Typography variant="body2" color="text.secondary">
					{imageUrl ? 'Image could not be loaded.' : 'No image added yet.'}
				</Typography>
			</Box>
		);
	}

	return (
		<Box
			component="img"
			src={imageUrl}
			alt="Society"
			onError={() => setFailedUrl(imageUrl)}
			sx={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 1, display: 'block' }}
		/>
	);
}

export default function EditSociety({ society: initialSociety, onBack, onSaved }) {
	const societyId = initialSociety?.id;

	const [society, setSociety] = React.useState(buildSocietyState(initialSociety));
	const [isEditing, setIsEditing] = React.useState(false);
	const [saving, setSaving] = React.useState(false);
	const [societyError, setSocietyError] = React.useState(null);

	const [amenities, setAmenities] = React.useState([]);

	const [units, setUnits] = React.useState([]);
	const [loadingUnits, setLoadingUnits] = React.useState(false);
	const [unitsError, setUnitsError] = React.useState(null);
	const [unitsRefreshToken, setUnitsRefreshToken] = React.useState(0);
	const [unitAvailabilityFilter, setUnitAvailabilityFilter] = React.useState('all');

	const [addUnitsOpen, setAddUnitsOpen] = React.useState(false);
	const [unitBeingEdited, setUnitBeingEdited] = React.useState(null);
	const [unitBeingDeleted, setUnitBeingDeleted] = React.useState(null);
	const [deleting, setDeleting] = React.useState(false);
	const [toastMessage, setToastMessage] = React.useState('');

	React.useEffect(() => {
		let cancelled = false;

		getAmenities()
			.then((amenityList) => {
				if (!cancelled) {
					setAmenities(Array.isArray(amenityList) ? amenityList : []);
				}
			})
			.catch(() => {
				if (!cancelled) {
					setAmenities([]);
				}
			});

		return () => {
			cancelled = true;
		};
	}, []);

	React.useEffect(() => {
		if (!societyId) {
			return undefined;
		}

		let cancelled = false;

		const loadUnits = async () => {
			setLoadingUnits(true);
			setUnitsError(null);
			try {
				const unitList = await getUnits(societyId);
				if (!cancelled) {
					setUnits(Array.isArray(unitList) ? unitList : []);
				}
			} catch {
				if (!cancelled) {
					setUnitsError('Unable to load units for this society.');
				}
			} finally {
				if (!cancelled) {
					setLoadingUnits(false);
				}
			}
		};

		loadUnits();

		return () => {
			cancelled = true;
		};
	}, [societyId, unitsRefreshToken]);

	const amenityNameById = React.useMemo(() => {
		const nameById = new Map();
		amenities.forEach((amenity) => {
			nameById.set(amenity.id ?? amenity.Id, amenity.name ?? amenity.Name);
		});
		return nameById;
	}, [amenities]);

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

	const handleCancelEdit = () => {
		setSociety(buildSocietyState(initialSociety));
		setSocietyError(null);
		setIsEditing(false);
	};

	const handleSubmit = async (event) => {
		event.preventDefault();
		setSaving(true);
		setSocietyError(null);
		try {
			const updatedSociety = await updateSociety(societyId, society);
			setIsEditing(false);
			setToastMessage('Society updated successfully.');
			onSaved?.(updatedSociety);
		} catch (err) {
			setSocietyError(
				err instanceof ApiError ? err.message : 'Failed to update society. Please try again.',
			);
		} finally {
			setSaving(false);
		}
	};

	const refreshUnits = (message) => {
		setUnitsRefreshToken((token) => token + 1);
		setToastMessage(message);
	};

	const handleConfirmDeleteUnit = async () => {
		setDeleting(true);
		try {
			await deleteUnit(unitBeingDeleted.id);
			setUnitBeingDeleted(null);
			refreshUnits('Unit deleted successfully.');
		} catch (err) {
			setToastMessage(
				err instanceof ApiError ? err.message : 'Failed to delete unit. Please try again.',
			);
		} finally {
			setDeleting(false);
		}
	};

	const filteredUnits = units.filter(
		(unit) => unitAvailabilityFilter === 'all'
			|| unit.availabilityStatus === (unitAvailabilityFilter === 'available'),
	);

	return (
		<Box sx={{ maxWidth: 1000, mx: 'auto', mt: '90px', px: 2, pb: 6 }}>
			{onBack && (
				<Box sx={{ textAlign: 'left', mb: 2 }}>
					<Button startIcon={<ArrowBackIcon />} onClick={onBack}>
						Back to Societies
					</Button>
				</Box>
			)}

			{/* Section 1: society information */}
			<Card>
				<CardContent sx={{ textAlign: 'left' }}>
					<Stack direction="row" alignItems="center" justifyContent="space-between">
						<Typography variant="h6" fontWeight="bold">
							Society Information
						</Typography>
						{!isEditing && (
							<Button
								variant="outlined"
								startIcon={<EditIcon />}
								onClick={() => setIsEditing(true)}
                                sx={{marginLeft: "10px"}}
							>
								Edit
							</Button>
						)}
					</Stack>
					<Divider sx={{ my: 2 }} />

					{societyError && (
						<Alert severity="error" sx={{ mb: 2 }}>
							{societyError}
						</Alert>
					)}

					{isEditing ? (
						<form onSubmit={handleSubmit}>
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
									helperText="Add a publicly accessible image URL"
									required
									fullWidth
								/>
								<SocietyImage imageUrl={society.imageUrl} />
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
									required
									fullWidth
									multiline
									minRows={3}
								/>
								<TextField
									label="Establishment Year"
									name="establishmentYear"
									type="number"
									value={society.establishmentYear}
									onChange={handleChange}
									inputProps={{ min: 1900, max: new Date().getFullYear() }}
									required
									fullWidth
								/>
								<Box>
									<Typography variant="subtitle2" color="text.secondary">
										Amenities
									</Typography>
									{amenities.length === 0 ? (
										<Typography variant="body2" color="text.secondary">
											No amenities available.
										</Typography>
									) : (
										<FormGroup row sx={{ columnGap: 2 }}>
											{amenities.map((amenity) => {
												const amenityId = amenity.id ?? amenity.Id;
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
														label={amenity.name ?? amenity.Name}
													/>
												);
											})}
										</FormGroup>
									)}
								</Box>
								<Stack direction="row" spacing={1} justifyContent="flex-end">
									<Button onClick={handleCancelEdit} disabled={saving}>
										Cancel
									</Button>
									<Button type="submit" variant="contained" disabled={saving}>
										{saving ? 'Saving...' : 'Save Changes'}
									</Button>
								</Stack>
							</Stack>
						</form>
					) : (
						<Grid container spacing={3}>
							<Grid size={{ xs: 12 }}>
								<SocietyImage imageUrl={society.imageUrl} />
							</Grid>
							<Grid size={{ xs: 12, sm: 6 }}>
								<ReadOnlyField label="Society Name" value={society.name} />
							</Grid>
							<Grid size={{ xs: 12, sm: 6 }}>
								<ReadOnlyField label="Establishment Year" value={society.establishmentYear} />
							</Grid>
							<Grid size={{ xs: 12 }}>
								<ReadOnlyField label="Address" value={society.address} />
							</Grid>
							<Grid size={{ xs: 12 }}>
								<ReadOnlyField label="Summary" value={society.summary} />
							</Grid>
							<Grid size={{ xs: 12 }}>
								<ReadOnlyField label="Society Image URL" value={society.imageUrl} />
							</Grid>
							<Grid size={{ xs: 12 }}>
								<Typography variant="body2" color="text.secondary">
									Amenities
								</Typography>
								<Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 0.5 }}>
									{society.amenityIds.length > 0 ? (
										society.amenityIds.map((amenityId) => (
											<Chip
												key={amenityId}
												label={amenityNameById.get(amenityId) ?? amenityId}
												size="medium"
												color="primary"
												variant="outlined"
											/>
										))
									) : (
										<Typography variant="body1">-</Typography>
									)}
								</Stack>
							</Grid>
						</Grid>
					)}
				</CardContent>
			</Card>

			{/* Section 2: units */}
			<Card sx={{ mt: 3 }}>
				<CardContent sx={{ textAlign: 'left' }}>
					<Stack
						direction={{ xs: 'column', md: 'row' }}
						alignItems={{ xs: 'stretch', md: 'center' }}
						justifyContent="space-between"
						spacing={2}
					>
						<Stack
							direction={{ xs: 'column', sm: 'row' }}
							alignItems={{ xs: 'flex-start', sm: 'center' }}
							spacing={{ xs: 1, sm: 3 }}
						>
							<Typography variant="h6" fontWeight="bold">
								Units
							</Typography>
							<RadioGroup
								row
								name="unit-availability-filter"
								value={unitAvailabilityFilter}
								onChange={(event) => setUnitAvailabilityFilter(event.target.value)}
								sx={{ columnGap: 1, flexWrap: 'wrap' }}
							>
								<FormControlLabel value="all" control={<Radio />} label="All" sx={{ mr: 1 }} />
								<FormControlLabel value="available" control={<Radio color="success" />} label="Available" sx={{ mr: 1 }} />
								<FormControlLabel value="occupied" control={<Radio color="error" />} label="Occupied" sx={{ mr: 0 }} />
							</RadioGroup>
						</Stack>
						<Button
							variant="contained"
							startIcon={<AddIcon />}
							onClick={() => setAddUnitsOpen(true)}
							sx={{ alignSelf: { xs: 'flex-start', md: 'center' } }}
						>
							Add Units
						</Button>
					</Stack>
					<Divider sx={{ my: 2 }} />

					{loadingUnits && (
						<Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
							<CircularProgress />
						</Box>
					)}

					{!loadingUnits && unitsError && <Alert severity="error">{unitsError}</Alert>}

					{!loadingUnits && !unitsError && units.length === 0 && (
						<Typography variant="body2" color="text.secondary">
							No units added for this society yet.
						</Typography>
					)}
					{!loadingUnits && !unitsError && units.length > 0 && filteredUnits.length === 0 && (
						<Typography variant="body2" color="text.secondary">
							No {unitAvailabilityFilter} units found for this society.
						</Typography>
					)}

					{!loadingUnits && !unitsError && filteredUnits.map((unit) => (
						<Accordion key={unit.id}>
							<AccordionSummary expandIcon={<ExpandMoreIcon />}>
								<Stack
									direction="row"
									spacing={1}
									alignItems="center"
									sx={{ width: '100%', pr: 1 }}
								>
									<Typography sx={{ fontWeight: 'bold', flexGrow: 1 }}>{unit.type}</Typography>
									<Chip
										label={unit.availabilityStatus ? 'Available' : 'Occupied'}
										color={unit.availabilityStatus ? 'success' : 'default'}
										size="small"
									/>
									<Button
										size="small"
										variant="outlined"
										startIcon={<EditIcon />}
										onClick={(event) => {
											event.stopPropagation();
											setUnitBeingEdited(unit);
										}}
									>
										Edit Unit
									</Button>
									<Button
										size="small"
										variant="outlined"
										color="error"
										startIcon={<DeleteIcon />}
										onClick={(event) => {
											event.stopPropagation();
											setUnitBeingDeleted(unit);
										}}
									>
										Delete Unit
									</Button>
								</Stack>
							</AccordionSummary>
							<AccordionDetails>
								<Grid container spacing={3}>
									<Grid size={{ xs: 12, sm: 4 }}>
										<ReadOnlyField label="Unit Type" value={unit.type} />
									</Grid>
									<Grid size={{ xs: 12, sm: 4 }}>
										<ReadOnlyField label="Available Units" value={String(unit.availableUnits)} />
									</Grid>
									<Grid size={{ xs: 12, sm: 4 }}>
										<ReadOnlyField
											label="Availability Status"
											value={unit.availabilityStatus ? 'Available' : 'Occupied'}
										/>
									</Grid>
								</Grid>
							</AccordionDetails>
						</Accordion>
					))}
				</CardContent>
			</Card>

			<AddUnits
				key={addUnitsOpen ? 'add-units-open' : 'add-units-closed'}
				open={addUnitsOpen}
				onClose={() => setAddUnitsOpen(false)}
				societyId={societyId}
				onAdd={() => refreshUnits('Unit added successfully.')}
			/>
			<EditUnits
				key={unitBeingEdited?.id ?? 'edit-unit'}
				open={Boolean(unitBeingEdited)}
				onClose={() => setUnitBeingEdited(null)}
				initialUnit={unitBeingEdited}
				onSave={() => refreshUnits('Unit updated successfully.')}
			/>
			<Dialog open={Boolean(unitBeingDeleted)} onClose={() => setUnitBeingDeleted(null)}>
				<DialogTitle>Delete Unit</DialogTitle>
				<DialogContent>
					<DialogContentText>
						{`Are you sure you want to delete the "${unitBeingDeleted?.type ?? ''}" unit? This action cannot be undone.`}
					</DialogContentText>
				</DialogContent>
				<DialogActions>
					<Button onClick={() => setUnitBeingDeleted(null)} disabled={deleting}>
						Cancel
					</Button>
					<Button
						onClick={handleConfirmDeleteUnit}
						color="error"
						variant="contained"
						disabled={deleting}
					>
						{deleting ? 'Deleting...' : 'Delete'}
					</Button>
				</DialogActions>
			</Dialog>
			<Snackbar
				open={Boolean(toastMessage)}
				autoHideDuration={4000}
				onClose={() => setToastMessage('')}
				message={toastMessage}
			/>
		</Box>
	);
}
