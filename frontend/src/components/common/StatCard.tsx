import React from "react";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  icon: LucideIcon;
  colorClass: string;
  bgClass: string;
  children: React.ReactNode;
  isWarning?: boolean;
  onClick?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  icon: Icon,
  colorClass,
  bgClass,
  children,
  isWarning = false,
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`
        bg-white p-4 rounded-xl border shadow-sm flex flex-col justify-between h-full transition-all duration-200
        ${isWarning ? "border-orange-200 bg-orange-50/10" : "border-gray-100"}
        ${
          onClick
            ? "cursor-pointer hover:shadow-md hover:-translate-y-0.5"
            : "hover:shadow-md"
        }
      `}
    >
      <div className="flex justify-between items-start mb-3">
        <p
          className="text-sm font-medium text-gray-500 line-clamp-1"
          title={title}
        >
          {title}
        </p>
        <div className={`p-2 rounded-lg ${bgClass}`}>
          <Icon className={`w-5 h-5 ${colorClass}`} />
        </div>
      </div>

      <div className="mt-auto">{children}</div>
    </div>
  );
};

export default StatCard;
