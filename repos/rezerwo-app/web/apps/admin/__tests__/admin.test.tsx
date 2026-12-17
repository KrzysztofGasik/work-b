import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AdminPage from "../components/AdminPage";

describe("admin page", () => {
  it("shows the two manager screens", () => {
    render(<AdminPage />);
    expect(screen.getByRole("heading", { name: "Sale biura" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Rezerwacje biura" })).toBeInTheDocument();
  });

  it("test_AdminPage_header_showsOfficeOverviewHeading", () => {
    render(<AdminPage />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Przegląd biura" })).toBeInTheDocument();
    expect(screen.queryByText("Panel administracyjny")).toBeNull();
    expect(screen.getByText("Panel office managera")).toBeInTheDocument();
    expect(screen.getByText("Sale i rezerwacje biura w Warszawie.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Lizbona" }));
    expect(screen.getByText("Sale i rezerwacje biura w Lizbonie.")).toBeInTheDocument();
  });
});
