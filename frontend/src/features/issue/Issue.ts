import type { User } from "../user/User";

type IssueStatus =
  | "pending"
  | "inprogress"
  | "resolved"
  | "expired"
  | "rejected";
type IssueType = "request" | "complaint" | "feedback";

interface Issue {
  id: number;
  title: string;
  content: string;
  type: IssueType;
  status: IssueStatus;
  anonymous: boolean;

  response: string | null;
  handleDate: string | null;

  handler: number;
  sender: User;
  apartment: number;

  createdAt: string;
  updatedAt: string;
}

interface CreateIssuePayload {
  apartmentId: number;
  title: string;
  content: string;
  type: string;
  anonymous: boolean;
}

interface UpdateIssuePayload {
  title: string;
  content: string;
  type: string;
  anonymous: boolean;
}

interface ResponseIssue {
  status: IssueStatus;
  response: string;
  handleDate: string;
}

export type {
  IssueStatus,
  IssueType,
  Issue,
  CreateIssuePayload,
  UpdateIssuePayload,
  ResponseIssue,
};
