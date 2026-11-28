export type RecoveryTime = "hours" | "minutes" | "seconds";
export type RecoveryPoint = "interval" | "minutes" | "near-zero";
export type CostSensitivity = "minimize" | "balanced" | "resilience";
export type ComplexityTolerance = "low" | "accepted";
export type DrStrategy = "backup" | "pilot" | "warm" | "multi";
export type DrPhase = "steady" | "detect" | "data" | "redirect" | "validate";

export interface DrInput {
  rto: RecoveryTime;
  rpo: RecoveryPoint;
  cost: CostSensitivity;
  complexity: ComplexityTolerance;
}

export interface DrAdvice {
  strategyId: DrStrategy | "conflict";
  title: string;
  reason: string;
  caution?: string;
  conflict: boolean;
}

export interface DrPicture {
  primaryCompute: string;
  primaryData: string;
  secondaryCompute: string;
  secondaryData: string;
  traffic: string;
  dataFlow: string;
  teaching: string;
}

export const DR_DEFAULTS: DrInput = {
  rto: "hours",
  rpo: "interval",
  cost: "minimize",
  complexity: "low",
};

export function adviseRecovery(input: DrInput): DrAdvice {
  const { rto, rpo, cost, complexity } = input;

  if (rto === "seconds" && cost === "minimize") {
    return {
      strategyId: "conflict",
      title: "These requirements conflict",
      conflict: true,
      reason:
        "A seconds-level return and a minimum-cost footprint are not the same pattern. Multi-site active/active is what people use when more than one Region must keep serving. Backup and restore is what people use when a longer recovery is acceptable and the footprint stays small. This studio will not pretend one pattern satisfies both.",
    };
  }

  if (rpo === "near-zero" && cost === "minimize") {
    return {
      strategyId: "conflict",
      title: "These requirements conflict",
      conflict: true,
      reason:
        "A near-zero recovery point needs continuous replication you have measured. Minimizing cost points at periodic backups, and a backup interval is not a near-zero recovery point. Relax one of those requirements before you pick a pattern.",
    };
  }

  if (rto === "seconds" && rpo === "interval") {
    return {
      strategyId: "conflict",
      title: "These requirements conflict",
      conflict: true,
      reason:
        "A seconds-level return cannot be assumed from a periodic backup. The recovery point would still be the last restorable backup, and the recovery time includes rebuild, restore, and cutover.",
    };
  }

  if (rto === "seconds" && complexity === "low") {
    return {
      strategyId: "conflict",
      title: "These requirements conflict",
      conflict: true,
      reason:
        "Serving from more than one Region, or keeping a full standby, adds replication, health checks, failover, and regular tests. A low-complexity constraint fights a seconds-level recovery time.",
    };
  }

  if (rto === "seconds") {
    return {
      strategyId: "multi",
      title: "Multi-site active/active",
      conflict: false,
      reason:
        "Both Regions serve traffic, so a single compute failover is not the design. The recovery point is still the replication lag you measured, not a slogan of zero. A corrupted write can replicate. Backups remain part of the design for that case.",
      caution: "Cost and operational surface go up. Hot standby is the related active/passive shape: full capacity, but the second Region does not serve until failover.",
    };
  }

  if (rto === "hours" && rpo === "interval") {
    return {
      strategyId: "backup",
      title: "Backup and restore",
      conflict: false,
      reason:
        cost === "resilience"
          ? "The recovery time and recovery point you set still fit backup and restore. Asking for resilience first does not by itself require an active second Region. Infrastructure, configuration, and code still have to be redeployed, and the recovery point is the backup interval."
          : "Backup and restore fits a recovery that can take hours and a recovery point bounded by the backup interval. You still redeploy infrastructure, configuration, and code. The pattern name is not a minute-scale promise.",
    };
  }

  if (rto === "hours") {
    return {
      strategyId: "pilot",
      title: "Pilot light",
      conflict: false,
      reason:
        "Hours of recovery time mean the application servers need not be running in the second Region. A recovery point tighter than a backup interval is what moves you off periodic backups: keep the core data current. Pilot light does that. The name does not mean the recovery finishes in minutes.",
    };
  }

  if (cost === "minimize" || rpo === "interval") {
    return {
      strategyId: "pilot",
      title: "Pilot light",
      conflict: false,
      reason:
        "Pilot light is the cautious shortlist when cost should stay down, or when the recovery point is still a backup interval. Servers stay off until you start them. A minutes-level recovery time is a property of a tested runbook, not of the pattern name.",
      caution:
        rpo === "interval"
          ? "If the only copy is a periodic backup, the recovery point is that interval. Do not describe it as pilot light unless the data is already replicating."
          : "A minimum-cost constraint fights a warm or active second Region. Prove the start-up time before you promise minutes.",
    };
  }

  return {
    strategyId: "warm",
    title: "Warm standby",
    conflict: false,
    reason:
      "Warm standby matches a minutes-level recovery time and a recovery point tighter than a backup interval, without both Regions serving full traffic. The second Region can take traffic at reduced capacity and then scale. Scaling uses control-plane operations such as Auto Scaling. Actual times depend on the workload, the replication lag, and a test.",
    caution:
      complexity === "low"
        ? "You also asked to keep complexity low. Warm standby is more to operate than backup and restore. If that constraint is strict, the recovery time is the requirement to relax."
        : undefined,
  };
}

