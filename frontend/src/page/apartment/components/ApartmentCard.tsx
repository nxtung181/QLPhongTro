import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Trash, SquarePen, MapPin, Building, CreditCard, LandmarkIcon } from "lucide-react";

import { useAppDispatch } from "../../../hooks/hooks";
import { useConfirm } from "../../../hooks/useConfirm";
import { useToast } from "../../../hooks/useToast";

import type {
  Apartment,
  EditApartmentRequest,
  UpdateApartmentBank,
} from "../../../features/apartment/Apartment";

import {
  deleteApartment,
  fetchApartments,
  selectApartment,
  updateApartment,
} from "../../../features/apartment/apartmentSlice";

import EditApartmentModal from "./EditApartmentModal";
import AddBankModal from "./AddBankModal";
import { apiUpdateApartmentBanking } from "../../../features/apartment/apartmentApi";

interface ApartmentCardProps {
  apartment: Apartment;
}

const ApartmentCard: React.FC<ApartmentCardProps> = React.memo(
  ({ apartment }) => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [openBankingConfigModal, setOpenBankingConfigModal] = useState(false);

    const confirm = useConfirm();
    const toast = useToast();

    const rateColor =
      apartment.occupancyRate >= 0.8
        ? "bg-green-100 text-green-700"
        : apartment.occupancyRate >= 0.5
          ? "bg-yellow-100 text-yellow-700"
          : "bg-red-100 text-red-700";

    const editData: EditApartmentRequest = useMemo(() => {
      const {
        occupiedRooms,
        availableRooms,
        occupancyRate,
        numberOfRooms,
        ...rest
      } = apartment;
      return rest as EditApartmentRequest;
    }, [apartment]);

    const handleDeleteButton = async (idApartment: number) => {
      if (await confirm.show("Bạn có chắc muốn xoá toà nhà này không?")) {
        try {
          await dispatch(deleteApartment(idApartment)).unwrap();
          toast.show("Xóa thành công", "success");
        } catch (error) {
          toast.show(error as string, "error");
        }
      }
    };

    const handleUpdateApartment = async (
      updatedApartment: EditApartmentRequest
    ) => {
      if (
        await confirm.show(
          `Bạn chắc chắn muốn đổi thông tin của toà nhà ${apartment.name} không!`
        )
      ) {
        try {
          await dispatch(updateApartment(updatedApartment)).unwrap();
          toast.show(
            `Bạn đã sửa thành công toà nhà ${apartment.name}`,
            "success"
          );
          setIsModalOpen(false);
        } catch (error) {
          toast.show(error as string, "error");
        }
      }
    };

    const handleUpdateApartmentBanking = async (data: UpdateApartmentBank) => {
      if (
        await confirm.show(
          `Bạn chắc chắn muốn lưu thông tin thanh toán trực tuyến của toà nhà ${apartment.name} không!`
        )
      ) {
        try {
          await apiUpdateApartmentBanking(data)
          dispatch(fetchApartments());
          toast.show("Cập nhật thông tin thanh toán thành công", "success");
          setOpenBankingConfigModal(false);
        } catch (error) {
          toast.show(error as string, "error");
        }
      }
    };

    const handleSelectApartment = (apartment: Apartment) => {
      dispatch(selectApartment(apartment.id));
      toast.show(
        `Bạn đã chọn toà nhà ${apartment.name} để quản lý.`,
        "success"
      );
      localStorage.setItem("selectedApartmentId", `${apartment.id}`);
      navigate("/admin/rooms");
    };

    return (
      <>
        <div
          onClick={() => handleSelectApartment(apartment)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              handleSelectApartment(apartment);
            }
          }}
          className="min-w-full md:min-w-[350px] bg-white p-6 flex flex-col justify-between rounded-2xl border border-gray-100 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-green-200 cursor-pointer group"
        >
          <div>
            {/* Header */}
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-50 rounded-xl text-green-600 group-hover:bg-green-100 transition-colors">
                  <Building className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800 line-clamp-1 group-hover:text-green-700 transition-colors">
                    {apartment.name}
                  </h3>
                  <div className="mt-1 w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${apartment.occupancyRate >= 0.8
                        ? "bg-green-500"
                        : apartment.occupancyRate >= 0.5
                          ? "bg-yellow-500"
                          : "bg-red-500"
                        }`}
                      style={{ width: `${apartment.occupancyRate * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              <span
                className={`px-2.5 py-1 text-xs font-bold rounded-lg ${rateColor}`}
              >
                {Math.round(apartment.occupancyRate * 100)}%
              </span>
            </div>

            {/* Address */}
            <div className="flex items-start text-gray-500 mb-3 text-sm">
              <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <p className="ml-2 line-clamp-2">{apartment.address}</p>
            </div>

            {/* Bank Info Display */}
            {apartment.bankAccountNumber ? (
              <div className="flex items-center gap-2 mb-4 bg-blue-50 px-3 py-2 rounded-lg border border-blue-100">
                <CreditCard className="h-4 w-4 text-blue-600" />
                <div className="text-xs text-blue-800">
                  <span className="font-bold">{apartment.bankShortName}</span> •{" "}
                  <span className="font-mono">
                    {apartment.bankAccountNumber}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 mb-4 px-3 py-2 rounded-lg border border-dashed border-gray-200 text-gray-400 text-xs">
                <CreditCard className="h-4 w-4" />
                <span>Chưa cấu hình thanh toán trực tuyến</span>
              </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3 mt-2">
              <div className="bg-gray-50 rounded-lg p-2.5 text-center border border-gray-100">
                <p className="text-[10px] text-gray-500 uppercase font-semibold">
                  Tổng phòng
                </p>
                <p className="text-base font-bold text-gray-800">
                  {apartment.numberOfRooms}
                </p>
              </div>

              <div className="bg-green-50 rounded-lg p-2.5 text-center border border-green-100">
                <p className="text-[10px] text-green-600 uppercase font-semibold">
                  Đã thuê
                </p>
                <p className="text-base font-bold text-green-700">
                  {apartment.occupiedRooms}
                </p>
              </div>
            </div>

            {/* Note */}
            {apartment.note && (
              <p className="text-xs text-gray-400 mt-3 pt-3 border-t border-gray-100 line-clamp-1 italic">
                Note: {apartment.note}
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-gray-50">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setOpenBankingConfigModal(true);
              }}
              className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-green-600 transition"
              title="Cấu hình thanh toán trực tuyến"
            >
              <LandmarkIcon className="h-4 w-4" />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsModalOpen(true);
              }}
              className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-green-600 transition"
              title="Sửa thông tin"
            >
              <SquarePen className="h-4 w-4" />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteButton(apartment.id);
              }}
              className="p-2 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 transition"
              title="Xoá toà nhà"
            >
              <Trash className="h-4 w-4" />
            </button>
          </div>
        </div>

        <EditApartmentModal
          isOpen={isModalOpen}
          onClose={() => { setIsModalOpen(false) }
          }
          onSave={handleUpdateApartment}
          apartment={editData}
        />

        <AddBankModal
          isOpen={openBankingConfigModal}
          onClose={() => { setOpenBankingConfigModal(false) }}
          onSave={handleUpdateApartmentBanking}
          apartment={apartment}
        />
      </>
    );
  }
);

export default ApartmentCard;
