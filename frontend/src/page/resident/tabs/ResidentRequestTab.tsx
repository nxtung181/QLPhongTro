import React, { useEffect, useState, useRef } from "react";
import {
  Plus,
  MessageCircle,
  Clock,
  CheckCircle,
  AlertTriangle,
  Loader2,
  Pencil,
  Trash,
  HatGlasses,
} from "lucide-react";
import { useToast } from "../../../hooks/useToast";
import RequestFormModal from "../components/RequestFormModal";
import { getRequestTypesText } from "../../../utils/getStatus";
import type {
  CreateIssuePayload,
  Issue,
  IssueType,
  UpdateIssuePayload,
} from "../../../features/issue/Issue";
import {
  apiCreateIssue,
  apiDeleteIssue,
  apiFetchIssuesForTenant,
  apiUpdateIssueForTenant,
} from "../../../features/issue/issueApi";
import { useConfirm } from "../../../hooks/useConfirm";
import ActionMenu from "../../../components/common/ActionMenu";

interface Props {
  contractId: number;
  apartmentId: number;
}

const RequestTypes: IssueType[] = ["request", "complaint", "feedback"];

const ResidentRequestTab: React.FC<Props> = ({ apartmentId }) => {
  const toast = useToast();
  const confirm = useConfirm();

  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState<string>("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIssue, setEditingIssue] = useState<Issue | null>(null);
  const [expandedIssueId, setExpandedIssueId] = useState<number | null>(null);

  const menuRef = useRef<HTMLDivElement>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await apiFetchIssuesForTenant(
        apartmentId,
        statusFilter === "all" ? undefined : `status=${statusFilter} `
      );
      setIssues(data);
    } catch (error) {
      console.error(error);
      toast.show("Không tải được dữ liệu phản ánh", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [apartmentId, statusFilter]);

  const handleCreate = async (payload: CreateIssuePayload) => {
    await apiCreateIssue(payload);
    toast.show("Gửi phản ánh thành công!", "success");
    fetchData();
  };

  const handleUpdate = async (payload: UpdateIssuePayload) => {
    if (!editingIssue) return;
    await apiUpdateIssueForTenant(editingIssue.id, payload);
    toast.show("Cập nhật phản ánh thành công!", "success");
    fetchData();
  };

  const handleDelete = async (id: number) => {
    if (await confirm.show("Bạn chắc chắn muốn xóa phản ánh này?"))
      try {
        await apiDeleteIssue(id);
        toast.show("Đã xóa phản ánh.", "success");
        setIssues((prev) => prev.filter((i) => i.id !== id));
      } catch (error) {
        console.log(`Lỗi khi xoá phản ánh: ${error}`);
        toast.show("Lỗi khi xóa!", "error");
      }
  };

  const toggleExpand = (id: number) => {
    setExpandedIssueId(expandedIssueId === id ? null : id);
  };

  const getIssueAction = (issue: Issue) => [
    {
      label: "Sửa phản hồi",
      icon: <Pencil className="h-4 w-4" />,
      onClick: () => {
        setEditingIssue(issue);
        setIsModalOpen(true);
      },
    },
    {
      label: "Xoá phản hồi",
      icon: <Trash className="h-4 w-4" />,
      onClick: () => handleDelete(issue.id),
      className: "text-red-600",
    },
  ];
  const getStatusStyle = (status: string) => {
    switch (status) {
      case "pending":
        return {
          bg: "bg-yellow-200",
          text: "text-yellow-800",
          label: "Chờ xử lý",
          icon: <Clock className="w-3 h-3" />,
        };
      case "inprogress":
        return {
          bg: "bg-blue-200",
          text: "text-blue-800",
          label: "Đang xử lý",
          icon: <Loader2 className="w-3 h-3 animate-spin" />,
        };
      case "resolved":
        return {
          bg: "bg-green-200",
          text: "text-green-800",
          label: "Đã xong",
          icon: <CheckCircle className="w-3 h-3" />,
        };
      case "expired":
        return {
          bg: "bg-red-200",
          text: "text-red-800",
          label: "Hết hạn",
          icon: <AlertTriangle className="w-3 h-3" />,
        };
      case "rejected":
        return {
          bg: "bg-red-200",
          text: "text-red-800",
          label: "Từ chối",
          icon: <AlertTriangle className="w-3 h-3" />,
        };
      default:
        return {
          bg: "bg-gray-200",
          text: "text-gray-800",
          label: status,
          icon: <div />,
        };
    }
  };

  return (
    <div className="space-y-4" ref={menuRef}>
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2 pb-1 no-scrollbar flex-1">
          {[
            "all",
            "pending",
            "inprogress",
            "resolved",
            "expired",
            "rejected",
          ].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors border
                     ${
                       statusFilter === st
                         ? "bg-green-600 text-white border-green-600"
                         : "bg-white text-gray-500 border-gray-200 hover:bg-gray-50"
                     }`}
            >
              {st === "all" ? "Tất cả" : getStatusStyle(st).label}
            </button>
          ))}
        </div>

        <button
          onClick={() => {
            setEditingIssue(null);
            setIsModalOpen(true);
          }}
          className="flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-2 rounded-2xl text-sm font-bold shadow-md hover:bg-green-700 transition active:scale-95"
        >
          <Plus className="w-4 h-4" /> Gửi phản ánh
        </button>
      </div>
      {/* Issue List */}
      {loading ? (
        <div className="text-center py-10">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-indigo-500" />
        </div>
      ) : issues.length === 0 ? (
        <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-gray-300">
          <MessageCircle className="w-10 h-10 text-gray-300 mx-auto mb-2" />
          <p className="text-gray-500">
            Bạn chưa gửi phản ánh nào hoặc bộ lọc không có phản ánh phù hợp.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {issues.map((issue) => {
            const statusStyle = getStatusStyle(issue.status);
            const isPending = issue.status === "pending";
            const isExpanded = expandedIssueId === issue.id;

            return (
              <div
                key={issue.id}
                className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow relative"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1 pr-8">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`px-2 py-1 rounded-xl text-[10px] font-bold uppercase tracking-wide ${statusStyle.bg} ${statusStyle.text} border border-transparent flex items-center gap-1`}
                      >
                        {statusStyle.icon} {statusStyle.label}
                      </span>
                      <span className="text-xs text-gray-600 font-medium px-2 py-0.5 bg-gray-50 rounded-xl border border-gray-200">
                        {getRequestTypesText(issue.type)}
                      </span>
                    </div>
                    <h4 className="font-bold text-gray-800 text-xl mt-3">
                      {issue.title}
                    </h4>
                  </div>

                  {/* ActionMenu */}
                  {isPending && <ActionMenu actions={getIssueAction(issue)} />}
                </div>

                {/* Content Truncated */}
                <div>
                  <p
                    className={`text-sm text-gray-600 mb-3 ${
                      isExpanded ? "" : "line-clamp-2"
                    }`}
                    onClick={() => toggleExpand(issue.id)}
                  >
                    {issue.content}
                  </p>
                </div>

                {/* Phản hồi */}
                {isExpanded && issue.response && (
                  <div className="mt-3 p-3 bg-indigo-50 rounded-xl border border-indigo-100 mb-3 animate-in fade-in slide-in-from-top-1 ">
                    <p className="text-xs text-indigo-800 font-medium mb-1 flex items-center gap-1">
                      Phản hồi từ <strong>{issue.handler.name}</strong>:
                      <p className="text-sm text-gray-700 italic">
                        "{issue.response}"
                      </p>
                    </p>
                    {issue.handleDate && (
                      <p className="text-[12px] text-gray-400 mt-2 text-right">
                        Xử lý ngày:{" "}
                        {new Date(issue.handleDate).toLocaleDateString("vi-VN")}
                      </p>
                    )}
                  </div>
                )}

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs text-gray-500">
                  <div className="flex items-center gap-3">
                    <span>
                      {new Date(issue.createdAt).toLocaleDateString("vi-VN")}
                    </span>
                    {issue.anonymous && (
                      <span>
                        <HatGlasses className="h-5 w-5 text-gray-900" />
                      </span>
                    )}
                  </div>

                  {/* Xem chi tiết */}
                  <button
                    onClick={() => toggleExpand(issue.id)}
                    className="text-sm text-gray-600 font-bold hover:underline mx-3"
                  >
                    {isExpanded ? "Thu gọn" : "Chi tiết"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {/* Modal */}
      {isModalOpen && (
        <RequestFormModal
          apartmentId={apartmentId}
          initialData={editingIssue}
          types={RequestTypes}
          onClose={() => setIsModalOpen(false)}
          onSubmit={editingIssue ? handleUpdate : handleCreate}
        />
      )}
    </div>
  );
};

export default ResidentRequestTab;
