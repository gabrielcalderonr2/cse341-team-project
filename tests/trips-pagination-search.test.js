import { describe, expect, test } from "vitest";
import request from "supertest";
import app from "../app.js";

describe("Trips API pagination", () => {
  test("returns the requested page and pagination metadata", async () => {
    const response = await request(app).get("/api/trips?page=1&limit=2");

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(2);
    expect(response.body.pagination).toEqual({
      currentPage: 1,
      pageSize: 2,
      totalItems: 6,
      totalPages: 3,
      hasNextPage: true,
      hasPreviousPage: false,
    });
  });

  test("returns the second page and updates pagination metadata", async () => {
    const response = await request(app).get("/api/trips?page=2&limit=2");

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(2);
    expect(response.body.pagination).toEqual({
      currentPage: 2,
      pageSize: 2,
      totalItems: 6,
      totalPages: 3,
      hasNextPage: true,
      hasPreviousPage: true,
    });
  });


  test("returns a page with fewer results than the requested limit", async () => {
    const response = await request(app).get("/api/trips?page=1&limit=10");

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(6);
    expect(response.body.pagination.totalItems).toBe(6);
    expect(response.body.pagination.totalPages).toBe(1);
    expect(response.body.pagination.hasNextPage).toBe(false);
  });

  test("returns an empty page when no trips match the search", async () => {
    const response = await request(app).get(
      "/api/trips?page=1&limit=2&search=nonexistent"
    );

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual([]);
    expect(response.body.pagination.totalItems).toBe(0);
    expect(response.body.pagination.totalPages).toBe(0);
    expect(response.body.pagination.hasNextPage).toBe(false);
  });
});

describe("Trips API filters", () => {
  test("filters trips by region", async () => {
    const response = await request(app).get(
      "/api/trips?page=1&limit=10&region=central"
    );

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(2);
    expect(
      response.body.data.every((trip) => trip.region === "central")
    ).toBe(true);
    expect(response.body.pagination.totalItems).toBe(2);
  });

  test("filters trips by season", async () => {
    const response = await request(app).get(
      "/api/trips?page=1&limit=10&season=autumn"
    );

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(3);
    expect(
      response.body.data.every((trip) => trip.bestSeason === "autumn")
    ).toBe(true);
    expect(response.body.pagination.totalItems).toBe(3);
  });

  test("searches trips by keyword", async () => {
    const response = await request(app).get(
      "/api/trips?page=1&limit=10&search=cherry"
    );

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0].id).toBe("sakura-valley");
  });

  test("combines region and season filters", async () => {
    const response = await request(app).get(
      "/api/trips?page=1&limit=10&region=central&season=autumn"
    );

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(2);
    expect(
      response.body.data.every(
        (trip) => trip.region === "central" && trip.bestSeason === "autumn"
      )
    ).toBe(true);
  });
});

describe("Trips API query validation", () => {
  test("rejects an invalid page number", async () => {
    const response = await request(app).get("/api/trips?page=0&limit=2");

    expect(response.status).toBe(400);
  });

  test("rejects a limit greater than 100", async () => {
    const response = await request(app).get("/api/trips?page=1&limit=101");

    expect(response.status).toBe(400);
  });

  test("rejects unsupported query parameters", async () => {
    const response = await request(app).get("/api/trips?unknown=value");

    expect(response.status).toBe(400);
  });
});
