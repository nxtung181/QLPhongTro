import type {
  ContractRequest,
  ContractService,
  EditContractRequest,
} from "../features/contract/Contract";

export const mapContractRequestToCreatePayload = (req: ContractRequest) => {
  return {
    roomId: req.roomId,
    representative: {
      name: req.representative.name,
      phone: req.representative.phone,
      citizenId: req.representative.citizenId,
      ...("email" in req.representative && (req.representative as any).email
        ? { email: (req.representative as any).email }
        : {}),
    },
    services: (req.services || []).map((s: ContractService) => ({
      initialIndex: s.initialIndex,
      serviceId: s.serviceId,
      servicePrice: s.price ?? s.servicePrice ?? 0,
    })),
    contractType: req.contractType,
    rentPeriod: req.rentPeriod,
    startDate: req.startDate,
    endDate: req.endDate,
    deposit: req.deposit,
    rentalPrice: req.rentalPrice,
    status: req.status,
    note: req.note ?? "",
    templateId: req.templateId
  };
};

export const mapContractRequestToUpdatePayload = (
  req: EditContractRequest | ContractRequest
) => {
  return {
    roomId: req.roomId,
    mainTenantId:
      (req.representative as any).tenantId ?? (req as any).mainTenantId,
    startDate: req.startDate,
    endDate: req.endDate,
    deposit: req.deposit,
    rentalPrice: req.rentalPrice,
    contractType: req.contractType,
    rentPeriod: req.rentPeriod,
    note: req.note ?? "",
    services: (req.services || []).map((s: ContractService) => ({
      serviceId: s.serviceId,
      price: s.price ?? s.servicePrice ?? 0,
    })),
  };
};

export const mapRequestToContract = (
  id: number,
  req: ContractRequest,
  mainTenantId: number
): any => {
  return {
    id,
    roomId: req.roomId,
    roomName: req.roomName ?? "",
    tenantId: mainTenantId ?? undefined,
    tenantName: req.representative.name,
    tenantPhone: req.representative.phone,
    tenantCitizenId: req.representative.citizenId,
    startDate: req.startDate,
    endDate: req.endDate,
    rentPeriod: req.rentPeriod,
    rentalPrice: req.rentalPrice,
    deposit: req.deposit,
    contractType: req.contractType,
    services: req.services ?? [],
    status: req.status as any,
    note: req.note,
  };
};
