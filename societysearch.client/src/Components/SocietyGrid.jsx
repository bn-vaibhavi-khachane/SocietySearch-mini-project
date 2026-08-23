import ImageList from "@mui/material/ImageList";
import ImageListItem from "@mui/material/ImageListItem";
import ImageListItemBar from "@mui/material/ImageListItemBar";
import ListSubheader from "@mui/material/ListSubheader";
import IconButton from "@mui/material/IconButton";
import InfoIcon from "@mui/icons-material/Info";
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import Button from "@mui/material/Button";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import React from "react";
import AddSociety from "./AddSociety";
import EditSociety from "./EditSociety";
import SocietyDetails from "./SocietyDetails";
import { ApiError } from "../api/httpClient";
import { deleteSociety, getAllSocieties } from "../api/societyApi";

const placeholderImage = "https://placehold.co/400x300?text=Society";

function mapSocietyDtoToItem(society) {
    return {
        id: society.id,
        imageUrl: society.societyImageUrl,
        name: society.name,
        address: society.address,
        summary: society.summary,
        establishmentYear: society.establishmentYear,
        amenityIds: society.amenityIds ?? [],
    };
}

export default function SocietyGrid({ onDetailsViewChange, isManager = false, searchTerm = '' }) {
    const [addSocietyOpen, setAddSocietyOpen] = React.useState(false);
    const [selectedSociety, setSelectedSociety] = React.useState(null);
    const [detailsSociety, setDetailsSociety] = React.useState(null);
    const [societyBeingDeleted, setSocietyBeingDeleted] = React.useState(null);
    const [deleting, setDeleting] = React.useState(false);
    const [addSocietySuccess, setAddSocietySuccess] = React.useState(false);
    const [societies, setSocieties] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState(null);

    const [refreshToken, setRefreshToken] = React.useState(0);

    React.useEffect(() => {
        let cancelled = false;

        const loadSocieties = async () => {
            setLoading(true);
            setError(null);
            try {
                const searchValue = searchTerm.trim();
                const societyList = searchValue
                    ? await Promise.all([
                        getAllSocieties({ name: searchValue }),
                        getAllSocieties({ address: searchValue }),
                    ]).then(([nameMatches, addressMatches]) => {
                        const matchesById = new Map();
                        [...nameMatches, ...addressMatches].forEach((society) => {
                            matchesById.set(society.id, society);
                        });
                        return Array.from(matchesById.values());
                    })
                    : await getAllSocieties();
                if (!cancelled) {
                    setSocieties(Array.isArray(societyList) ? societyList.map(mapSocietyDtoToItem) : []);
                }
            } catch {
                if (!cancelled) {
                    setError("Unable to load societies. Please try again later.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadSocieties();

        return () => {
            cancelled = true;
        };
    }, [refreshToken, searchTerm]);

    const handleSocietyAdded = () => {
        setAddSocietySuccess(true);
        setRefreshToken((token) => token + 1);
    };

    const handleEditClick = (society) => {
        setSelectedSociety(society);
        onDetailsViewChange?.(true);
    };

    const hideSocietyEdit = () => {
        setSelectedSociety(null);
        onDetailsViewChange?.(false);
        setRefreshToken((token) => token + 1);
    };

    const showSocietyDetails = (society) => {
        setDetailsSociety(society);
        onDetailsViewChange?.(true);
    };

    const hideSocietyDetails = () => {
        setDetailsSociety(null);
        onDetailsViewChange?.(false);
    };

    const handleConfirmDelete = async () => {
        setDeleting(true);
        try {
            await deleteSociety(societyBeingDeleted.id);
            setSocietyBeingDeleted(null);
            setRefreshToken((token) => token + 1);
            setAddSocietySuccess(true);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : "Unable to delete society. Please try again.");
        } finally {
            setDeleting(false);
        }
    };

    if (selectedSociety) {
        return (
            <EditSociety
                society={selectedSociety}
                onBack={hideSocietyEdit}
            />
        );
    }

    if (detailsSociety) {
        return (
            <SocietyDetails
                society={detailsSociety}
                onBack={hideSocietyDetails}
            />
        );
    }

    return (
        <React.Fragment>
            <ListSubheader
                component="div"
                style={{
                    position: "relative",
                    fontSize: "20px",
                    fontWeight: "bold",
                    color: "#111",
                    textAlign: "left",
                    marginTop: "75px",
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: "50px",
                }}
            >
                {isManager && (
                    <Button 
                        variant="contained" 
                        color="primary" 
                        startIcon={<AddIcon />}
                        sx={{ left:"100em" }}
                        onClick={() => setAddSocietyOpen(true)}
                    >
                        Add Society
                    </Button>
                )}
            </ListSubheader>

            {loading && (
                <div style={{ display: "flex", justifyContent: "center", marginTop: "40px" }}>
                    <CircularProgress />
                </div>
            )}

            {!loading && error && (
                <Alert severity="error" sx={{ marginTop: "20px" }}>
                    {error}
                </Alert>
            )}

            {!loading && !error && (
            <ImageList
                style={{ marginTop: "15px" }}
                rowHeight={500}
                sx={{ width: "100%", height: "100vh" }}
            >
                {societies.map((item) => (
                    <ImageListItem key={item.id ?? item.imageUrl}>
                        <img
                            src={item.imageUrl || placeholderImage}
                            alt={item.name}
                            loading="lazy"
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                        <ImageListItemBar
                            sx={{
                                height:"135px",
                                textAlign:"left",
                                "& .MuiImageListItemBar-title": {
                                    fontSize: "1.125rem",
                                    fontWeight: 600,
                                },
                            }}
                            title={item.name}
                            subtitle={(
                                <>
                                    <span
                                        style={{
                                            display: "-webkit-box",
                                            WebkitBoxOrient: "vertical",
                                            WebkitLineClamp: 2,
                                            overflow: "hidden",
                                            fontSize: "0.95rem",
                                            lineHeight: 1.35,
                                        }}
                                    >
                                        {item.summary || "No summary available."}
                                    </span>
                                    <span style={{ display: "block", marginTop: "4px", fontSize: "0.875rem" }}>
                                        {item.address}
                                    </span>
                                </>
                            )}
                            actionIcon={
                                <div style={{ display: "flex", gap: "5px" }}>
                                    {isManager && (
                                        <>
                                            <IconButton
                                                aria-label={`delete ${item.name}`}
                                                color="error"
                                                onClick={() => setSocietyBeingDeleted(item)}
                                            >
                                                <DeleteIcon sx={{ fontSize: "35px" }} />
                                            </IconButton>
                                            <IconButton
                                                aria-label={`edit ${item.name}`}
                                                color="primary"
                                                onClick={() => handleEditClick(item)}
                                            >
                                                <EditIcon sx={{ fontSize: "35px" }} />
                                            </IconButton>
                                        </>
                                    )}
                                    <IconButton
                                        // sx={{ color: "rgba(255, 255, 255, 0.54)" }}
                                        color="secondary"
                                        aria-label={`info about ${item.name}`}
                                        onClick={() => showSocietyDetails(item)}
                                    >
                                        <InfoIcon sx={{ fontSize: "35px" }} />
                                    </IconButton>
                                    
                                </div>
                            }
                        />
                    </ImageListItem>
                ))}
            </ImageList>
            )}
            <AddSociety
                open={addSocietyOpen}
                onClose={() => setAddSocietyOpen(false)}
                onAdd={handleSocietyAdded}
            />
            <Snackbar
                open={addSocietySuccess}
                autoHideDuration={4000}
                onClose={() => setAddSocietySuccess(false)}
                message="Society saved successfully."
            />
            <Dialog
                open={Boolean(societyBeingDeleted)}
                onClose={() => !deleting && setSocietyBeingDeleted(null)}
            >
                <DialogTitle>Delete Society</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        {`Are you sure you want to delete "${societyBeingDeleted?.name ?? ''}" and all of its units? This action cannot be undone.`}
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setSocietyBeingDeleted(null)} disabled={deleting}>
                        Cancel
                    </Button>
                    <Button onClick={handleConfirmDelete} color="error" variant="contained" disabled={deleting}>
                        {deleting ? "Deleting..." : "Delete"}
                    </Button>
                </DialogActions>
            </Dialog>
        </React.Fragment>
    );
}

