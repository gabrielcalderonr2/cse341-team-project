import {
  getAllTrips as findAllTrips,
  getTripById as findTripById,
  createTrip as insertTrip,
  updateTrip as modifyTrip,
  deleteTrip as removeTrip,
} from "../models/trips.js";

const editableFields = [
  "id",
  "name",
  "description",
  "region",
  "startStation",
  "endStation",
  "duration",
  "distance",
  "highlights",
  "bestSeason",
  "operatingMonths",
  "imageUrl",
];

function pickTripFields(body) {
  return Object.fromEntries(
    Object.entries(body || {}).filter(([key]) => editableFields.includes(key))
  );
}

function hasInvalidFields(body) {
  return Object.keys(body || {}).some((key) => !editableFields.includes(key));
}

// EJS Controllers
export async function listTripsPage(req, res) {
  return res.render("trips/list", {
    title: "Scenic Train Trips",
  });
}

export async function tripDetailsPage(req, res) {
  try {
    const { tripId } = req.params;
    const details = await findTripById(tripId);

    if (!details) {
      return res.status(404).render("errors/404", {
        title: "Trip Not Found",
      });
    }

    return res.render("trips/details", {
      title: "Trip Details",
      details,
    });
  } catch (error) {
    console.error("Error loading trip details:", error);
    return res.status(500).render("errors/500", {
      title: "Server Error",
    });
  }
}

// API Controllers
export async function getAllTrips(req, res) {
  try {
    const trips = await findAllTrips();
    return res.status(200).json(trips);
  } catch (error) {
    console.error("Error fetching trips:", error);
    return res.status(500).json({ error: "Failed to fetch trips" });
  }
}

export async function getTripById(req, res) {
  try {
    const { id } = req.params;
    const trip = await findTripById(id);

    if (!trip) {
      return res.status(404).json({ error: "Trip not found" });
    }

    return res.status(200).json(trip);
  } catch (error) {
    console.error("Error fetching trip:", error);
    return res.status(500).json({ error: "Failed to fetch trip" });
  }
}

export async function createTrip(req, res) {
  try {
    if (hasInvalidFields(req.body)) {
      return res.status(400).json({ error: "Request contains unsupported fields" });
    }

    const tripData = pickTripFields(req.body);
    const createdTrip = await insertTrip(tripData);
    return res.status(201).json(createdTrip);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "A trip with this ID already exists" });
    }
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ error: "Invalid trip information", details: error.message });
    }
    console.error("Error creating trip:", error);
    return res.status(500).json({ error: "Failed to create trip" });
  }
}

export async function updateTrip(req, res) {
  try {
    if (hasInvalidFields(req.body)) {
      return res.status(400).json({ error: "Request contains unsupported fields" });
    }

    const tripData = pickTripFields(req.body);
    if (Object.keys(tripData).length === 0) {
      return res.status(400).json({ error: "At least one valid trip field is required" });
    }

    const updatedTrip = await modifyTrip(req.params.id, tripData);
    if (!updatedTrip) {
      return res.status(404).json({ error: "Trip not found" });
    }

    return res.status(200).json(updatedTrip);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "A trip with this ID already exists" });
    }
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ error: "Invalid trip information", details: error.message });
    }
    console.error("Error updating trip:", error);
    return res.status(500).json({ error: "Failed to update trip" });
  }
}

export async function deleteTrip(req, res) {
  try {
    const deletedTrip = await removeTrip(req.params.id);
    if (!deletedTrip) {
      return res.status(404).json({ error: "Trip not found" });
    }

    return res.status(200).json({
      message: "Trip deleted successfully",
      trip: deletedTrip,
    });
  } catch (error) {
    console.error("Error deleting trip:", error);
    return res.status(500).json({ error: "Failed to delete trip" });
  }
}