export function drPicture(strategy: DrStrategy, phase: DrPhase): DrPicture {
  const pictures: Record<DrStrategy, Record<DrPhase, DrPicture>> = {
    backup: {
      steady: picture(
        "Serving in the primary Region",
        "System of record",
        "Not deployed",
        "Backup copies only if you have replicated them",
        "Users reach the primary Region",
        "Periodic or continuous backups. The interval bounds the recovery point.",
        "From the disaster-recovery whitepaper: restoring is a separate action. AWS Backup can copy supported backups across Regions and accounts, and the paper says it does not currently schedule or automatically restore.",
      ),
      detect: picture(
        "Still serving",
        "System of record",
        "Not deployed",
        "Last backup you can name",
        "Still the primary Region",
        "No new data movement is implied by the alarm itself.",
        "Detection is a health check, an alarm, or a person. It is not instant by magic, and this studio states no detection time.",
      ),
      data: picture(
        "Still the system people are leaving",
        "May be unavailable",
        "Not deployed yet",
        "Last restorable backup",
        "Not cut over",
        "The recovery point is that backup unless a continuous mechanism was already running and tested.",
        "Teaching note: a backup interval is the recovery point you accepted. Do not replace it with a number this page does not have.",
      ),
      redirect: picture(
        "Primary is the failed site",
        "Unreliable until you declare it",
        "Redeploy from infrastructure as code, images, and the pipeline",
        "Restore the backup into the new stack",
        "Cut over only after the new stack can serve",
        "Restore, then change traffic. The whitepaper treats restore as a control-plane action.",
        "Route 53 health checks are a data-plane DNS option. Weighted DNS changes are control-plane operations. Application Recovery Controller routing control is a manual data-plane switch. Global Accelerator has its own health checks, and its traffic dials are control-plane changes. This studio does not pick one front door for every design.",
      ),
      validate: picture(
        "Failed or standing by",
        "Do not assume it is current",
        "Serving only if the test says so",
        "Restored copy",
        "Whichever Region passed the test",
        "Compare the recovered point with the backup you restored.",
        "Validation is part of the design. Resilience Hub can assess a target and suggest tests. It does not move the traffic.",
      ),
    },
    pilot: {
      steady: picture(
        "Serving",
        "System of record",
        "Off. The whitepaper’s best practice is that application servers are not deployed until you need them.",
        "Core data infrastructure on and replicating",
        "Primary Region only. The second Region is not serving.",
        "Data replication, not a full second application stack.",
        "Elastic Disaster Recovery is the whitepaper’s pilot-light style of block replication for server-hosted applications. It is not a synonym for AWS Backup, and it is not the native replica for every managed database.",
      ),
      detect: picture(
        "Failure is declared or still being confirmed",
        "Replication may still be catching up",
        "Still off",
        "Replicated data, lagging by whatever you have measured",
        "Primary, until you decide otherwise",
        "The alarm does not start the servers.",
        "Teaching note: detection and the decision to fail over are separate from replication.",
      ),
      data: picture(
        "Primary data may stop",
        "Last good primary write may already be in flight",
        "Still off",
        "The recovery point is the replication lag, not the pattern name",
        "Not cut over yet",
        "Confirm the data copy before you build servers on it.",
        "From the whitepaper: pilot light keeps data and core data infrastructure running. It does not mean the application is already able to serve.",
      ),
      redirect: picture(
        "Not the serving site",
        "Stopped or isolated",
        "Deploy and start the application",
        "Already present",
        "Redirect after the new application passes its checks",
        "Starting compute is the long pole that warm standby avoids.",
        "A minutes-long return is possible only if that start-up is automated and has been timed. This studio does not supply the timing.",
      ),
      validate: picture(
        "Out of service",
        "Do not write to both by accident",
        "Serving if the checks passed",
        "Promoted or attached to the new application",
        "Second Region",
        "Run the recovery test you scheduled, not a screenshot of this diagram.",
        "Skill 4.2.5 is the testing skill. A diagram is not a game day.",
      ),
    },
    warm: {
      steady: picture(
        "Serving full traffic",
        "System of record",
        "Scaled down, but able to serve",
        "Replicated and open",
        "Primary Region. The second Region is not taking the full load.",
        "Continuous or near-continuous replication. The lag is the recovery point you must measure.",
        "From the whitepaper: warm standby can take traffic without first turning servers on. That is the difference from pilot light. Capacity is reduced until you scale.",
      ),
      detect: picture(
        "Health check failing or still in alarm delay",
        "Still the writer you are leaving",
        "Already running, small",
        "Replication lag still applies",
        "Primary, until the check flips",
        "Do not drop the lag on the floor when you write the incident note.",
        "Teaching note: a health check that is too aggressive can fail over a healthy Region. Too slow, and it spends the recovery time you promised.",
      ),
      data: picture(
        "Stop writes when you are ready to cut",
        "Last acknowledged write",
        "Ready to accept the promoted data",
        "Recovery point is the lag, including any replica you have not promoted",
        "Not shifted yet",
        "Promote or attach the data store your design actually uses.",
        "Aurora Global Database is one relational option the handbook discusses. This studio does not copy a promotion time. Treat any product number as something to verify, not as the strategy’s RTO.",
      ),
      redirect: picture(
        "Drained or failed",
        "Writes stopped",
        "Takes traffic at reduced capacity",
        "Serving the recovered data",
        "Shifted to the second Region",
        "Users arrive before scale-up has finished.",
        "Auto Scaling at failover is a control-plane dependency in the whitepaper. Reaching full capacity is a later step, not the instant of the DNS change.",
      ),
      validate: picture(
        "Idle or failed",
        "Keep it from taking writes",
        "Scaled only as far as the test shows",
        "Current for the recovered point",
        "Second Region, at the capacity you measured",
        "Record the capacity you actually had, not the capacity you hope Auto Scaling will reach.",
        "Teaching note: warm standby that has never taken production traffic is a hypothesis.",
      ),
    },
    multi: {
      steady: picture(
        "Serving a share of traffic",
        "Writes for its partition, or replicated with the conflict rule you designed",
        "Serving the other share",
        "The other writer or replica",
        "Both Regions",
        "Replication or partitioning. This diagram does not invent a conflict-free schema.",
        "From the whitepaper: active/active has no single compute failover. Hot standby is different: full capacity, but passive until failover. Data corruption still needs backups.",
      ),
      detect: picture(
        "One Region looks unhealthy",
        "May still be accepting writes",
        "Still serving",
        "Still serving",
        "Shift new traffic toward the healthy Region only if the health check is one you trust",
        "The healthy Region does not learn about the failure by itself.",
        "Teaching note: multi-site removes the cold start. It does not remove detection, or the chance that both Regions stored a bad write.",
      ),
      data: picture(
        "May be the source of a bad write",
        "Corruption may already have replicated",
        "May have the same bad write",
        "Same risk if replication is bidirectional",
        "Serving the healthy compute does not undo corruption",
        "Stop replication of the bad change, then restore from a backup that predates it.",
        "The whitepaper’s point: active/active still has a non-zero recovery point for data corruption. The recovery point is the backup you can restore, not zero.",
      ),
      redirect: picture(
        "Removed from the front door if it is the failed site",
        "Isolated if it is corrupt",
        "Continues serving",
        "Continues, unless you are restoring over it",
        "The surviving Region, or a restored copy",
        "Compute failover and data restore are different events.",
        "Prefer a data-plane health check you have already configured. A weighted-record edit during the incident is a control-plane change.",
      ),
      validate: picture(
        "Returned only after it is clean",
        "Restored or quarantined",
        "Carried the load you measured",
        "Checked for the bad write",
        "The Region that passed",
        "Test both a Region loss and a corrupted write.",
        "Teaching note: passing a Region-loss test does not prove you can unwind a replicated bad write.",
      ),
    },
  };
  return pictures[strategy][phase];
}

function picture(
  primaryCompute: string,
  primaryData: string,
  secondaryCompute: string,
  secondaryData: string,
  traffic: string,
  dataFlow: string,
  teaching: string,
): DrPicture {
  return { primaryCompute, primaryData, secondaryCompute, secondaryData, traffic, dataFlow, teaching };
}
