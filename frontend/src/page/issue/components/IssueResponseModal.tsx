import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import type {
  Issue,
  IssueStatus,
  ResponseIssue,
} from "../../../features/issue/Issue";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  issue: Issue | null;
  onConfirm: (id: number, data: ResponseIssue) => void;
}

const IssueResponseModal: React.FC<Props> = ({
  isOpen,
  onClose,
  issue,
  onConfirm,
}) => {
  const [response, setResponse] = useState("");
  const [status, setStatus] = useState<string>("pending");
  const [handleDate, setHandleDate] = useState("");

  useEffect(() => {
    if (issue) {
      setResponse(issue.response || "");
      setStatus(issue.status);
      const dateVal = issue.handleDate
        ? new Date(issue.handleDate).toISOString().split("T")[0]
        : new Date().toISOString().split("T")[0];
      setHandleDate(dateVal);
    }
  }, [issue]);

  if (!isOpen || !issue) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(issue.id, {
      response,
      status: status as IssueStatus,
      handleDate: new Date(handleDate).toISOString(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in">
      {/* Container Modal */}
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 transform transition-all">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-800">
            Xử lý phản hồi:{" "}
            <span className="text-green-600">{issue.title}</span>
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body & Form */}
        <div className="p-6">
          {/* Context Block */}
          <div className="mb-6 bg-gray-100 p-3 rounded-xl border border-gray-300 text-md text-gray-700">
            <p>
              <span className="font-semibold text-gray-800">Người gửi:</span>{" "}
              <strong>{issue.anonymous ? "Ẩn danh" : issue.sender.name}</strong>
            </p>
            <p className="mt-1">
              <span className="font-semibold text-gray-800">Nội dung:</span>{" "}
              <strong>{issue.content}</strong>
            </p>
          </div>

          <form id="response-form" onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4 mb-4">
              {/* Trạng thái */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Trạng thái <span className="text-red-500">*</span>
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500"
                >
                  <option value="pending">Chờ xử lý</option>
                  <option value="inprogress">Đang xử lý</option>
                  <option value="resolved">Đã hoàn thành</option>
                  <option value="rejected">Từ chối</option>
                </select>
              </div>

              {/* Ngày xử lý */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ngày xử lý <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={handleDate}
                  onChange={(e) => setHandleDate(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500"
                />
              </div>
            </div>

            {/* Nội dung phản hồi */}
            <div className="mb-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nội dung phản hồi
              </label>
              <textarea
                rows={4}
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                placeholder="Nhập ghi chú hoặc câu trả lời..."
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500 placeholder-gray-400"
              />
            </div>
          </form>

          {/* 3. Footer Buttons - Giống ảnh mẫu */}
          <div className="mt-6 pt-4 border-t border-gray-200 flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="response-form"
              className="px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 transition-colors shadow-sm"
            >
              Lưu thay đổi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IssueResponseModal;
