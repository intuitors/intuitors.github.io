import { useState } from "react";
import { visualById } from "../catalog";
import type { DiagramEdge, DiagramNode } from "../diagram";
import { ChoiceGroup, emphasisFor, StudioCanvas, StudioFrame, UnderstandingCheck } from "../ui";
import "../studio.css";

const entry = visualById("transit-gateway");

const NODES: DiagramNode[] = [
  {
    id: "onprem",
    label: "On-premises",
    label2: "10.8.0.0/16 example",
    kind: "Network",
    tone: "network",
    x: 16,
    y: 180,
    w: 200,
    note: "Example prefix 10.8.0.0/16. It is not a required address plan. The prefix is advertised on Direct Connect and also available on a Site-to-Site VPN that you designed as the alternate.",
  },
  {
    id: "dx",
    label: "Direct Connect",
    label2: "gateway attachment",
    kind: "Network",
    tone: "network",
    x: 16,
    y: 340,
    w: 200,
    fact: "A Direct Connect gateway can attach to a transit gateway. For the same CIDR, a Direct Connect gateway-propagated route is preferred over a VPN-propagated route. You cannot equal-cost multipath across those attachment types. The full same-CIDR order also includes static routes and other attachment types. This diagram does not list that whole order.",
    note: "Direct Connect is the primary advertisement in this picture. Withdrawing that advertisement is a change you make. The transit gateway does not invent a second path.",
    exam: "One Direct Connect location is not, by itself, a redundant design. The alternate has to exist.",
  },
  {
    id: "vpn",
    label: "Site-to-Site VPN",
    label2: "designed alternate",
    kind: "Network",
    tone: "network",
    x: 16,
    y: 20,
    w: 200,
    fact: "The how-it-works page says the transit gateway shows the preferred route. A VPN backup of the same prefix is the route you see when the Direct Connect route is no longer advertised.",
    note: "While Direct Connect is advertising 10.8.0.0/16, this VPN is standby. It is not a second active equal-cost path.",
  },
  {
    id: "tgw",
    label: "Transit Gateway",
    kind: "Network",
    tone: "network",
    x: 280,
    y: 180,
    w: 200,
    fact: "A transit gateway is a Regional layer-3 hub. Attachments include VPCs, VPNs, Direct Connect gateways, Connect, peering, and network-function attachments. Each attachment associates with one route table and can propagate to one or more. This diagram shows three of those attachment types.",
    note: "Isolation is the absence of a route. Appliance mode and network-function attachments exist for stateful inspection. They are not turned on by drawing a box, and this studio does not simulate them as automatic.",
    exam: "Data processing charges are real and are skill 3.2.4. This page states no price. Verify the charge before you choose a hub on cost.",
  },
  {
    id: "rt-prod",
    label: "Prod route table",
    kind: "Boundary",
    tone: "boundary",
    x: 540,
    y: 20,
    w: 200,
    note: "Prod’s attachment associates here. The table has a route to shared services and, for the on-premises prefix, the preferred hybrid attachment. It has no route to dev.",
  },
  {
    id: "rt-dev",
    label: "Dev route table",
    kind: "Boundary",
    tone: "boundary",
    x: 540,
    y: 180,
    w: 200,
    note: "Dev associates here. The table can reach shared services. It has no route to prod, so prod is not a path from dev. A security group does not create that missing route, and it does not replace it.",
  },
  {
    id: "rt-shared",
    label: "Shared route table",
    kind: "Boundary",
    tone: "boundary",
    x: 540,
    y: 340,
    w: 200,
    note: "Shared services associate here and propagate back to prod and dev. Shared services are reachable. That does not connect prod to dev.",
  },
  {
    id: "vpc-prod",
    label: "Prod VPC",
    label2: "10.1.0.0/16 example",
    kind: "Network",
    tone: "network",
    x: 800,
    y: 20,
    w: 210,
    fact: "A VPC attachment uses elastic network interfaces in subnets you select. The subnet route table still needs a route whose target is the transit gateway.",
    note: "The transit gateway route table is not a substitute for the VPC subnet route. Without that subnet route, prod does not send traffic to the hub.",
  },
  {
    id: "vpc-dev",
    label: "Dev VPC",
    label2: "10.3.0.0/16 example",
    kind: "Network",
    tone: "network",
    x: 800,
    y: 180,
    w: 210,
    note: "Separate CIDR from prod. Overlapping VPC CIDRs are a design problem of their own. This example keeps them apart. No route from the dev table to prod is the isolation.",
  },
  {
    id: "vpc-shared",
    label: "Shared services",
    label2: "10.2.0.0/16 example",
    kind: "Network",
    tone: "network",
    x: 800,
    y: 340,
    w: 210,
    note: "Directory, endpoints, or shared inspection can live here. Both spokes can reach it. They still cannot reach each other.",
  },
];

