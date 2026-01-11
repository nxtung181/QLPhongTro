import type { Room } from "../features/room/Room";
const getStatusColor = (status: Room["status"]) => {
  switch (status) {
    case "occupied":
      return "bg-blue-100 text-blue-700";
    case "available":
      return "bg-green-100 text-green-700";
    case "maintenance":
      return "bg-red-100 text-red-700";
    case "reserved":
      return "bg-yellow-100 text-yellow-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

const getStatusVN = (status: string) => {
  switch (status) {
    case "available":
      return "Trống";
    case "occupied":
      return "Đã thuê";
    case "maintenance":
      return "Bảo trì";
    case "reserved":
      return "Đã cọc";
  }
};

const getResidentStatusColor = (status: string) => {
  switch (status) {
    case "paid":
      return "text-green-600 bg-green-50 border-green-200";
    case "overdue":
      return "text-red-600 bg-red-50 border-red-200";
    case "pending":
      return "text-orange-600 bg-orange-50 border-orange-200";
    case "partial":
      return "text-yellow-600 bg-yellow-50 border-yellow-200";
    case "draft":
      return "text-blue-600 bg-blue-50 border-blue-200";
    default:
      return "text-blue-600 bg-blue-50 border-blue-200"; 
  }
};

const getResidentStatusText = (status: string) => {
  switch (status) {
    case "paid":
      return "Đã thanh toán";
    case "overdue":
      return "Quá hạn";
    case "pending":
      return "Chờ xử lý";
    case "partial":
      return "Đã thanh toán một phần";
    case "draft":
      return "Bản nháp"
    default:
      return "Chưa thanh toán";
  }
};

const getRequestTypesText = (type: string) => {
  switch (type) {
    case "request":
      return "Yêu cầu";
    case "complaint":
      return "Khiếu nại";
    case "feedback":
      return "Phản hồi";
    default:
      return "Khác";
  }
};

export {
  getStatusColor,
  getStatusVN,
  getResidentStatusColor,
  getResidentStatusText,
  getRequestTypesText,
};
