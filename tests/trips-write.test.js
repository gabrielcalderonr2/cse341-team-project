import { beforeEach, describe, expect, test } from "vitest";
import request from "supertest";
import bcrypt from "bcrypt";
import app from "../app.js";
import { getRoleByName } from "../src/models/roles.js";
import { createUser } from "../src/models/users.js";
import { getTripById } from "../src/models/trips.js";

const tripPayload = {
  id: "test-mountain-route",
  name: "Test Mountain Route",
  description: "A test route through the mountains.",
  region: "central",
  startStation: "nagoya",
  endStation: "toyama",
  duration: "3 hours",
  distance: 180,
  highlights: ["Mountain views", "Forest"],
  bestSeason: "autumn",
  operatingMonths: [4, 5, 10, 11],
  imageUrl: "https://example.com/test-route.jpg",
};

async function createAgentWithRole(roleName, username) {
  const role = await getRoleByName(roleName);
  const password = "TestPassword123!";
  const passwordHash = await bcrypt.hash(password, 4);

  await createUser({
    displayName: "Trips API Test User",
    username,
    email: `${username}@example.com`,
    password: passwordHash,
    role: role._id,
  });

  const agent = request.agent(app);
  const login = await agent.post("/auth/login").type("form").send({
    identifier: username,
    password,
  });

  expect(login.status).toBe(302);
  return agent;
}

describe("Trips API write operations", () => {
  let adminAgent;

  beforeEach(async () => {
    adminAgent = await createAgentWithRole("admin", "trips-admin");
  });

  test("rejects trip creation when the requester is not authenticated", async () => {
    const response = await request(app).post("/api/trips").send(tripPayload);

    expect(response.status).toBe(401);
  });

  test("rejects trip creation for a standard user", async () => {
    const userAgent = await createAgentWithRole("user", "trips-user");
    const response = await userAgent.post("/api/trips").send(tripPayload);

    expect(response.status).toBe(403);
  });

  test("allows an administrator to create a trip and persists it", async () => {
    const response = await adminAgent.post("/api/trips").send(tripPayload);

    expect(response.status).toBe(201);
    expect(response.body).toEqual(
      expect.objectContaining({
        id: tripPayload.id,
        name: tripPayload.name,
        region: tripPayload.region,
      })
    );

    const persistedTrip = await getTripById(tripPayload.id);

    expect(persistedTrip).toEqual(
      expect.objectContaining({
        id: tripPayload.id,
        name: tripPayload.name,
        region: tripPayload.region,
      })
    );
  });

  test("rejects trip updates when the requester is not authenticated", async () => {
    const response = await request(app)
      .put("/api/trips/alpine-panorama")
      .send({ name: "Unauthorized Update" });

    expect(response.status).toBe(401);
  });

  test("rejects trip updates for a standard user", async () => {
    const userAgent = await createAgentWithRole("user", "trips-user");

    const response = await userAgent
      .put("/api/trips/alpine-panorama")
      .send({ name: "Unauthorized Update" });

    expect(response.status).toBe(403);
  });

  test("allows an administrator to update a trip and persists the changes", async () => {
    const response = await adminAgent
      .put("/api/trips/alpine-panorama")
      .send({ name: "Updated Alpine Panorama", distance: 195 });

    expect(response.status).toBe(200);
    expect(response.body).toEqual(
      expect.objectContaining({
        id: "alpine-panorama",
        name: "Updated Alpine Panorama",
        distance: 195,
      })
    );

    const persistedTrip = await getTripById("alpine-panorama");

    expect(persistedTrip.name).toBe("Updated Alpine Panorama");
    expect(persistedTrip.distance).toBe(195);
  });

  test("returns 404 when an administrator updates a trip that does not exist", async () => {
    const response = await adminAgent
      .put("/api/trips/missing-trip")
      .send({ name: "Missing" });

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "Trip not found" });
  });

  test("rejects trip deletion when the requester is not authenticated", async () => {
    const response = await request(app).delete(
      "/api/trips/alpine-panorama"
    );

    expect(response.status).toBe(401);
  });

  test("rejects trip deletion for a standard user", async () => {
    const userAgent = await createAgentWithRole("user", "trips-user");

    const response = await userAgent.delete(
      "/api/trips/alpine-panorama"
    );

    expect(response.status).toBe(403);
  });

  test("allows an administrator to delete a trip and verifies it is removed", async () => {
    const response = await adminAgent.delete(
      "/api/trips/alpine-panorama"
    );

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Trip deleted successfully");

    const deletedTrip = await getTripById("alpine-panorama");

    expect(deletedTrip).toBeNull();
  });
});
