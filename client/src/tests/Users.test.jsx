
/* @vitest-environment jsdom */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import Users from "../pages/Users";
import API from "../services/api";

// Mock the API to prevent real server and database requests.
vi.mock("../services/api", () => ({
  default: {
    get: vi.fn(),
  },
}));

// Sample player records.
const mockPlayers = [
  {
    id: "u1",
    username: "Alice",
    challengesPlayed: 3,
    firstPlaceFinishes: 2,
    bestRank: 1,
  },
  {
    id: "u2",
    username: "Bob",
    challengesPlayed: 1,
    firstPlaceFinishes: 0,
    bestRank: 2,
  },
];

describe("GameZone Players Page", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    API.get.mockResolvedValue({
      data: { players: mockPlayers },
    });
  });

  afterEach(() => {
    cleanup();
  });

  it("displays a loading message while retrieving players", () => {
    API.get.mockImplementation(() => new Promise(() => {}));

    render(<Users />);

    expect(screen.getByText("Loading players..."))
      .toBeInTheDocument();
  });

  it("displays registered players and their achievements", async () => {
    render(<Users />);

    expect(await screen.findByText("Alice"))
      .toBeInTheDocument();

    expect(screen.getByText("Bob"))
      .toBeInTheDocument();

    expect(screen.getByText("3 challenges played"))
      .toBeInTheDocument();

    expect(screen.getByText("1 challenge played"))
      .toBeInTheDocument();

    expect(screen.getByText("#1"))
      .toBeInTheDocument();

    expect(screen.getByText("#2"))
      .toBeInTheDocument();
  });

  it("filters players by username regardless of capitalization", async () => {
    render(<Users />);

    await screen.findByText("Alice");

    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "ALICE" },
    });

    expect(screen.getByText("Alice"))
      .toBeInTheDocument();

    expect(screen.queryByText("Bob"))
      .not.toBeInTheDocument();
  });

  it("displays a message when no players match the search", async () => {
    render(<Users />);

    await screen.findByText("Alice");

    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "UnknownPlayer" },
    });

    expect(screen.getByText("No matching players."))
      .toBeInTheDocument();
  });

  it("handles an empty player directory", async () => {
    API.get.mockResolvedValue({
      data: { players: [] },
    });

    render(<Users />);

    expect(
      await screen.findByText("No players have registered yet.")
    ).toBeInTheDocument();
  });

  it("displays an error message when the API request fails", async () => {
    API.get.mockRejectedValue(
      new Error("Unable to load players.")
    );

    render(<Users />);

    expect(await screen.findByRole("alert"))
      .toHaveTextContent("Unable to load players.");
  });
});
