export interface User {
  _id?: string;
  username?: string;
  uniqueId?: string;
  email?: string;
  publicProfile?: boolean;
}

export interface Protocol {
  name: string;
  frequency?: string;
  duration?: number;
}

export interface Group {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  members: any;
  _id?: string;
  name?: string;
  description?: string;
}

export interface Habit {
  _id?: string;
  title?: string;
  description?: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';
  reminderTime?: string;
  frequency?: string;
  specificDay?: string;
  completedDates?: string[];
  streak?: number;
}

export interface Reminder {
  _id?: string;
  habit?: Habit;
  message?: string;
  scheduledTime?: string;
  isRead?: boolean;
  createdBy?: User;
}

export interface Memory {
  _id?: string;
  user: User;
  content: string;
  createdAt: string;
}

export interface Invite {
  _id?: string;
  sender?: User;
  group?: Group;
}

export interface NotificationPayload {
  _id?: string;
  type?: string;
  title?: string;
  message?: string;
  createdAt?: string;
  group?: Group;
  sender?: User;
  habitTitle?: string;
  habitId?: string;
}
