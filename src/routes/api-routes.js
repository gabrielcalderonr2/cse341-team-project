import { Router } from 'express';
import { trainsApi } from './trains.js';
import {
  getSchedulesForTrip,
  getSchedulesForTripAndMonth,
} from '../controllers/schedules.js';
import { getAllBookings } from '../controllers/bookings.js';
import {
  getAllStations,
  getStationById,
} from "../controllers/stations.js";
import {
  getAllTicketClasses,
  getTicketClassesForDay,
  getTicketClassByName,
} from "../controllers/ticket-classes.js";
import {
  getAllTrips,
  getTripById,
  createTrip,
  updateTrip,
  deleteTrip,
} from "../controllers/trips.js";
import { requireApiRole } from '../middleware/auth.js';

const router = Router();

// Trains API
router.get('/api/trains', trainsApi);
// Stations API
router.get('/api/stations', getAllStations);
router.get('/api/stations/:id', getStationById);
// Ticket Classes API
router.get('/api/ticket-classes', (req, res, next) => {
  if (req.query.day) {
    return getTicketClassesForDay(req, res, next);
  }

  return getAllTicketClasses(req, res, next);
});
router.get('/api/ticket-classes/:className', getTicketClassByName);

// Trips API
router.get("/api/trips", getAllTrips);
router.get("/api/trips/:id", getTripById);
router.post("/api/trips", requireApiRole("admin"), createTrip);
router.put("/api/trips/:id", requireApiRole("admin"), updateTrip);
router.delete("/api/trips/:id", requireApiRole("admin"), deleteTrip);


/**
 * @openapi
 * /api/trips:
 *   get:
 *     summary: Get all trips
 *     description: Returns all scenic train trips. Supports pagination, region and season filters, and keyword search.
 *     tags:
 *       - Trips
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number.
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of trips per page.
 *       - in: query
 *         name: region
 *         schema:
 *           type: string
 *         description: Filter trips by region.
 *       - in: query
 *         name: season
 *         schema:
 *           type: string
 *         description: Filter trips by best season.
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search trips by keyword.
 *     responses:
 *       200:
 *         description: Trips retrieved successfully. Without query parameters, returns an array. With query parameters, returns paginated results.
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - type: array
 *                   items:
 *                     type: object
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         currentPage:
 *                           type: integer
 *                         pageSize:
 *                           type: integer
 *                         totalItems:
 *                           type: integer
 *                         totalPages:
 *                           type: integer
 *                         hasNextPage:
 *                           type: boolean
 *                         hasPreviousPage:
 *                           type: boolean
 *       400:
 *         description: Invalid or unsupported query parameters.
 *       500:
 *         description: Failed to fetch trips.
 */


/**
 * @openapi
 * /api/trips/{id}:
 *   get:
 *     summary: Get a trip by ID
 *     description: Returns a specific scenic train trip.
 *     tags:
 *       - Trips
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique trip identifier
 *     responses:
 *       200:
 *         description: Trip found
 *       404:
 *         description: Trip not found
 *       500:
 *         description: Failed to fetch trip
 */

/**
 * @openapi
 * /api/trips/{id}/schedules:
 *   get:
 *     summary: Get schedules for a specific trip
 *     description: Returns schedules for a trip. An optional month can be provided to check whether the trip operates during that month.
 *     tags:
 *       - Schedules
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique identifier of the trip
 *       - in: query
 *         name: month
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 12
 *         description: Month number (1-12)
 *     responses:
 *       200:
 *         description: List of schedules for the selected trip
 *       500:
 *         description: Failed to fetch schedules
 */
router.get('/api/trips/:id/schedules', (req, res, next) => {
  if (req.query.month) {
    return getSchedulesForTripAndMonth(req, res, next);
  }

  return getSchedulesForTrip(req, res, next);
});

/**
 * @openapi
 * /api/bookings:
 *   get:
 *     summary: Get all bookings
 *     description: Returns all bookings stored in the database.
 *     tags:
 *       - Bookings
 *     responses:
 *       200:
 *         description: List of bookings
 *       500:
 *         description: Failed to fetch bookings
 */
router.get('/api/bookings', requireApiRole('admin'), getAllBookings);

export default router;
