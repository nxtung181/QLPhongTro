import React, { useEffect, useState, useMemo } from "react";
import { useAppSelector, useAppDispatch } from "../../hooks/hooks";
import {
  MessageSquareWarning,
  Search,
  Filter,
  Clock,
  HatGlasses,
  Edit,
  Calendar,
  User,
  Loader2,
  CheckCircle,
  AlertTriangle,
  ArrowUpDown,
} from "lucide-react";
import PageLayout from "../../components/layout/PageLayout";
import PageToolbar from "../../components/layout/PageToolBar";
import IssueResponseModal from "./components/IssueResponseModal";
import ActionMenu from "../../components/common/ActionMenu";

import {
  apiFetchIssuesForLandlord,
  apiUpdateIssueForLandlord,
} from "../../features/issue/issueApi";
import { fetchPendingCount } from "../../features/issue/issueSlice";

import type { Issue, ResponseIssue } from "../../features/issue/Issue";
import type { LoadingStatus } from "../../utils/type";
import { useToast } from "../../hooks/useToast";

const priorityMap: Record<string, number> = {
  pending: 1,
  inprogress: 2,
  expired: 3,
  rejected: 4,
  resolved: 5,
};

const IssuePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const toast = useToast();

  const { user } = useAppSelector((state) => state.user);
  const { selectedApartmentId, apartments } = useAppSelector(
    (state) => state.apartment
  );
  const selectedApartment = apartments.find(
    (a) => a.id === selectedApartmentId
  );

  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState<LoadingStatus>("idle");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<string>("newest");
  const [expandedIssueId, setExpandedIssueId] = useState<number | null>(null);

  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchIssuesData = async () => {
    if (!selectedApartmentId) return;

    setLoading("loading");
    try {
      const data = await apiFetchIssuesForLandlord(selectedApartmentId);
      setIssues(data);
      setLoading("succeeded");
    } catch (error) {
      console.error("Lỗi tải danh sách phản hồi:", error);
      setLoading("failed");
    }
  };

  useEffect(() => {
    fetchIssuesData();
  }, [selectedApartmentId]);

  const processedIssues = useMemo(() => {
    const result = issues.filter((issue) => {
      const matchStatus =
        statusFilter === "all" || issue.status === statusFilter;
      const q = searchTerm.toLowerCase();
      const title = issue.title?.toLowerCase() || "";
      const content = issue.content?.toLowerCase() || "";
      const matchSearch = title.includes(q) || content.includes(q);
      return matchStatus && matchSearch;
    });

    result.sort((a, b) => {
      switch (sortOrder) {
        case "newest":
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        case "oldest":
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        case "priority":
          if (priorityMap[a.status] !== priorityMap[b.status])
            return priorityMap[a.status] - priorityMap[b.status];
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        default:
          return 0;
      }
    });

    return result;
  }, [issues, statusFilter, searchTerm, sortOrder]);
  const handleOpenModal = (issue: Issue) => {
    setSelectedIssue(issue);
    setIsModalOpen(true);
  };

  const handleUpdate = async (id: number, data: ResponseIssue) => {
    try {
      await apiUpdateIssueForLandlord(id, data);

      fetchIssuesData();

s      if (selectedApartmentId) {
        dispatch(fetchPendingCount(selectedApartmentId));
      }

      toast.show("Đã phản hồi cho người dùng thành công.", "success");

      setIsModalOpen(false);
    } catch (error) {
      console.error("Failed to update issue", error);
      alert("Cập nhật thất bại. Vui lòng thử lại.");
    }
  };

  const toggleExpand = (id: number) => {
    setExpandedIssueId((prev) => (prev === id ? null : id));
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "pending":
        return {
          bg: "bg-yellow-100",
          text: "text-yellow-700",
          label: "Chờ xử lý",
          icon: <Clock className="w-3 h-3" />,
        };
      case "inprogress":
        return {
          bg: "bg-blue-100",
          text: "text-blue-700",
          label: "Đang xử lý",
          icon: <Loader2 className="w-3 h-3 animate-spin" />,
        };
      case "resolved":
        return {
          bg: "bg-green-100",
          text: "text-green-700",
          label: "Đã xong",
          icon: <CheckCircle className="w-3 h-3" />,
        };
      case "expired":
        return {
          bg: "bg-red-100",
          text: "text-red-700",
          label: "Hết hạn",
          icon: <AlertTriangle className="w-3 h-3" />,
        };
      case "rejected":
        return {
          bg: "bg-gray-100",
          text: "text-gray-600",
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

  const getRequestTypesText = (type: string) => {
    const map: Record<string, string> = {
      complaint: "Khiếu nại",
      request: "Yêu cầu",
      feedback: "Góp ý",
    };
    return map[type] || type;
  };

  const getIssueAction = (issue: Issue) => {
    return [
      {
        label: "Xử lý / Phản hồi",
        icon: <Edit className="w-4 h-4" />,
        onClick: () => handleOpenModal(issue),
      },
    ];
  };

  return (
    <PageLayout
      user={user}
      selectedApartment={selectedApartment}
      apartments={apartments}
      title="Phản hồi cư dân"
      pageIcon={MessageSquareWarning}
      loadingStatus={loading}
    >
      <PageToolbar>
        <div className="flex flex-col xl:flex-row gap-4 w-full">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <input
              type="text"
              placeholder="Tìm kiếm nội dung, tiêu đề..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
          </div>

          <div className="flex gap-4">
            {/* Filter Status */}
            <div className="relative w-full md:w-48">
              <select
                className="w-full appearance-none pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white cursor-pointer"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="pending">Chờ xử lý</option>
                <option value="inprogress">Đang xử lý</option>
                <option value="resolved">Đã hoàn thành</option>
                <option value="rejected">Đã từ chối</option>
                <option value="expired">Hết hạn</option>
              </select>
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
            </div>

            {/* Sort Order */}
            <div className="relative w-full md:w-48">
              <select
                className="w-full appearance-none pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white cursor-pointer"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="newest">Mới nhất</option>
                <option value="oldest">Cũ nhất</option>
                <option value="priority">Ưu tiên xử lý</option>
              </select>
              <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
            </div>
          </div>
        </div>
      </PageToolbar>

      {/* Content Grid */}
      <div className="mt-6">
        {processedIssues.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
            <MessageSquareWarning className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Không có phản hồi nào phù hợp.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {processedIssues.map((issue) => {
              const statusStyle = getStatusStyle(issue.status);
              const showActions = true;
              const isExpanded = expandedIssueId === issue.id;

              return (
                <div
                  key={issue.id}
                  className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all relative flex flex-col h-full"
                >
                  {/* Header Card */}
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1 pr-2">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide ${statusStyle.bg} ${statusStyle.text} flex items-center gap-1`}
                        >
                          {statusStyle.icon} {statusStyle.label}
                        </span>
                        <span className="text-[10px] text-gray-600 font-medium px-2 py-1 bg-gray-50 rounded-lg border border-gray-200 uppercase">
                          {getRequestTypesText(issue.type)}
                        </span>
                      </div>
                      <h4 className="font-bold text-gray-800 text-lg leading-tight line-clamp-2">
                        {issue.title}
                      </h4>
                      {/* Thêm thông tin người gửi */}
                      <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                        <User className="w-3 h-3" />
                        {issue.anonymous
                          ? "Ẩn danh"
                          : `Cư dân (ID: ${issue.sender.name})`}
                      </div>
                    </div>

                    {/* ActionMenu */}
                    {showActions && (
                      <ActionMenu actions={getIssueAction(issue)} />
                    )}
                  </div>

                  {/* Content Truncated */}
                  <div className="flex-1">
                    <p
                      className={`text-sm text-gray-600 mb-3 cursor-pointer ${
                        isExpanded ? "" : "line-clamp-3"
                      }`}
                      onClick={() => toggleExpand(issue.id)}
                    >
                      {issue.content}
                    </p>
                  </div>

                  {/* Phản hồi (Hiển thị khi mở rộng) */}
                  {isExpanded && issue.response && (
                    <div className="mt-2 p-3 bg-indigo-50 rounded-xl border border-indigo-100 mb-3 animate-in fade-in slide-in-from-top-1">
                      <p className="text-xs text-indigo-800 font-medium mb-1 flex items-center gap-1">
                        <MessageSquareWarning className="w-3 h-3" />
                        Phản hồi từ Admin:
                      </p>
                      <p className="text-sm text-gray-700 italic">
                        "{issue.response}"
                      </p>
                      {issue.handleDate && (
                        <p className="text-[10px] text-gray-400 mt-2 text-right">
                          Xử lý ngày:{" "}
                          {new Date(issue.handleDate).toLocaleDateString(
                            "vi-VN"
                          )}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-50 text-xs text-gray-400 mt-auto">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3 h-3" />
                      <span>
                        {new Date(issue.createdAt).toLocaleDateString("vi-VN")}
                      </span>
                      {issue.anonymous && (
                        <span title="Ẩn danh" className="ml-1">
                          <HatGlasses className="h-4 w-4 text-gray-400" />
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => toggleExpand(issue.id)}
                      className="text-indigo-600 font-semibold hover:underline"
                    >
                      {isExpanded ? "Thu gọn" : "Xem chi tiết"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && selectedIssue && (
        <IssueResponseModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          issue={selectedIssue}
          onConfirm={handleUpdate}
        />
      )}
    </PageLayout>
  );
};

export default IssuePage;
