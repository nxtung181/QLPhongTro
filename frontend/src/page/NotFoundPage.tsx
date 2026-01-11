import { Link } from "react-router-dom";
import { SearchX } from "lucide-react";

const NotFoundPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 font-sans">
      <div className="text-center p-8 bg-white shadow-2xl rounded-2xl max-w-md w-full">
        <div className="text-green-600">
          <SearchX className="w-24 h-24 mx-auto" />
        </div>
        <h1 className="mt-6 text-5xl font-extrabold text-gray-900">404</h1>
        <h2 className="mt-2 text-2xl font-semibold text-gray-700">
          Không tìm thấy trang
        </h2>
        <p className="mt-4 text-gray-500">
          Rất tiếc, chúng tôi không thể tìm thấy trang bạn đang tìm kiếm. Có thể
          đường dẫn đã bị sai hoặc trang đã bị xóa.
        </p>
        <Link
          to="/"
          className="mt-8 inline-block w-full max-w-xs py-3 px-4 bg-green-600 text-white font-medium rounded-lg shadow-md hover:bg-green-700 transition-colors duration-200"
        >
          Quay về Trang chủ
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
