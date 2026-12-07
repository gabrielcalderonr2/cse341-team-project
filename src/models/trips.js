import Trip from "./schemas/trips.js";

// Get all trips
export async function getAllTrips() {
  return Trip.find({}).lean();
}

// Get a trip by ID
export async function getTripById(id) {
  return Trip.findOne({ id }).lean();
}

// Create a new trip
export async function createTrip(tripData) {
  const newTrip = new Trip(tripData);
  return newTrip.save();
}

// Update an existing trip
export async function updateTrip(id, tripData) {
  return Trip.findOneAndUpdate(
    { id },
    { $set: tripData },
    { returnDocument: "after", runValidators: true }
  ).lean();
}

// Delete a trip
export async function deleteTrip(id) {
  return Trip.findOneAndDelete({ id }).lean();
}

// Get available trip regions
export async function getTripRegions() {
  return Trip.distinct("region");
}

// Get available trip seasons
export async function getTripSeasons() {
  return Trip.distinct("bestSeason");
}

// Escape special regular expression characters
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Get trips with pagination, filters, and keyword search
export async function getTripsPaginated({
  page,
  limit,
  region,
  season,
  search,
}) {
  const filters = {};

  // Filter by region
  if (region) {
    filters.region = {
      $regex: `^${escapeRegex(region)}$`,
      $options: "i",
    };
  }

  // Filter by best season
  if (season) {
    filters.bestSeason = {
      $regex: `^${escapeRegex(season)}$`,
      $options: "i",
    };
  }

  // Search by keyword
  if (search) {
    const searchRegex = new RegExp(escapeRegex(search), "i");

    filters.$or = [
      { name: searchRegex },
      { description: searchRegex },
      { region: searchRegex },
      { startStation: searchRegex },
      { endStation: searchRegex },
      { highlights: searchRegex },
    ];
  }

  // Count matching trips
  const totalItems = await Trip.countDocuments(filters);

  // Retrieve the requested page
  const data = await Trip.find(filters)
    .sort({ name: 1, _id: 1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  // Return trips and pagination metadata
  return {
    data,
    pagination: {
      currentPage: page,
      pageSize: limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
      hasNextPage: page * limit < totalItems,
      hasPreviousPage: page > 1,
    },
  };
}
