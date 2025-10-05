

export interface Permissions {
  [key: string]: boolean;
}

export interface CustomRole {
  id: string;
  name: string;
  permissions: Permissions;
}

export enum DealStage {
  PROSPECTING = 'Prospecting',
  QUALIFICATION = 'Qualification',
  PROPOSAL = 'Proposal',
  NEGOTIATION = 'Negotiation',
  CLOSED_WON = 'Closed Won',
  CLOSED_LOST = 'Closed Lost',
}

export enum TaskStatus {
  TODO = 'To Do',
  IN_PROGRESS = 'In Progress',
  DONE = 'Done',
}

export enum TaskPriority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  role: CustomRole;
  team: string;
  quota?: number;
  notification_preferences?: {
    email: boolean;
    desktop: boolean;
  };
}

export interface Contact {
    id: string;
    name: string;
    email: string;
    phone: string;
    companyName: string;
    dealIds: string[];
    ownerId: string;
    accountSummary?: string;
}

export interface Deal {
  id: string;
  title: string;
  companyName: string;
  value: number;
  stage: DealStage;
  closeDate: string;
  ownerId: string;
  probability: number;
  lastContact: string;
  notes: string;
  created_at: string;
  reason?: string;
  healthScore?: { score: number; details: string };
  nextBestAction?: { action: string; justification: string; };
  competitors?: string[];
  leadScore?: { score: number; justification: string };
  stage_last_updated?: string;
  latitude?: number;
  longitude?: number;
}

export interface Task {
  id: string;
  title: string;
  dueDate: string;
  status: TaskStatus;
  priority: TaskPriority;
  dealId?: string;
  assignedToId: string;
}

export interface PerformanceData {
  month: string;
  revenue: number;
  dealsWon: number;
}

export enum ActivityType {
    DEAL_UPDATE = 'DEAL_UPDATE',
    TASK_COMPLETED = 'TASK_COMPLETED',
    NOTE_ADDED = 'NOTE_ADDED',
    MEETING = 'MEETING',
    CALL = 'CALL',
    EMAIL = 'EMAIL',
    USER_CHANGE = 'USER_CHANGE',
}


export interface Activity {
  id: string;
  type: ActivityType;
  text: string;
  notes?: string;
  timestamp: string;
  userId: string;
  dealId?: string;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  category: string;
  content: string;
  tags: string[];
}

export interface CommissionRule {
    id: string;
    threshold: number;
    rate: number; // as a percentage, e.g., 5 for 5%
}

export interface AuditLog {
    id: string;
    userId: string;
    action: string;
    timestamp: string;
    details: string;
}

export interface SalesPlaybook {
    id: string;
    title: string;
    description: string;
    stages: { name: string; steps: string[] }[];
}

export interface Territory {
    id: string;
    name: string;
    assignedUserIds: string[];
}

export interface DealAssignmentRule {
    id: string;
    name: string;
    criteria: string;
    assignTo: string;
}

export interface Meeting {
    id: string;
    title: string;
    participants: string[];
    startTime: string;
    endTime: string;
    relatedDealId?: string;
    ownerId: string;
}

export enum CadenceStepType {
    EMAIL = 'Email',
    CALL = 'Call',
    LINKEDIN = 'LinkedIn Message',
    TASK = 'Task',
}

export interface CadenceStep {
    day: number;
    type: CadenceStepType;
    instructions: string;
}

export interface Cadence {
    id: string;
    name: string;
    description: string;
    steps: CadenceStep[];
    ownerId: string;
}

export interface Goal {
    id: string;
    userId: string;
    metric: 'Calls' | 'Meetings' | 'Proposals Sent' | 'Revenue';
    target: number;
    current: number;
    period: 'Weekly' | 'Monthly' | 'Quarterly' | 'Yearly';
}


export enum View {
  // Sales
  SALES_DASHBOARD = 'sales_dashboard',
  MY_DEALS = 'my_deals',
  TASKS = 'tasks',
  CONTACTS = 'contacts',
  MEETINGS = 'meetings',
  CADENCES = 'cadences',
  MY_TERRITORY = 'my_territory',
  SALES_ANALYTICS = 'sales_analytics',
  KNOWLEDGE_BASE = 'knowledge_base',
  LIVE_CALL_COACH = 'live_call_coach',
  
  // Admin
  ADMIN_DASHBOARD = 'admin_dashboard',
  TEAM_MANAGEMENT = 'team_management',
  COMMISSIONS = 'commissions',
  REPORTING = 'reporting',
  TEAM_COMPARISON = 'team_comparison',
  SALES_PLAYBOOKS = 'sales_playbooks',
  TERRITORIES = 'territories',
  DEAL_ASSIGNMENT = 'deal_assignment',
  AUDIT_LOG = 'audit_log',
  INTEGRATIONS = 'integrations',
  ROLE_MANAGEMENT = 'role_management',
  SYSTEM_CONFIG = 'system_config',
}
