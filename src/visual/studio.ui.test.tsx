/** @vitest-environment happy-dom */
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { DatabaseTreeStudio } from "./prototypes/DatabaseTree";
import { DisasterRecoveryStudio } from "./prototypes/DisasterRecovery";
import { EventPatternsStudio } from "./prototypes/EventPatterns";
import { LandingZoneStudio } from "./prototypes/LandingZone";
import { TransitGatewayStudio } from "./prototypes/TransitGateway";

beforeEach(() => {
  localStorage.clear();
  document.documentElement.dataset.motion = "full";
  window.history.pushState({}, "", "/");
});

afterEach(() => {
  cleanup();
});

describe("visual prototypes", () => {
  it("changes the landing-zone explanation and restores it on reset", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <LandingZoneStudio />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { name: "Multi-account landing zone" })).toBeTruthy();
    expect(screen.getByText(/orchestrates AWS Organizations/)).toBeTruthy();
    const logAccount = screen.getByRole("button", { name: "Account. Log account example" });
    logAccount.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByText(/not a Control Tower requirement/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Reset this prototype" }));
    expect(screen.getByText(/orchestrates AWS Organizations/)).toBeTruthy();
    await user.click(screen.getByRole("radio", { name: "The SCP is only a maximum. It does not grant access, replace Identity Center, or store the logs." }));
    expect(screen.getByText(/Matches this studio’s explanation/)).toBeTruthy();
  });

  it("withdraws Direct Connect and shows the designed VPN route", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <TransitGatewayStudio />
      </MemoryRouter>,
    );
    expect(screen.getByText(/Preferred hybrid route: Direct Connect gateway/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Withdraw the Direct Connect advertisement" }));
    expect(screen.getByText(/Preferred hybrid route: the Site-to-Site VPN/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Reset this prototype" }));
    expect(screen.getByText(/Preferred hybrid route: Direct Connect gateway/)).toBeTruthy();
  });

  it("changes the disaster-recovery recommendation when the requirements conflict", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <DisasterRecoveryStudio />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { name: "Recommendation: Backup and restore" })).toBeTruthy();
    await user.click(screen.getByRole("radio", { name: "Seconds" }));
    await user.click(screen.getByRole("radio", { name: "Minimize the footprint" }));
    expect(screen.getByRole("heading", { name: "No single pattern fits" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Step the failure" }));
    expect(screen.getByRole("button", { name: "2. Detection" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("steps a queue flow and keeps play off when motion is reduced", async () => {
    document.documentElement.dataset.motion = "reduce";
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <EventPatternsStudio />
      </MemoryRouter>,
    );
    expect(await screen.findByText(/Reduced motion is on/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Play" }).hasAttribute("disabled")).toBe(true);
    await user.click(screen.getByRole("radio", { name: "Queue decoupling" }));
    await user.click(screen.getByRole("button", { name: "Step" }));
    expect(screen.getByText(/SQS stores it/)).toBeTruthy();
  });

  it("walks the database tree backward and restarts", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <DatabaseTreeStudio />
      </MemoryRouter>,
    );
    await user.click(screen.getByRole("button", { name: "Operational reads and writes for the application" }));
    expect(screen.getByText(/How does the application find the data/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByText(/What is the primary job/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "A cache in front of some other system of record" }));
    expect(screen.getByRole("heading", { name: /Amazon ElastiCache/ })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Restart" }));
    expect(screen.getByText(/Question 1/)).toBeTruthy();
  });
});

