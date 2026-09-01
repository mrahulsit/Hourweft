export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export {};

export const CATEGORIES = [
  'Development',
  'UI/UX',
  'Webflow',
  'Design',
  'Documentation',
  'Meeting',
  'Research',
  'Testing',
  'Other',
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface CreateWorkEntryInput {
  workDate: string;
  project: string;
  category: string;
  description: string;
  hours: number;
  startTime?: string | null;
  endTime?: string | null;
  remarks?: string | null;
}

export interface UpdateWorkEntryInput extends Partial<CreateWorkEntryInput> {}

export interface DashboardStats {
  month: string;
  totalHours: number;
  daysLogged: number;
  entryCount: number;
  missingWeekdays: string[];
}

export interface UserSettingsInput {
  employeeName?: string;
  defaultProject?: string;
  timezone?: string;
  standardHours?: number;
}