function edges(dxUp: boolean): DiagramEdge[] {
  return [
    edge("prod-assoc", "vpc-prod", "rt-prod", "associates", "network", ["shared"]),
    edge("dev-assoc", "vpc-dev", "rt-dev", "associates", "network", ["shared", "isolated"]),
    edge("shared-assoc", "vpc-shared", "rt-shared", "associates", "network", ["shared"]),
    edge("prod-shared", "rt-prod", "vpc-shared", "to shared services", "traffic", ["shared"]),
    edge("dev-shared", "rt-dev", "vpc-shared", "to shared services", "traffic", ["shared"]),
    edge("dev-prod", "rt-dev", "vpc-prod", "No route", "policy", ["isolated"], true, true),
    edge("on-dx", "onprem", "dx", dxUp ? "advertised" : "withdrawn", "traffic", ["hybrid"], !dxUp),
    edge("dx-tgw", "dx", "tgw", "DX attachment", "network", ["hybrid"], !dxUp),
    edge("on-vpn", "onprem", "vpn", "designed alternate", "network", ["hybrid"], dxUp),
    edge("vpn-tgw", "vpn", "tgw", "VPN attachment", "network", ["hybrid"]),
    edge("hybrid-prod", "tgw", "rt-prod", dxUp ? "DX preferred" : "VPN preferred", "traffic", ["hybrid"]),
  ];
}

function edge(
  id: string,
  from: string,
  to: string,
  label: string,
  tone: DiagramEdge["tone"],
  groups: string[],
  dashed = false,
  blocked = false,
): DiagramEdge {
  return { id, from, to, label, tone, groups, dashed, blocked };
}

const LEGEND = [
  { tone: "network", letter: "N", label: "Network", meaning: "VPC, hub, Direct Connect, or VPN." },
  { tone: "boundary", letter: "B", label: "Route table", meaning: "One association per attachment. Dashed outline." },
  { tone: "traffic", letter: "T", label: "Preferred path", meaning: "The path the route table would use." },
  { tone: "policy", letter: "X", label: "No route", meaning: "A blocked label. Words say there is no path." },
];

