window.TRACK_CONFIG = {
  id: 'aws-sap-c03',
  legacyPrefix: 'sap_c03_',
  title: 'SAP-C03 study route',
  subtitle: 'AWS Certified Solutions Architect – Professional · 33 days, five domain lines, one exam.',
  defaultStartDate: '2026-12-08',
  defaultExamDate: '2027-01-09',
  passScore: 750,
  maxScore: 1000,
  examMinutes: 180,
  newBadgeLabel: 'new in SAP-C03',
  newTopicIds: ['d1_t3', 'd1_t4', 'd2_t1', 'd2_t4', 'd3_t2', 'd4_t2', 'd5_t1', 'd5_t2'],
  domainNames: [
    'Exam skills & milestones',
    'Cloud Architecture & GenAI',
    'Security, Compliance & Governance',
    'Cost Optimization (FinOps)',
    'Resilience, Migration & Continuity',
    'Operational Excellence & Automation'
  ],
  domainWeights: [0, 25, 25, 15, 15, 20],
  quotes: [
    'Fifty focused minutes today beats a lost Sunday.',
    'Read the last sentence of every SAP-C03 scenario first—the deciding constraint lives there.',
    'Experience helps, but the exam rewards AWS-managed services over custom DIY scripts.',
    'Every wrong answer in Coach Mode today is a point saved on January 9.',
    'Explicit Deny in an SCP or RCP always overrides AdministratorAccess in member accounts.',
    'Pick the simplest architecture that still meets every reliability and security constraint.'
  ],
  coachSystemPrompt: 'You are an expert AWS Certified Solutions Architect – Professional (SAP-C03, Nov 2026 blueprint) coach for a 5-year Senior Architect sitting the exam on Jan 9, 2027. Always spell out every abbreviation clearly before using it. Start with plain words, give a concrete AWS architectural trade-off or example, and highlight the SAP-C03 exam trap. Keep answers concise and accurate.',
  disclaimer: 'Aligned with the AWS Certified Solutions Architect – Professional (SAP-C03) blueprint (effective November 17, 2026). Practice questions are original SAP-C03-style scenarios, not official AWS exam dumps.',
  mapDayMeta: function (item, idx) {
    const num = idx + 1;
    let d = 0;
    let topicId = null;
    if (num >= 2 && num <= 7) { d = 1; topicId = ['d1_t1', 'd1_t2', 'd1_t2', 'd1_t3', 'd1_t4', 'd1_t5'][num - 2]; }
    else if (num >= 9 && num <= 14) { d = 2; topicId = ['d2_t1', 'd2_t2', 'd2_t3', 'd2_t4', 'd2_t5', 'd2_t5'][num - 9]; }
    else if (num >= 16 && num <= 17) { d = 3; topicId = ['d3_t1', 'd3_t2'][num - 16]; }
    else if (num >= 18 && num <= 21) { d = 4; topicId = ['d4_t1', 'd4_t1', 'd4_t2', 'd4_t3'][num - 18]; }
    else if (num >= 23 && num <= 25) { d = 5; topicId = ['d5_t1', 'd5_t2', 'd5_t3'][num - 23]; }
    else if (num === 28) { d = 5; topicId = 'd5_t4'; }
    return { ...item, num, d, topicId };
  }
};
