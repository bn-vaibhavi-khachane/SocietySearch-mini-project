import ImageList from "@mui/material/ImageList";
import ImageListItem from "@mui/material/ImageListItem";
import ImageListItemBar from "@mui/material/ImageListItemBar";
import ListSubheader from "@mui/material/ListSubheader";
import IconButton from "@mui/material/IconButton";
import InfoIcon from "@mui/icons-material/Info";
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import Radio from "@mui/material/Radio";
import FormControlLabel from "@mui/material/FormControlLabel";
import Button from "@mui/material/Button";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import React from "react";
import { RadioGroup } from "@mui/material";
import AddSociety from "./AddSociety";
import EditSociety from "./EditSociety";
import SocietyDetails from "./SocietyDetails";
import { getAllSocieties } from "../api/societyApi";

const placeholderImage = "https://placehold.co/400x300?text=Society";

function mapSocietyDtoToItem(society) {
    return {
        id: society.id,
        img: society.societyImageUrl || placeholderImage,
        imageUrl: society.societyImageUrl,
        title: society.name,
        name: society.name,
        author: society.address,
        address: society.address,
        summary: society.summary,
        establishmentYear: society.establishmentYear,
        amenityIds: society.amenityIds ?? [],
    };
}

export default function SocietyGrid({ onDetailsViewChange, isManager = false }) {
    const [addSocietyOpen, setAddSocietyOpen] = React.useState(false);
    const [editSocietyOpen, setEditSocietyOpen] = React.useState(false);
    const [selectedSociety, setSelectedSociety] = React.useState(null);
    const [detailsSociety, setDetailsSociety] = React.useState(null);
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
                const societyList = await getAllSocieties();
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
    }, [refreshToken]);

    const handleSocietyAdded = () => {
        setAddSocietySuccess(true);
        setRefreshToken((token) => token + 1);
    };

    const handleEditClick = (society) => {
        setSelectedSociety(society);
        setEditSocietyOpen(true);
    };

    const showSocietyDetails = (society) => {
        setDetailsSociety(society);
        onDetailsViewChange?.(true);
    };

    const hideSocietyDetails = () => {
        setDetailsSociety(null);
        onDetailsViewChange?.(false);
    };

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
                Unit Availability:
                <RadioGroup
                    row
                    aria-label="units"
                    name="row-radio-buttons-group"
                    defaultValue="available"
                    sx={{ display: "flex", flexDirection: "row", gap: "20px", alignItems: "center" }}
                >
                    <FormControlLabel 
                        value="available" 
                        control={<Radio color="success" />} 
                        label="Available" 
                    />
                    <FormControlLabel 
                        value="not_available" 
                        control={<Radio color="error" />} 
                        label="Occupied" 
                    />
                </RadioGroup>
                {isManager && (
                    <Button 
                        variant="contained" 
                        color="primary" 
                        startIcon={<AddIcon />}
                        sx={{ marginLeft: "875px" }}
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
                sx={{ width: "100%", height: "100vh" }}
            >
                {societies.map((item) => (
                    <ImageListItem key={item.id ?? item.img}>
                        <img
                            srcSet={`${item.img}?w=248&fit=crop&auto=format&dpr=2 2x`}
                            src={`${item.img}?w=248&fit=crop&auto=format`}
                            alt={item.title}
                            loading="lazy"
                        />
                        <ImageListItemBar
                            sx={{
                                height:"200px",
                                textAlign:"left",
                            }}
                            title={item.title}
                            subtitle={item.author}
                            actionIcon={
                                <div style={{ display: "flex", gap: "5px" }}>
                                    {isManager && (
                                        <>
                                            <IconButton
                                                aria-label={`delete ${item.title}`}
                                                color="error"
                                            >
                                                <DeleteIcon sx={{ fontSize: "35px" }} />
                                            </IconButton>
                                            <IconButton
                                                aria-label={`edit ${item.title}`}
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
                                        aria-label={`info about ${item.title}`}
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
            <EditSociety
                key={selectedSociety?.img ?? "edit-society"}
                open={editSocietyOpen}
                onClose={() => setEditSocietyOpen(false)}
                initialSociety={selectedSociety}
                onSave={() => setEditSocietyOpen(false)}
            />
            <Snackbar
                open={addSocietySuccess}
                autoHideDuration={4000}
                onClose={() => setAddSocietySuccess(false)}
                message="Society added successfully."
            />
        </React.Fragment>
    );
}

