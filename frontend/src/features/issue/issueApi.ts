import axiosClient from "../../config/axiosClient";
import type {
  CreateIssuePayload,
  Issue,
  ResponseIssue,
  UpdateIssuePayload,
} from "./Issue";

const apiFetchIssuesForLandlord = async (
  apartmentId: number,
  query?: string
): Promise<Issue[]> => {
  const url = query
    ? `/issues/apartment/${apartmentId}?query=${query}`
    : `/issues/apartment/${apartmentId}`;
  const res = await axiosClient.get(url);
  return res.data;
};

const apiUpdateIssueForLandlord = async (
  id: number,
  body: ResponseIssue
): Promise<Issue> => {
  const res = await axiosClient.put(`/issues/${id}/response`, body);
  return res.data;
};

const apiFetchIssuesForTenant = async (
  apartmentId: number,
  query?: string
): Promise<Issue[]> => {
  console.log(query);
  const url = query
    ? `/issues/apartment/${apartmentId}/tenant?${query}`
    : `/issues/apartment/${apartmentId}/tenant`;
  const res = await axiosClient.get(url);
  console.log("// Lấy danh sách issues cho người thuê", res);
  return res.data;
};

const apiCreateIssue = async (payload: CreateIssuePayload): Promise<Issue> => {
  const res = await axiosClient.post("/issues", payload);
  console.log("// Tạo issue", res);
  return res.data;
};

const apiUpdateIssueForTenant = async (
  id: number,
  payload: UpdateIssuePayload
): Promise<Issue> => {
  const response = await axiosClient.put(`/issues/${id}/request`, payload);
  return response.data;
};

const apiDeleteIssue = async (id: number): Promise<void> => {
  await axiosClient.delete(`/issues/${id}`);
};

export {
  apiFetchIssuesForLandlord,
  apiUpdateIssueForLandlord,
  apiFetchIssuesForTenant,
  apiCreateIssue,
  apiUpdateIssueForTenant,
  apiDeleteIssue,
};
