export type EmploymentModelOption = 'single' | 'multiple';
export type HcmScenarioId = 'hire' | 'change-assignment' | 'secondary-assignment';

export interface HcmAssignmentSnapshot {
  assignmentNumber: string;
  primary: boolean;
  businessUnit: string;
  department: string;
  job: string;
  position: string;
  grade: string;
  location: string;
  effectiveDate: string;
}

export interface HcmEmploymentState {
  model: EmploymentModelOption;
  scenario: HcmScenarioId;
  explode: number; // 0 to 100
}

export interface HcmEmploymentEvaluation {
  personName: string;
  personNumber: string;
  legalEmployer: string;
  workerType: string;
  workRelationshipStart: string;
  workRelationshipUnchanged: boolean;
  assignments: HcmAssignmentSnapshot[];
  actionAllowed: boolean;
  statusTone: 'ok' | 'blocked';
  headline: string;
  explanation: string;
  changedFields: string[];
}

export const DEFAULT_HCM_STATE: HcmEmploymentState = {
  model: 'multiple',
  scenario: 'hire',
  explode: 55
};

const HIRE_ASSIGNMENT: HcmAssignmentSnapshot = {
  assignmentNumber: 'E1042-1',
  primary: true,
  businessUnit: 'Operations BU',
  department: 'Procurement',
  job: 'Buyer',
  position: 'BUY-01',
  grade: 'G5',
  location: 'Bengaluru Plant',
  effectiveDate: '01 Apr 2024'
};

const PROMOTED_ASSIGNMENT: HcmAssignmentSnapshot = {
  assignmentNumber: 'E1042-1',
  primary: true,
  businessUnit: 'Corporate BU',
  department: 'Strategic Sourcing',
  job: 'Senior Buyer',
  position: 'SBUY-04',
  grade: 'G6',
  location: 'Bengaluru HQ',
  effectiveDate: '01 Oct 2025'
};

const SECONDARY_ASSIGNMENT: HcmAssignmentSnapshot = {
  assignmentNumber: 'E1042-2',
  primary: false,
  businessUnit: 'Operations BU',
  department: 'Plant Safety',
  job: 'Safety Coordinator',
  position: 'SAFE-02',
  grade: 'G5',
  location: 'Bengaluru Plant',
  effectiveDate: '15 Jan 2026'
};

export function evaluateHcmEmployment(state: HcmEmploymentState): HcmEmploymentEvaluation {
  const base = {
    personName: 'Anika Sharma',
    personNumber: '1042',
    legalEmployer: 'Cedar Manufacturing Ltd',
    workerType: 'Employee',
    workRelationshipStart: '01 Apr 2024',
    workRelationshipUnchanged: true
  };

  if (state.scenario === 'hire') {
    return {
      ...base,
      assignments: [HIRE_ASSIGNMENT],
      actionAllowed: true,
      statusTone: 'ok',
      headline: 'Initial hire: one Work Relationship and one Primary Assignment.',
      explanation:
        'Hiring Anika into Cedar Manufacturing Ltd creates a Tier 1 Employee Work Relationship and automatically creates her Tier 2 Primary Assignment (E1042-1) linked to Operations BU, Procurement, and Buyer.',
      changedFields: []
    };
  }

  if (state.scenario === 'change-assignment') {
    return {
      ...base,
      assignments: [PROMOTED_ASSIGNMENT],
      actionAllowed: true,
      statusTone: 'ok',
      headline: 'Change Assignment applied: role updated within the same Work Relationship.',
      explanation:
        'Using the Change Assignment action updates Anika from Buyer to Senior Buyer in Strategic Sourcing (Corporate BU, Bengaluru HQ) with a new effective date. Her Person record, Legal Employer, and Work Relationship remain unchanged.',
      changedFields: ['Business Unit', 'Department', 'Job', 'Position', 'Grade', 'Location']
    };
  }

  // scenario === 'secondary-assignment'
  if (state.model === 'single') {
    return {
      ...base,
      assignments: [PROMOTED_ASSIGNMENT],
      actionAllowed: false,
      statusTone: 'blocked',
      headline: 'Secondary assignment blocked under the Single Assignment model.',
      explanation:
        'Because the enterprise or legal employer is configured for Two-Tier Single Assignment, each work relationship supports only one assignment. Switch the model to Multiple Assignments to allow a concurrent secondary assignment.',
      changedFields: []
    };
  }

  return {
    ...base,
    assignments: [PROMOTED_ASSIGNMENT, SECONDARY_ASSIGNMENT],
    actionAllowed: true,
    statusTone: 'ok',
    headline: 'Secondary assignment added under the Multiple Assignments model.',
    explanation:
      'Under Two-Tier Multiple Assignments, Anika retains her Primary Assignment (E1042-1, Senior Buyer) while taking on a Secondary Assignment (E1042-2, Safety Coordinator) under the same Legal Employer and Work Relationship.',
    changedFields: ['Added Assignment E1042-2']
  };
}
