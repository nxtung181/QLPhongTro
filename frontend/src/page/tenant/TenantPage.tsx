import React, { useState, useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";
import {
  fetchTenants,
  addTenant,
  updateTenant,
  deleteTenant,
  moveOutTenant,
} from "../../features/tenant/tenantSlice";
import type { Tenant, NewTenantData } from "../../features/tenant/Tenant";
import { fetchRooms } from "../../features/room/roomSlice";

import PageLayout from "../../components/layout/PageLayout";
import AddTenantModal from "./components/AddTenantModal";
import EditTenantModal from "./components/EditTenantModal";
import MoveOutTenantModal from "./components/MoveOutTenantModal";
import PageToolbar from "../../components/layout/PageToolBar";
import ActionMenu, {
  type ActionMenuItem,
} from "../../components/common/ActionMenu";

import {
  Plus,
  Pencil,
  Trash,
  Search,
  Users,
  Phone,
  Mail,
  MapPin,
  Calendar,
  LogOut,
  Crown,
  User,
  Link2,
  Unlink,
  Loader2,
} from "lucide-react";
import { useToast } from "../../hooks/useToast";
import { useConfirm } from "../../hooks/useConfirm";
import { formatDate } from "../../utils/format";
import TenantStats from "./components/TenantStats";
import LinkModal from "./components/LinkModal";
import {
  apiLinkTenantAccount,
  apiUnlinkTenantAccount,
} from "../../features/tenant/tenantApi";


const StatusBadge: React.FC<{ status: string; leftAt?: string }> = ({
  status,
  leftAt,
}) => {
  const config: Record<string, { style: string; text: string }> = {
    active: {
      style: "bg-green-100 text-green-700 border-green-200",
      text: "Đang ở",
    },
    moved: {
      style: "bg-red-50 text-red-600 border-red-200",
      text: "Đã rời đi",
    },
    expired: {
      style: "bg-yellow-100 text-yellow-700 border-yellow-200",
      text: "Hết hạn",
    },
    reserved: {
      style: "bg-blue-100 text-blue-700 border-blue-200",
      text: "Sắp vào",
    },
  };

  const currentConfig = config[status] || {
    style: "bg-gray-100 text-gray-600 border-gray-200",
    text: "Không rõ",
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <span
        className={`px-2.5 py-0.5 text-xs font-medium rounded-full border whitespace-nowrap ${currentConfig.style}`}
      >
        {currentConfig.text}
      </span>
      {status === "moved" && leftAt && (
        <span className="text-[10px] text-gray-500 flex items-center gap-1">
          <LogOut className="w-3 h-3" /> {formatDate(leftAt)}
        </span>
      )}
    </div>
  );
};

const TenantInfoCell: React.FC<{ tenant: Tenant }> = ({ tenant }) => {
  const isMain = tenant.isMain === 1;

  return (
    <div className="flex items-start gap-3">
      <div
        className={`p-2 rounded-full flex-shrink-0 ${
          isMain ? "bg-yellow-100" : "bg-green-50"
        }`}
      >
        {isMain ? (
          <Crown className="w-5 h-5 text-yellow-600 fill-yellow-600" />
        ) : (
          <User className="w-5 h-5 text-green-600" />
        )}
      </div>
      <div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-gray-900 truncate">
            {tenant.name}
          </span>
          {isMain && (
            <span className="text-[10px] bg-yellow-50 text-yellow-700 border border-yellow-200 px-1.5 rounded font-medium">
              Đại diện
            </span>
          )}
        </div>

        <div className="text-xs text-gray-500 flex items-center gap-1 mt-1">
          <Calendar className="w-3 h-3" />
          {tenant.birthOfDate
            ? formatDate(tenant.birthOfDate)
            : "NS: --/--/----"}
        </div>
        <div className="text-xs text-gray-500 mt-0.5">
          CCCD:{" "}
          <span className="font-medium text-gray-700">
            {tenant.citizenId || "---"}
          </span>
        </div>
      </div>
    </div>
  );
};

const ContactCell: React.FC<{ tenant: Tenant }> = ({ tenant }) => (
  <div className="space-y-1">
    {tenant.phone && (
      <div className="flex items-center gap-1.5 text-sm text-gray-700">
        <Phone className="w-3.5 h-3.5 text-gray-400" />
        {tenant.phone}
      </div>
    )}
    {tenant.email && (
      <div
        className="flex items-center gap-1.5 text-xs text-gray-500 mt-1"
        title={tenant.email}
      >
        <Mail className="w-3.5 h-3.5 text-gray-400" />
        {tenant.email}
      </div>
    )}
    {tenant.hometown && (
      <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-1">
        <MapPin className="w-3.5 h-3.5 text-gray-400" />
        <span className="truncate max-w-[150px]">{tenant.hometown}</span>
      </div>
    )}
  </div>
);


const TenantPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const toast = useToast();
  const confirm = useConfirm();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isMoveOutModalOpen, setIsMoveOutModalOpen] = useState(false);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [isLinking, setIsLinking] = useState(false);

  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);
  const [tenantToMoveOut, setTenantToMoveOut] = useState<Tenant | null>(null);
  const [idTenantToLink, setIdTenantToLink] = useState<number>(0);

  const [searchTerm, setSearchTerm] = useState("");

  const [processingId, setProcessingId] = useState<number | null>(null);

  const { user } = useAppSelector((state) => state.user);
  const { selectedApartmentId, apartments } = useAppSelector(
    (state) => state.apartment
  );
  const { rooms } = useAppSelector((state) => state.room);
  const { tenants, loadingStatus, error } = useAppSelector(
    (state) => state.tenant
  );

  const selectedApartment = apartments.find(
    (a) => a.id === selectedApartmentId
  );

  const handleFetchData = () => {
    if (selectedApartmentId) {
      dispatch(fetchTenants(selectedApartmentId));
      dispatch(fetchRooms(selectedApartmentId));
    }
  };

  useEffect(() => {
    handleFetchData();
  }, [dispatch, selectedApartmentId]);

  const availableRoomsForAdd = useMemo(() => {
    return rooms.filter(
      (r) =>
        (r.status === "occupied" || r.status === "reserved") &&
        r.stayingPeople < r.maxOccupancy
    );
  }, [rooms]);


  const handleAdd = async (tenantData: NewTenantData) => {
    try {
      await dispatch(addTenant(tenantData)).unwrap();
      toast.show(`Thêm thành công người thuê ${tenantData.name}!`, "success");
      setIsAddModalOpen(false);
      handleFetchData();
    } catch (err) {
      console.log(err);
      toast.show("Thêm thất bại. Vui lòng thử lại.", "error");
    }
  };

  const handleEdit = async (tenantData: Tenant) => {
    if (
      await confirm.show(
        `Bạn có chắc muốn sửa người thuê ${tenantData.name} không?`
      )
    )
      try {
        await dispatch(updateTenant(tenantData)).unwrap();
        toast.show(`Cập nhật người thuê thành công!`, "success");
        setIsEditModalOpen(false);
      } catch (err) {
        console.log(err);
        toast.show("Cập nhật người thuê thất bại.", "error");
      }
  };

  const handleDeleteTenant = async (tenant: Tenant) => {
    if (
      await confirm.show(
        `Bạn có chắc muốn xoá ${tenant.name} khỏi danh sách không? Hành động này không thể hoàn tác.`
      )
    ) {
      try {
        if (selectedApartmentId) {
          await dispatch(deleteTenant(tenant.id)).unwrap();
          await dispatch(fetchRooms(selectedApartmentId));
          toast.show(`Đã xoá người thuê ${tenant.name}.`, "success");
        }
      } catch (err) {
        console.log(err);
        toast.show("Xóa người thuê thất bại.", "error");
      }
    }
  };

  const handleConfirmMoveOut = async (id: number, leftAt: string) => {
    if (await confirm.show(`Bạn có chắc muốn là người dùng này đã rời đi?`)) {
      try {
        await dispatch(moveOutTenant({ id, leftAt })).unwrap();
        toast.show("Đã cập nhật trạng thái rời đi.", "success");
      } catch (error) {
        console.log(error);
        toast.show("Có lỗi xảy ra.", "error");
      }
    }
  };

  const handleOpenEditModal = (tenant: Tenant) => {
    setSelectedTenant(tenant);
    setIsEditModalOpen(true);
  };

  const handleOpenMoveOutModal = (tenant: Tenant) => {
    setTenantToMoveOut(tenant);
    setIsMoveOutModalOpen(true);
  };

  const handleOpenLinkModal = (tenant: Tenant) => {
    setIdTenantToLink(tenant.id);
    setIsLinkModalOpen(true);
  };


  const handleAccountLinking = async (email: string) => {
    setIsLinking(true); 
    try {
      await apiLinkTenantAccount(idTenantToLink, email);
      toast.show("Đã liên kết tài khoản thành công!", "success");
      setIsLinkModalOpen(false);
      handleFetchData();
    } catch (error) {
      console.error(error);
      toast.show("Liên kết thất bại.", "error");
    } finally {
      setIsLinking(false);
    }
  };

  const handleUnlinking = async (tenant: Tenant) => {
    if (processingId) return;
    if (
      !(await confirm.show(
        `Bạn có chắc muốn hủy liên kết tài khoản ${tenant.linkedEmail}?`
      ))
    )
      return;

    setProcessingId(tenant.id);
    try {
      await apiUnlinkTenantAccount(tenant.id);
      toast.show("Đã hủy liên kết thành công!", "success");
      handleFetchData();
    } catch (error) {
      console.error(error);
      toast.show("Hủy liên kết thất bại.", "error");
    } finally {
      setProcessingId(null);
    }
  };

  const getTenantActions = (tenant: Tenant): ActionMenuItem[] => {
    const isMain = tenant.isMain === 1;
    const isMoved = tenant.status === "moved";
    const isLinked = tenant.linkedEmail !== null;
    const isProcessing = processingId === tenant.id;

    return [
      {
        label: "Sửa thông tin",
        icon: <Pencil className="h-4 w-4" />,
        onClick: () => handleOpenEditModal(tenant),
        disabled: isMoved || isProcessing,
        hover: isMoved ? "Người này đã rời đi" : undefined,
      },
      {
        label: "Báo rời đi",
        icon: <LogOut className="h-4 w-4" />,
        onClick: () => handleOpenMoveOutModal(tenant),
        className: "text-orange-600",
        disabled: isMain || isMoved || isProcessing,
        hover: isMain
          ? "Người đại diện không thể rời đi đơn lẻ. Hãy đổi đại diện hoặc kết thúc HĐ."
          : isMoved
          ? "Người này đã rời đi rồi."
          : undefined,
      },
      {
        label: isProcessing ? (
          <span className="flex items-center gap-2">
            <Loader2 className="h-3 w-3 animate-spin" /> Đang xử lý...
          </span>
        ) : isLinked ? (
          <div className="flex flex-col items-start">
            <span>Gỡ liên kết</span>
            <span className="text-[10px] text-gray-400 font-normal truncate max-w-[120px]">
              {tenant.linkedEmail}
            </span>
          </div>
        ) : (
          "Liên kết tài khoản"
        ),
        icon: isProcessing ? undefined : isLinked ? (
          <Unlink className="h-4 w-4" />
        ) : (
          <Link2 className="h-4 w-4" />
        ),
        onClick: isLinked
          ? () => handleUnlinking(tenant)
          : () => handleOpenLinkModal(tenant),
        className: "text-blue-600",
        disabled: isProcessing,
        hover: isLinked
          ? `Đang liên kết với: ${tenant.linkedEmail}. Bấm để gỡ.`
          : "Liên kết thông tin phòng với tài khoản người dùng.",
      },
      {
        label: "Xóa hồ sơ",
        icon: <Trash className="h-4 w-4" />,
        onClick: () => handleDeleteTenant(tenant),
        className: "text-red-600",
        disabled: isMain || isProcessing,
        hover: isMain
          ? "Không thể xóa người đại diện khi hợp đồng còn hiệu lực."
          : undefined,
      },
    ];
  };

  const filteredTenants = useMemo(() => {
    const q = (searchTerm || "").trim().toLowerCase();
    if (!q) return tenants;

    return tenants.filter((t) => {
      const matchName = (t.name || "").toLowerCase().includes(q);
      const matchPhone = String(t.phone || "").includes(q);
      const matchRoom = (t.roomName || "").toLowerCase().includes(q);
      const matchCitizen = String(t.citizenId || "").includes(q);
      return matchName || matchPhone || matchRoom || matchCitizen;
    });
  }, [tenants, searchTerm]);

  return (
    <PageLayout
      user={user}
      selectedApartment={selectedApartment}
      apartments={apartments}
      title="Quản lý người thuê"
      pageIcon={Users}
      apartmentName={selectedApartment?.name || "Vui lòng chọn một tòa nhà"}
      loadingStatus={loadingStatus}
      error={error}
      onRetry={handleFetchData}
    >
      <TenantStats tenants={tenants} />
      <PageToolbar>
        <div className="w-full">
          <div className="relative">
            <input
              type="text"
              placeholder="Tìm theo tên, SĐT, phòng..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none transition shadow-sm"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
          </div>
        </div>

        <div className="flex-shrink-0">
          <button
            onClick={() => setIsAddModalOpen(true)}
            disabled={!selectedApartmentId}
            className="flex items-center bg-green-600 text-white py-2 px-4 rounded-lg shadow-md hover:bg-green-700 transition duration-150 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            <Plus className="h-5 w-5" />
            <span className="ml-2 font-medium">Thêm người thuê</span>
          </button>
        </div>
      </PageToolbar>

      <div className="overflow-x-auto bg-white rounded-xl shadow border border-gray-200">
        <table className="min-w-full border-collapse text-sm">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-semibold">
            <tr>
              <th className="px-6 py-3 text-left border-b border-gray-200 w-[500px]">
                Thông tin cá nhân
              </th>
              <th className="px-4 py-3 text-left border-b border-gray-200 w-[150px]">
                Liên hệ
              </th>
              <th className="px-4 py-3 text-left border-b border-gray-200 w-[100px]">
                Phòng
              </th>
              <th className="px-4 py-3 text-left border-b border-gray-200 w-[120px]">
                Ngày vào
              </th>
              <th className="px-4 py-3 text-center border-b border-gray-200 w-[140px]">
                Trạng thái
              </th>
              <th className="px-4 py-3 text-left border-b border-gray-200 min-w-[150px]">
                Ghi chú
              </th>
              <th className="px-4 py-3 text-center border-b border-gray-200 w-[80px]">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loadingStatus === "succeeded" && filteredTenants.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-12 text-gray-500">
                  <div className="flex flex-col items-center justify-center">
                    <Users className="h-10 w-10 text-gray-300 mb-2" />
                    <p>Chưa có người thuê nào.</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredTenants.map((tenant) => (
                <tr
                  key={tenant.id}
                  className={`transition-colors ${
                    tenant.status === "moved"
                      ? "bg-gray-50 hover:bg-gray-100 opacity-75"
                      : "hover:bg-gray-50"
                  }`}
                >
                  <td className="px-6 py-3">
                    <TenantInfoCell tenant={tenant} />
                  </td>

                  <td className="px-4 py-3 align-top pt-4">
                    <ContactCell tenant={tenant} />
                  </td>

                  <td className="px-4 py-3 align-top pt-4">
                    <span className="font-bold text-gray-700 bg-gray-100 px-2 py-1 rounded text-xs border border-gray-200">
                      {tenant.roomName}
                    </span>
                  </td>

                  <td className="px-4 py-3 align-top pt-4 text-gray-600">
                    {tenant.joinedAt ? formatDate(tenant.joinedAt) : "—"}
                  </td>

                  <td className="px-4 py-3 align-top pt-4 text-center">
                    <StatusBadge
                      status={tenant.status}
                      leftAt={tenant.leftAt}
                    />
                  </td>

                  <td className="px-4 py-3 align-top pt-4 text-gray-500 italic truncate max-w-[100px]">
                    {tenant.note || "—"}
                  </td>

                  <td className="px-4 py-3 align-top pt-3 text-center">
                    <ActionMenu actions={getTenantActions(tenant)} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selectedApartmentId && (
        <AddTenantModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSave={handleAdd}
          availableRooms={availableRoomsForAdd}
        />
      )}

      {selectedTenant && selectedApartmentId && (
        <EditTenantModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSave={handleEdit}
          tenant={selectedTenant}
          availableRooms={availableRoomsForAdd}
        />
      )}

      <MoveOutTenantModal
        isOpen={isMoveOutModalOpen}
        onClose={() => setIsMoveOutModalOpen(false)}
        onConfirm={handleConfirmMoveOut}
        tenant={tenantToMoveOut}
      />
      <LinkModal
        isOpen={isLinkModalOpen}
        onClose={() => setIsLinkModalOpen(false)}
        onSave={handleAccountLinking}
        isLoading={isLinking}
      />
    </PageLayout>
  );
};

export default TenantPage;
