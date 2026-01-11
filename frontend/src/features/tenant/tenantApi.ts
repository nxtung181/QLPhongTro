import axiosClient from "../../config/axiosClient";
import type { NewTenantData, Tenant } from "./Tenant";

const apiAddTenant = async (addTenant: NewTenantData): Promise<Tenant> => {
  const { roomName, ...rest } = addTenant;

  const response = await axiosClient.post("/tenants", rest);

  const addedTenant = {
    ...response.data,
    roomName: roomName,
  };
  return addedTenant;
};

const apiFetchTenants = async (
  selectedApartmentId: number
): Promise<Tenant[]> => {
  const response = await axiosClient.get(
    `/tenants/apartment/${selectedApartmentId}`
  );
  console.log(response.data);
  return response.data;
};

const apiUpdateTenant = async (updateTenant: Tenant) => {
  await axiosClient.put(`/tenants/${updateTenant.id}`, updateTenant);
  return updateTenant;
};

const apiDeleteTenant = async (tenantId: number) => {
  const response = await axiosClient.delete(`/tenants/${tenantId}`);
  return response.data;
};

const apiMoveOutTenant = async (
  id: number,
  leftAt: string
): Promise<boolean> => {
  const response = await axiosClient.put(`/tenants/${id}/moved`, { leftAt });
  return response.data.data;
};

const apiLinkTenantAccount = async (id: number, email: string) => {
  await axiosClient.post(`/tenants/${id}/account`, { email });
};

const apiUnlinkTenantAccount = async (id: number) => {
  await axiosClient.delete(`/tenants/${id}/account`);
};

export {
  apiFetchTenants,
  apiAddTenant,
  apiDeleteTenant,
  apiUpdateTenant,
  apiMoveOutTenant,
  apiLinkTenantAccount,
  apiUnlinkTenantAccount,
};