export function TransitGatewayStudio() {
  const [token, setToken] = useState(0);
  const [selected, setSelected] = useState<string | null>("tgw");
  const [lens, setLens] = useState("all");
  const [dxUp, setDxUp] = useState(true);
  if (!entry) return null;
  const diagramEdges = edges(dxUp);
  const emphasis = emphasisFor(diagramEdges, lens, selected);

  return (
    <StudioFrame
      entry={entry}
      onReset={() => {
        setToken((value) => value + 1);
        setSelected("tgw");
        setLens("all");
        setDxUp(true);
      }}
      text={
        <>
          <p>Prod and dev each associate with their own transit gateway route table. Both can reach shared services. Dev has no route to prod, so that path does not exist. The transit gateway does not isolate attachments for you.</p>
          <p>On-premises 10.8.0.0/16 is preferred through the Direct Connect gateway attachment while that prefix is advertised. The Site-to-Site VPN is the designed alternate for the same prefix. After the Direct Connect advertisement is withdrawn, the VPN route can become the preferred route. If the VPN attachment or the advertisement does not exist, withdrawing Direct Connect black-holes the prefix. That is routing behaviour, not an automatic failover feature.</p>
          <p>Each VPC subnet route table still needs a route to the transit gateway. Equal-cost multipath does not apply across the VPN and Direct Connect attachment types. No data-processing price is stated.</p>
        </>
      }
      check={
        <UnderstandingCheck
          key={token}
          prompt="Dev and prod share one transit gateway. Dev must not reach prod. Which design matches the service?"
          correctId="tables"
          explanation="Separate route tables, with no route from dev to prod, are the isolation. The hub does not automatically isolate attachments. A security group is not a substitute for a missing route. Equal-cost multipath between Direct Connect and VPN is not supported, and it is not an isolation feature."
          options={[
            { id: "tables", label: "Associate them with different route tables and do not add a route from dev to prod." },
            { id: "auto", label: "Transit Gateway automatically isolates every attachment." },
            { id: "sg", label: "Leave the route in place. A security group replaces a missing route." },
            { id: "ecmp", label: "Enable equal-cost multipath between Direct Connect and the VPN so dev traffic avoids prod." },
          ]}
        />
      }
    >
      <ChoiceGroup
        label="Inspect a path"
        value={lens}
        onChange={setLens}
        options={[
          { id: "all", label: "All" },
          { id: "shared", label: "Spokes to shared services" },
          { id: "isolated", label: "Dev has no route to prod" },
          { id: "hybrid", label: "On-premises" },
        ]}
      />
      <div className="cluster">
        <button className="btn primary" type="button" aria-pressed={!dxUp} onClick={() => setDxUp((value) => !value)}>
          {dxUp ? "Withdraw the Direct Connect advertisement" : "Restore the Direct Connect advertisement"}
        </button>
        <span className="muted" role="status">
          {dxUp
            ? "Preferred hybrid route: Direct Connect gateway. The VPN is standby for the same prefix."
            : "Direct Connect prefix withdrawn. Preferred hybrid route: the Site-to-Site VPN, because that alternate was designed."}
        </span>
      </div>
      <StudioCanvas
        nodes={NODES}
        edges={diagramEdges}
        selected={selected}
        onSelect={setSelected}
        activeNodeIds={emphasis.nodes}
        activeEdgeIds={emphasis.edges}
        legend={LEGEND}
        width={1040}
        height={460}
        label="Illustrative transit gateway with a designed VPN alternate"
        resetToken={token}
      />
      <section className="card">
        <h2>Route inspection</h2>
        <table>
          <thead>
            <tr>
              <th>Example prefix</th>
              <th>Table</th>
              <th>Preferred attachment</th>
              <th>Why</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>10.8.0.0/16 on-premises</td>
              <td>Prod</td>
              <td>{dxUp ? "Direct Connect gateway" : "Site-to-Site VPN"}</td>
              <td>{dxUp ? "The Direct Connect gateway route is preferred over VPN for the same CIDR while it is advertised." : "The Direct Connect route is gone, so the designed VPN route is the one the table can prefer."}</td>
            </tr>
            <tr>
              <td>10.2.0.0/16 shared</td>
              <td>Prod and dev</td>
              <td>Shared services VPC</td>
              <td>Both spoke tables have a route to shared services.</td>
            </tr>
            <tr>
              <td>10.1.0.0/16 prod</td>
              <td>Dev</td>
              <td>None</td>
              <td>No route means no path. This is not an automatic firewall inside the hub.</td>
            </tr>
          </tbody>
        </table>
        <p className="muted">Within one attachment type, BGP attributes such as AS path and MED break ties. The how-it-works page also says AWS cannot guarantee order when those attributes are equal. This table does not invent a MED.</p>
      </section>
    </StudioFrame>
  );
}
