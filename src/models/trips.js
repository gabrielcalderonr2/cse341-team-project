import Trip from "./schemas/trips.js";

export async function getAllTrips() {
  return Trip.find({}).lean();
}

export async function getTripById(id) {
  return Trip.findOne({ id }).lean();
}

export async function createTrip(tripData) {
  const newTrip = new Trip(tripData);
  return newTrip.save();
}

export async function updateTrip(id, tripData) {
  return Trip.findOneAndUpdate(
    { id },
    { $set: tripData },
    { returnDocument: 'after', runValidators: true }
  ).lean();
}

export async function deleteTrip(id) {
  return Trip.findOneAndDelete({ id }).lean();
}

export async function getTripRegions() {
  return Trip.distinct("region");
}

export async function getTripSeasons() {
  return Trip.distinct("bestSeason");
}
