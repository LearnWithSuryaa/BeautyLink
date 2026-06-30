import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { SellerVerifikasiPage } from "../features/seller/pages/SellerVerifikasiPage";
import * as AuthContext from "../contexts/AuthContext";

// Mock the Auth Context
vi.mock("../contexts/AuthContext", () => ({
  useAuth: vi.fn(),
}));

// Hoist the mock function so it can be used inside vi.mock and tests
const { singleMock } = vi.hoisted(() => ({
  singleMock: vi.fn(),
}));

// Mock Supabase
vi.mock("../lib/supabase", () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          single: singleMock,
        })),
      })),
    })),
  },
}));

describe("SellerVerifikasiPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the unverified state correctly", async () => {
    // Mock user as unverified
    vi.spyOn(AuthContext, "useAuth").mockReturnValue({
      user: { id: "test-user-id" } as any,
      profile: {
        verification_status: "unverified",
        verification_notes: "",
      } as any,
      session: null,
      loading: false,
      onlineUsers: [],
      signOut: vi.fn(),
    });

    singleMock.mockResolvedValue({
      data: {
        verification_status: "unverified",
        verification_notes: "",
      },
    });

    render(<SellerVerifikasiPage />);

    // Wait for the component to render and find the submit button
    const submitBtn = await screen.findByText("Kirim Pengajuan Verifikasi");
    expect(submitBtn).toBeInTheDocument();

    // Form fields should be visible (using getByText for labels since inputs don't have IDs)
    expect(screen.getByText(/Kartu Tanda Penduduk/i)).toBeInTheDocument();
    expect(screen.getByText(/Foto Selfie/i)).toBeInTheDocument();
  });

  it("renders the rejected state correctly and displays rejection notes", async () => {
    // Mock user as rejected
    vi.spyOn(AuthContext, "useAuth").mockReturnValue({
      user: { id: "test-user-id" } as any,
      profile: {
        verification_status: "rejected",
        verification_notes: "KTP Buram, harap unggah ulang",
      } as any,
      session: null,
      loading: false,
      onlineUsers: [],
      signOut: vi.fn(),
    });

    singleMock.mockResolvedValue({
      data: {
        verification_status: "rejected",
        verification_notes: "KTP Buram, harap unggah ulang",
      },
    });

    render(<SellerVerifikasiPage />);

    // Should display the rejection alert
    const rejectionTitle = await screen.findByText(
      "Pengajuan Verifikasi Ditolak",
    );
    expect(rejectionTitle).toBeInTheDocument();

    const rejectionNotes = await screen.findByText(
      "KTP Buram, harap unggah ulang",
    );
    expect(rejectionNotes).toBeInTheDocument();
  });
});
