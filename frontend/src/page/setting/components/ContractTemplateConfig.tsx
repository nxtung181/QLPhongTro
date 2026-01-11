import React, { useState, useEffect } from "react";
import {
  Bot,
  Save,
  Play,
  LayoutTemplate,
  History,
  Loader2,
  FileEdit,
  Trash2,
  Plus,
  CheckCircle,
  Check,       
} from "lucide-react";
import { useToast } from "../../../hooks/useToast";

import {
  apiFetchTemplates,
  apiPreviewTemplate,
  apiSaveTemplate,
  apiUpdateTemplate,
  apiDeleteTemplate,
  apiSetActiveTemplate,
  type ContractTemplate,
} from "../../../features/contract-template/contractTemplateApi";

import ContractEditor from "./ContractEditor";

const ContractTemplateConfig: React.FC = () => {
  const toast = useToast();

  const [templates, setTemplates] = useState<ContractTemplate[]>([]);
  const [loadingList, setLoadingList] = useState(false);

  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isReadonly, setIsReadonly] = useState(false);
  const [isCloneMode, setIsCloneMode] = useState(false);

  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null);
  const [currentContent, setCurrentContent] = useState<string | null>(null);
  const [currentName, setCurrentName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [currentFieldConfig, setCurrentFieldConfig] = useState<Record<string, string> | undefined>();

  const isCurrentActive = templates.find(t => t.id === selectedTemplateId)?.isActive;

  const fetchList = async () => {
    setLoadingList(true);
    try {
      const data = await apiFetchTemplates();
      setTemplates(data);
    } catch (error) {
      console.error(error);
      toast.show("Lỗi tải danh sách mẫu", "error");
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchList();
  }, []);


  const handleCreateNew = () => {
    setSelectedTemplateId(null);
    setCurrentName("");
    setCurrentContent("");
    setCurrentFieldConfig(undefined);
    setPrompt("");
    setIsReadonly(false); 
  };

  const handleSelectTemplate = (tpl: ContractTemplate) => {
    setSelectedTemplateId(tpl.id);
    setCurrentContent(tpl.content);
    setCurrentName(tpl.name);
    setCurrentFieldConfig(tpl.fieldConfig || undefined);
    
    if (tpl.isSystem) {
      setIsReadonly(true);
      setIsCloneMode(false);
    } else {
      setIsReadonly(false);
      setIsCloneMode(false);
    }
  };

  const handleSetActive = async () => {
    if (!selectedTemplateId) return;
    
    try {
      await apiSetActiveTemplate(selectedTemplateId);
      
      setTemplates((prev) => 
        prev.map((t) => ({
          ...t,
          isActive: t.id === selectedTemplateId 
        }))
      );

      toast.show(`Đã chọn "${currentName}" làm mẫu hợp đồng mặc định`, "success");
    } catch (error) {
      console.error(error);
      toast.show("Lỗi khi thiết lập mẫu mặc định", "error");
      fetchList();
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.show("Vui lòng nhập mô tả hợp đồng", "error");
      return;
    }
    setIsGenerating(true);
    try {
      const data = await apiPreviewTemplate(prompt);
      setCurrentContent(data.html);
      setCurrentFieldConfig(data.fieldConfig);
      if (!selectedTemplateId) {
        setCurrentName(`Mẫu AI (${new Date().toLocaleTimeString()})`);
      }
      toast.show("Đã tạo mẫu thành công! Bạn có thể chỉnh sửa ngay.", "success");
    } catch (error) {
      console.error(error);
      toast.show("Lỗi khi tạo mẫu từ AI", "error");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!currentName.trim() || !currentContent?.trim()) {
      toast.show("Tên và nội dung không được để trống", "error");
      return;
    }
    setIsSaving(true);
    try {
      const payload = {
        name: currentName,
        content: currentContent,
        fieldConfig: currentFieldConfig,
      };

      if (selectedTemplateId) {
        await apiUpdateTemplate(selectedTemplateId, payload);
        toast.show("Cập nhật mẫu thành công!", "success");
      } else {
        await apiSaveTemplate(payload);
        toast.show("Lưu mẫu mới thành công!", "success");
        handleCreateNew();
      }
      fetchList();
    } catch (error) {
      console.error(error);
      toast.show("Lỗi khi lưu mẫu", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent, tpl: ContractTemplate) => {
    e.stopPropagation();
    if (tpl.isActive) {
        toast.show("Không thể xoá mẫu đang được sử dụng (Active)", "error");
        return;
    }
    if (!window.confirm(`Bạn có chắc muốn xoá mẫu "${tpl.name}" không?`)) return;

    try {
      await apiDeleteTemplate(tpl.id);
      toast.show("Đã xoá mẫu thành công", "success");
      if (selectedTemplateId === tpl.id) handleCreateNew();
      fetchList();
    } catch (error) {
      console.error(error);
      toast.show("Lỗi khi xoá mẫu", "error");
    }
  };

  const handleCloneTemplate = () => {
    setSelectedTemplateId(null);
    setCurrentName(currentName + " (Bản sao)");
    setIsReadonly(false);
    setIsCloneMode(true);
    toast.show("Đã tạo bản sao, bạn có thể chỉnh sửa", "success");
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)]">
      <div className="w-full lg:w-1/3 flex flex-col gap-6 h-full overflow-hidden">
        <div className="bg-gradient-to-br from-indigo-50 to-white p-5 rounded-xl border border-indigo-100 shadow-sm shrink-0">
           <div className="flex items-center gap-2 mb-3 text-indigo-700">
            <Bot size={20} />
            <h3 className="font-bold">Tạo mẫu tự động (AI)</h3>
          </div>
          <textarea
            className="w-full p-3 text-sm border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none mb-3 bg-white"
            rows={3}
            placeholder="VD: Tạo hợp đồng thuê trọ 6 tháng, cọc 1 tháng, điện 4k/số..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-2.5 rounded-lg hover:bg-indigo-700 transition font-medium text-sm disabled:opacity-70"
          >
            {isGenerating ? <Loader2 className="animate-spin" size={16} /> : <Play size={16} />}
            {isGenerating ? "Đang tạo..." : "Tạo mẫu ngay"}
          </button>
        </div>

        <div className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
            <div className="flex items-center gap-2 text-gray-700">
              <History size={18} />
              <h3 className="font-bold">Danh sách mẫu</h3>
            </div>
            <button onClick={handleCreateNew} className="text-xs flex items-center gap-1 bg-white border border-gray-200 px-2 py-1 rounded hover:bg-gray-50 text-gray-600">
              <Plus size={14} /> Mới
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
            {loadingList ? (
              <p className="text-center text-gray-400 py-4">Đang tải...</p>
            ) : templates.length === 0 ? (
              <p className="text-center text-gray-400 py-4 text-sm">Chưa có mẫu nào.</p>
            ) : (
              templates.map((tpl) => (
                <div
                  key={tpl.id}
                  onClick={() => handleSelectTemplate(tpl)}
                  className={`w-full text-left p-3 rounded-lg border transition group cursor-pointer flex justify-between items-center ${
                    selectedTemplateId === tpl.id
                      ? "bg-green-50 border-green-200"
                      : "bg-white border-transparent hover:bg-gray-50 hover:border-gray-200"
                  }`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                        <h4 className={`text-sm font-semibold ${selectedTemplateId === tpl.id ? "text-green-800" : "text-gray-800"}`}>
                        {tpl.name}
                        </h4>
                        {tpl.isActive && (
                            <span className="text-[10px] flex items-center gap-1 bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full font-bold border border-green-200">
                                <CheckCircle size={10} /> Đang dùng
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-gray-500">
                        {new Date(tpl.updatedAt).toLocaleDateString("vi-VN")}
                      </span>
                      {tpl.isSystem && (
                        <span className="text-[10px] bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded">System</span>
                      )}
                    </div>
                  </div>

                  {!tpl.isSystem && (
                    <button
                      onClick={(e) => handleDelete(e, tpl)}
                      className={`p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 transition ${
                        selectedTemplateId === tpl.id ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                      }`}
                      title="Xoá mẫu"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="w-full lg:w-2/3 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col h-full overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <div className="flex items-center gap-3 flex-1">
            <LayoutTemplate className="text-gray-500" size={20} />
            <input
              type="text"
              className="bg-transparent font-bold text-gray-800 focus:outline-none focus:bg-white focus:ring-1 focus:ring-indigo-300 px-2 rounded w-full max-w-sm transition-all"
              value={currentName}
              onChange={(e) => setCurrentName(e.target.value)}
              placeholder="Đặt tên cho mẫu hợp đồng..."
            />
          </div>

          <div className="flex gap-2">
            {selectedTemplateId && !isCurrentActive && (
                 <button
                 onClick={handleSetActive}
                 className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 text-sm font-medium transition"
                 title="Sử dụng mẫu này làm mặc định khi tạo hợp đồng"
               >
                 <CheckCircle size={16} className="text-green-600"/>
                 <span className="hidden sm:inline">Chọn dùng mẫu này</span>
               </button>
            )}
             
             {selectedTemplateId && isCurrentActive && (
                 <div className="flex items-center gap-2 px-3 py-2 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm font-medium cursor-default">
                    <CheckCircle size={16} />
                    <span className="hidden sm:inline">Đang áp dụng</span>
                 </div>
             )}

            {isReadonly && (
              <button
                onClick={handleCloneTemplate}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm"
              >
                <Plus size={16} /> Bản sao
              </button>
            )}

            {!isReadonly && (
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium text-sm shadow-sm"
              >
                {isSaving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                {selectedTemplateId ? "Cập nhật" : "Lưu mới"}
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-hidden relative bg-gray-100">
          {currentContent !== null ? (
            <ContractEditor
              value={currentContent}
              onChange={(newContent) => setCurrentContent(newContent)}
              readOnly={isReadonly}
            />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
              <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mb-4">
                <FileEdit size={32} className="text-gray-400" />
              </div>
              <p className="font-medium">Chưa có nội dung</p>
              <button onClick={handleCreateNew} className="mt-4 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg text-sm font-medium hover:bg-indigo-100 transition">
                Bắt đầu soạn thảo
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContractTemplateConfig;