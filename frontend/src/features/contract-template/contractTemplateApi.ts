import axiosClient from "../../config/axiosClient";

export interface ContractTemplate {
  id: number;
  name: string;
  content: string;
  isSystem: boolean;
  isActive: boolean;
  fieldConfig: Record<string, string> | null;
  createdAt: string;
  updatedAt: string;
}

export interface PreviewResponse {
  html: string;
  fieldConfig: Record<string, string>;
}

export interface SaveTemplatePayload {
  name: string;
  content: string;
  fieldConfig?: Record<string, string>; 
}

export interface ContractTemplate {
  id: number;
  name: string;
  content: string;
  isSystem: boolean;
  isActive: boolean;
  fieldConfig: Record<string, string> | null;
  createdAt: string;
  updatedAt: string;
}

export interface SaveTemplatePayload {
  name: string;
  content: string;
  fieldConfig?: Record<string, string>;
}


export const apiFetchTemplates = async (): Promise<ContractTemplate[]> => {
  const res = await axiosClient.get("/template/list");
  console.log(res);
  return res.data;
};

export const apiPreviewTemplate = async (
  prompt: string
): Promise<PreviewResponse> => {
  const res = await axiosClient.post(
    "/template/preview",
    { prompt },
    {
      timeout: 120000,
    }
  );
  return res.data;
};

export const apiSaveTemplate = async (
  payload: SaveTemplatePayload
): Promise<ContractTemplate> => {
  const res = await axiosClient.post("/template", payload);
  return res.data;
};

export const apiUpdateTemplate = async (
  id: number,
  payload: any
): Promise<boolean> => {
  const response = await axiosClient.put(`/template/${id}`, payload);
  return response.data.data;
};

export const apiDeleteTemplate = async (id: number): Promise<boolean> => {
  const response = await axiosClient.delete(`/template/${id}`);
  return response.data.data;
};

export const apiSetActiveTemplate = async (id: number): Promise<boolean> => {
  return apiUpdateTemplate(id, { isActive: true });
};