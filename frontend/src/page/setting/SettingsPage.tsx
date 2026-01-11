import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Settings, FileText, Shield, UserCog, ArrowLeft } from "lucide-react";

import ContractTemplateConfig from "./components/ContractTemplateConfig";
import UserProfileSettings from "./components/UserProfileSettings";
import ChangePasswordSettings from "./components/ChangePasswordSettings";

const TABS = [
  { id: "general", label: "Thông tin chung", icon: <UserCog size={18} /> },
  { id: "contract", label: "Mẫu hợp đồng", icon: <FileText size={18} /> },
  { id: "security", label: "Đổi mật khẩu", icon: <Shield size={18} /> },
];

const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("general");

  const handleGoBack = () => {
    navigate("/admin/apartments");
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen pb-20">
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            <Settings className="text-gray-600" /> Cài đặt hệ thống
          </h1>
          <p className="text-gray-500 mt-1">
            Quản lý thông tin cá nhân và cấu hình ứng dụng.
          </p>
        </div>

        <button
          onClick={handleGoBack}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition shadow-sm font-medium"
        >
          <ArrowLeft size={18} />
          Trở về Dashboard
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-1.5 flex gap-2 w-full md:w-fit mb-6 overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap
              ${
                activeTab === tab.id
                  ? "bg-green-50 text-green-700 shadow-sm"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
        {activeTab === "general" && <UserProfileSettings />}
        {activeTab === "contract" && <ContractTemplateConfig />}
        {activeTab === "security" && <ChangePasswordSettings />}
      </div>
    </div>
  );
};

export default SettingsPage;
