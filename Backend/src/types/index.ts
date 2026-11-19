export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export {};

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
