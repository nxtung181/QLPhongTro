import React, { useEffect, useState, useMemo } from "react";
import { Plus, Building, Search, Home } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";

import type { NewApartmentRequest } from "../../features/apartment/Apartment";

import {
  fetchApartments,
  addApartment,
} from "../../features/apartment/apartmentSlice";
import { useToast } from "../../hooks/useToast";

import PageLayout from "../../components/layout/PageLayout";
import ApartmentCard from "./components/ApartmentCard";
import AddApartmentModal from "./components/AddApartmentModal";
import PageToolbar from "../../components/layout/PageToolBar";

const ApartmentPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const toast = useToast();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const userState = useAppSelector((state) => state.user);
  const { apartments, selectedApartmentId, loadingStatus, error } =
    useAppSelector((state) => state.apartment);

  const landlordId = userState.user?.id;
  const selectedApartment = apartments.find(
    (b) => b.id === selectedApartmentId
  );

  const filteredApartments = useMemo(() => {
    if (!searchTerm) return apartments;
    const lowerTerm = searchTerm.toLowerCase();
    return apartments.filter(
      (apt) =>
        apt.name.toLowerCase().includes(lowerTerm) ||
        apt.address.toLowerCase().includes(lowerTerm)
    );
  }, [apartments, searchTerm]);

  useEffect(() => {
    if (landlordId) {
      dispatch(fetchApartments());
    }
  }, [dispatch, landlordId]);

  const handleSaveNewApartment = async (newApartment: NewApartmentRequest) => {
    try {
      await dispatch(addApartment(newApartment)).unwrap();
      toast.show(
        `Đã thêm toà nhà "${newApartment.name}" thành công!`,
        "success"
      );
      setIsAddModalOpen(false);
    } catch (error) {
      console.log(error);
      toast.show("Có lỗi xảy ra khi thêm nhà trọ", "error");
    }
  };

  const renderEmptyState = () => (
    <div className="flex flex-col items-center justify-center py-16 bg-white rounded-xl border-2 border-dashed border-gray-200">
      <div className="bg-green-50 p-4 rounded-full mb-4">
        <Home className="w-10 h-10 text-green-500" />
      </div>
      <h3 className="text-lg font-semibold text-gray-800 mb-1">
        Bạn chưa có nhà trọ nào
      </h3>
      <p className="text-gray-500 mb-6 text-center max-w-sm">
        Hãy bắt đầu quản lý bằng cách thêm toà nhà hoặc dãy trọ đầu tiên của
        bạn.
      </p>
      <button
        onClick={() => setIsAddModalOpen(true)}
        className="flex items-center bg-green-600 text-white py-2 px-5 rounded-lg shadow hover:bg-green-700 transition-all"
      >
        <Plus className="w-5 h-5 mr-2" />
        Thêm nhà trọ ngay
      </button>
    </div>
  );

  const renderNoSearchResults = () => (
    <div className="text-center py-12">
      <div className="inline-block p-3 bg-gray-100 rounded-full mb-3">
        <Search className="w-6 h-6 text-gray-400" />
      </div>
      <p className="text-gray-500">
        Không tìm thấy kết quả nào cho từ khóa "<strong>{searchTerm}</strong>"
      </p>
      <button
        onClick={() => setSearchTerm("")}
        className="text-green-600 hover:underline mt-2 text-sm font-medium"
      >
        Xóa bộ lọc
      </button>
    </div>
  );

  return (
    <PageLayout
      user={userState.user}
      apartments={apartments}
      selectedApartment={selectedApartment}
      title="Danh sách Tòa nhà"
      pageIcon={Building}
      loadingStatus={loadingStatus}
      error={error}
      onRetry={() => dispatch(fetchApartments())}
    >
      <PageToolbar>
        <div className="flex flex-col md:flex-row justify-between items-center w-full gap-4">
          {/* Search Input */}
          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Tìm theo tên hoặc địa chỉ..."
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500 sm:text-sm transition duration-150 ease-in-out shadow-md"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Add Button */}
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="shadow-md flex items-center justify-center w-full md:w-80 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 hover:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition duration-150 font-medium"
          >
            <Plus className="w-5 h-5 mr-1.5" />
            Thêm nhà trọ mới
          </button>
        </div>
      </PageToolbar>

      {/* CONTENT AREA */}
      <div className="mt-6">
        {loadingStatus === "succeeded" && (
          <>
            {apartments.length === 0 ? (
              renderEmptyState()
            ) : filteredApartments.length === 0 ? (
              renderNoSearchResults()
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-6">
                {filteredApartments.map((apartment) => (
                  <ApartmentCard key={apartment.id} apartment={apartment} />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* MODAL */}
      {landlordId && (
        <AddApartmentModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSave={handleSaveNewApartment}
          landlordId={landlordId}
        />
      )}
    </PageLayout>
  );
};

export default ApartmentPage;
