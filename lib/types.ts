export type Status =
  | "waiting" | "called" | "in_consultation"
  | "completed" | "no_show" | "cancelled";

export type Dept = { id: string; name: string; prefix: string; counter: string };
export type PublicDept = { id: string; name: string; counter: string };

export type Token = {
  id: string;
  label: string;
  number: number;
  patient_name: string;
  age: number | null;
  status: Status;
  priority: boolean;
  priority_reason: string | null;
  department_id: string;
};

export type DisplayRow = {
  id: string;
  department: string;
  counter: string;
  label: string;
  status: Status;
  priority: boolean;
  created_at: string;
};

export type Tracked = {
  label: string;
  department: string;
  counter: string;
  status: Status;
  ahead: number;
};

export type AdminStats = {
  issued: number;
  waiting: number;
  active: number;
  completed: number;
  no_show: number;
  cancelled: number;
  priority_served: number;
  avg_wait_min: number | null;
  departments: { name: string; counter: string; total: number; waiting: number }[];
};

// An assumption, not a measurement. Always shown as "approx."
export const AVG_CONSULT_MINUTES = 6;
export const PRIORITY_REASONS = ["Pregnant woman", "Differently-abled", "Emergency / critical"] as const;