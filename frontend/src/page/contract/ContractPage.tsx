import React, { useState, useEffect, useMemo } from "react";
import axiosClient from "../../config/axiosClient";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";
import type {
  ContractStatus,
  Contract,
  ContractRequest,
  EditContractRequest,
} from "../../features/contract/Contract";
import type { Apartment } from "../../features/apartment/Apartment";
import {
  fetchContracts,
  addContract,
  updateContract,
  deleteContract,
  terminateContract,
  renewContract,
  getContractPdf,
} from "../../features/contract/contractSlice";
import { fetchRooms } from "../../features/room/roomSlice";
import { fetchTenants } from "../../features/tenant/tenantSlice";
import PageLayout from "../../components/layout/PageLayout";
import AddContractModal from "./components/AddContractModal";
import EditContractModal from "./components/EditContractModal";

import ActionMenu from "../../components/common/ActionMenu";
import {
  Search,
  Funnel,
  Plus,
  Pencil,
  Trash,
  FileText,
  FileDown,
  XCircle,
  RefreshCw,
  Repeat,
  Clock,
} from "lucide-react";

import { formatCurrency, formatDate } from "../../utils/format";
import {
  fetchRoomServices,
  fetchServices,
} from "../../features/service/serviceSlice";
import PageToolbar from "../../components/layout/PageToolBar";
import { useConfirm } from "../../hooks/useConfirm";
import { useToast } from "../../hooks/useToast";
import ContractPdfModal from "./components/ContractPdfModal";
import ContractStats from "./components/ContractStats";
import { apiFetchTemplates } from "../../features/contract-template/contractTemplateApi";

interface Tenant {
  id: number;
  name: string;
  phone?: string;
  email?: string;
  citizenId?: string;
  isMain?: number;
  roomId?: number;
  status?: string;
}

const ContractPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const confirm = useConfirm();
  const toast = useToast();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedContract, setSelectedContract] = useState<Contract | null>(
    null
  );
  const [tenantsForSelectedContract, setTenantsForSelectedContract] = useState<
    Tenant[]
  >([]);

  const [isPdfModalOpen, setPdfModalOpen] = useState(false);
  const [currentPdfBase64, setCurrentPdfBase64] = useState<string | null>(null);
  const [isLoadingPdf, setIsLoadingPdf] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<ContractStatus | "Tất cả">(
    "Tất cả"
  );
  const [activeTemplateId, setActiveTemplateId] = useState<number | null>(null);

  const { user } = useAppSelector((state) => state.user);
  const { selectedApartmentId, apartments } = useAppSelector(
    (state) => state.apartment
  );
  const { contracts, loadingStatus, error } = useAppSelector(
    (state) => state.contract
  );
  const { rooms } = useAppSelector((state) => state.room);
  const { services } = useAppSelector((state) => state.service);

  const selectedApartment = apartments.find(
    (a: Apartment) => a.id === selectedApartmentId
  );

  useEffect(() => {
    const loadActiveTemplate = async () => {
      try {
        const templates = await apiFetchTemplates();
        const active = templates.find((t) => t.isActive);
        if (active) {
          setActiveTemplateId(active.id);
        } else {
          console.warn("Chưa có mẫu hợp đồng nào được chọn làm mặc định.");
        }
      } catch (error) {
        console.error("Lỗi khi tải mẫu hợp đồng:", error);
      }
    };
    loadActiveTemplate();
  }, []);

  useEffect(() => {
    if (selectedApartmentId) {
      dispatch(fetchContracts(selectedApartmentId));
      dispatch(fetchRooms(selectedApartmentId));
      dispatch(fetchTenants(selectedApartmentId));
      dispatch(fetchServices(selectedApartmentId));
      dispatch(
        fetchRoomServices({
          apartmentId: selectedApartmentId,
          status: "active",
        })
      );
    }
  }, [dispatch, selectedApartmentId]);

  const filteredContracts = useMemo(() => {
    return contracts.filter((contract: Contract) => {
      const statusMatch =
        statusFilter === "Tất cả" || contract.status === statusFilter;
      const searchMatch =
        searchTerm === "" ||
        contract.roomName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contract.tenantName.toLowerCase().includes(searchTerm.toLowerCase());
      return statusMatch && searchMatch;
    });
  }, [contracts, searchTerm, statusFilter]);

  const handleOpenAddModal = () => {
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = async (contract: Contract) => {
    setSelectedContract(contract);
    try {
      const res = await axiosClient.get(`/tenants/contract/${contract.id}`);
      const data = res.data ?? [];
      setTenantsForSelectedContract(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Lỗi lấy tenants của hợp đồng", err);
      setTenantsForSelectedContract([]);
    }
    setIsEditModalOpen(true);
  };

const handleSaveNewContract = async (newContract: ContractRequest) => {
    if (!activeTemplateId) {
      toast.show(
        "Chưa có mẫu hợp đồng mặc định! Vui lòng vào cấu hình mẫu để chọn.",
        "error"
      );
      return; 
    }

    try {
      const payload = {
        ...newContract,
        templateId: activeTemplateId,
      };
      await dispatch(addContract(payload)).unwrap();
      toast.show("Tạo hợp đồng thành công", "success");
      setIsAddModalOpen(false);
    } catch (error) {
      toast.show(error as string, "error");
    }
  };

  const handleSaveUpdatedContract = async (
    updatedContract: EditContractRequest
  ) => {
    if (
      await confirm.show(
        `Bạn có chắc muốn sửa hợp đồng tại phòng ${updatedContract.roomName} không?`
      )
    )
      try {
        await dispatch(updateContract(updatedContract)).unwrap();
        toast.show("Cập nhật hợp đồng thành công", "success");
        setIsEditModalOpen(false);
        setSelectedContract(null);
      } catch (error) {
        toast.show(error as string, "error");
      }
  };

  const handleDeleteContract = async (contract: Contract) => {
    if (
      await confirm.show(
        `Bạn có chắc muốn xoá hợp đồng tại phòng ${contract.roomName} không?`
      )
    ) {
      try {
        if (selectedApartmentId) {
          await dispatch(deleteContract(contract.id)).unwrap();
          await dispatch(fetchRooms(selectedApartmentId));
          toast.show(
            `Xoá thành công hợp đồng của phòng ${contract.roomName}.`,
            "success"
          );
        }
      } catch (error) {
        toast.show(error as string, "error");
      }
    }
  };

  const handleTerminateContract = async (contract: Contract) => {
    if (
      await confirm.show(
        `Bạn có chắc muốn kết thúc tại phòng ${contract.roomName} không?`
      )
    ) {
      try {
        await dispatch(terminateContract(contract.id)).unwrap();
        toast.show(
          `Kết thúc thành công hợp đồng của phòng ${contract.roomName}.`,
          "success"
        );
      } catch (error) {
        toast.show(error as string, "error");
      }
    }
  };

  const handleRenewContract = async (contract: Contract) => {
    if (contract.status !== "expired") {
      toast.show("Chỉ có thể gia hạn hợp đồng đã hết hạn.", "warning");
      return;
    }
    if (
      await confirm.show(
        `Bạn có chắc muốn gia hạn ${contract.rentPeriod} tháng hợp đồng tại phòng ${contract.roomName} không? Gia hạn hợp đồng sẽ thêm thời hạn hợp đồng bằng với thời hạn trước đó.`
      )
    ) {
      try {
        await dispatch(renewContract(contract.id)).unwrap();
        toast.show(
          `Gia hạn thành công ${contract.rentPeriod} tháng hợp đồng của phòng ${contract.roomName}.`,
          "success"
        );
      } catch (error) {
        console.log(error);
        toast.show(error as string, "error");
      }
    }
  };

  const handleViewContract = async (contractId: number) => {
    setIsLoadingPdf(true);
    try {
      setPdfModalOpen(true);
      const base64Result = await dispatch(getContractPdf(contractId)).unwrap();

      setCurrentPdfBase64(base64Result);
    } catch (error) {
      alert("Không thể tải hợp đồng: " + error);
    } finally {
      setIsLoadingPdf(false);
    }
  };

  const getContractActions = (contract: Contract) => [
    {
      label: "Sửa hợp đồng",
      icon: <Pencil className="h-4 w-4" />,
      onClick: () => handleOpenEditModal(contract),
    },
    {
      label: "Gia hạn hợp đồng",
      icon: <RefreshCw className="h-4 w-4" />,
      onClick: () => handleRenewContract(contract),
      disabled: contract.status !== "expired",
      hover:
        contract.status !== "expired"
          ? "Chỉ gia hạn được hợp đồng hết hạn."
          : undefined,
    },
    {
      label: isLoadingPdf ? "Đang tải..." : "Xem hợp đồng",
      icon: <FileDown className="h-4 w-4" />,
      onClick: () => handleViewContract(contract.id),
      disabled: isLoadingPdf,
    },
    {
      label: "Kết thúc hợp đồng",
      icon: <XCircle className="h-4 w-4" />,
      onClick: () => handleTerminateContract(contract),
      className: "text-red-600",
    },
    {
      label: "Xóa hợp đồng",
      icon: <Trash className="h-4 w-4" />,
      onClick: () => handleDeleteContract(contract),
      className: "text-red-600",
    },
  ];

  return (
    <PageLayout
      user={user}
      selectedApartment={selectedApartment}
      apartments={apartments}
      title="Quản lý hợp đồng thuê"
      pageIcon={FileText}
      apartmentName={selectedApartment?.name || "Vui lòng chọn toà nhà..."}
      loadingStatus={loadingStatus}
      error={error}
    >
      <ContractStats contracts={contracts} />
      <PageToolbar>
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Tìm theo phòng hoặc người thuê..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
          </div>

          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as ContractStatus | "Tất cả")
              }
              className="w-full appearance-none pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
            >
              <option value="Tất cả">Tất cả trạng thái</option>
              <option value="active">Hiệu lực</option>
              <option value="expired">Hết hạn</option>
              <option value="pending">Xử lý</option>
            </select>
            <Funnel className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
          </div>
        </div>
        <div className="flex-shrink-0">
          <button
            onClick={handleOpenAddModal}
            className="flex items-center bg-green-600 text-white py-2 px-4 rounded-lg shadow-md hover:bg-green-700 transition duration-150"
          >
            <Plus className="h-5 w-5" />
            <span className="ml-2 font-medium">Tạo hợp đồng mới</span>
          </button>
        </div>
      </PageToolbar>

      {/* Table */}
      <div className="overflow-x-auto bg-white rounded-lg shadow border border-gray-200">
        {loadingStatus === "loading" && (
          <div className="text-center p-10 text-gray-600">
            Đang tải dữ liệu...
          </div>
        )}
        {loadingStatus === "failed" && (
          <div className="text-center p-10 text-red-600">Lỗi: {error}</div>
        )}
        {loadingStatus === "succeeded" && (
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-gray-700 uppercase text-xs font-semibold">
              <tr>
                <th className="px-4 py-3 border-b">Mã HĐ</th>
                <th className="px-4 py-3 border-b">Phòng</th>
                <th className="px-4 py-3 border-b">Người đại diện</th>
                <th className="px-4 py-3 border-b">Loại HĐ</th>{" "}
                {/* New Column */}
                <th className="px-4 py-3 border-b">Thời hạn</th>
                <th className="px-4 py-3 border-b text-right">Tiền thuê</th>
                <th className="px-4 py-3 border-b text-right">Tiền cọc</th>
                <th className="px-4 py-3 border-b text-center">Trạng thái</th>
                <th className="px-4 py-3 border-b">Ghi chú</th>
                <th className="px-4 py-3 border-b text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredContracts.length > 0 ? (
                filteredContracts.map((contract: Contract) => (
                  <tr
                    key={contract.id}
                    className="hover:bg-gray-50 transition-colors duration-150"
                  >
                    <td className="px-4 py-3 text-center font-medium text-gray-500">
                      #{contract.id}
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-800">
                      {contract.roomName}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-800">
                        {contract.tenantName}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {contract.tenantPhone}
                      </div>
                    </td>
                    {/* Contract Type Cell */}
                    <td className="px-4 py-3">
                      {contract.contractType === "auto" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                          <Repeat size={12} /> Tự động
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
                          <Clock size={12} /> Cố định
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      <div className="flex flex-col">
                        <span className="text-xs text-gray-500">
                          {formatDate(contract.startDate)} -{" "}
                          {formatDate(contract.endDate)}
                        </span>
                        <span className="font-medium text-xs mt-0.5">
                          {contract.rentPeriod} tháng
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-gray-900">
                      {formatCurrency(contract.rentalPrice || 0)}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-600">
                      {formatCurrency(contract.deposit)}
                    </td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          contract.status === "active"
                            ? "bg-green-100 text-green-800"
                            : contract.status === "expired"
                            ? "bg-red-100 text-red-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {contract.status === "active"
                          ? "Hiệu lực"
                          : contract.status === "expired"
                          ? "Hết hạn"
                          : "Đã cọc"}
                      </span>
                    </td>
                    <td
                      className="px-4 py-3 text-gray-500 text-sm max-w-[150px] truncate"
                      title={contract.note}
                    >
                      {contract.note || "—"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <ActionMenu actions={getContractActions(contract)} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={10} className="text-center py-12 text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                      <FileText className="h-10 w-10 text-gray-300 mb-2" />
                      <p>Không tìm thấy hợp đồng nào phù hợp.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Modals */}
      {selectedApartmentId && (
        <AddContractModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSave={handleSaveNewContract}
          apartmentId={selectedApartmentId}
          rooms={rooms}
          allApartmentServices={services}
        />
      )}

      {selectedContract && (
        <EditContractModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedContract(null);
            setTenantsForSelectedContract([]);
          }}
          onSave={handleSaveUpdatedContract}
          contract={selectedContract}
          rooms={rooms}
          allApartmentServices={services}
          apartmentId={selectedApartmentId!}
          tenantsForContract={tenantsForSelectedContract}
        />
      )}

      <ContractPdfModal
        isOpen={isPdfModalOpen}
        onClose={() => {
          setPdfModalOpen(false);
          setCurrentPdfBase64(null);
        }}
        base64Data={currentPdfBase64}
        fileName="Hop_dong_thue_nha.pdf"
      />
    </PageLayout>
  );
};

export default ContractPage;
