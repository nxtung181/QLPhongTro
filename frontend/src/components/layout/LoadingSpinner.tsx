import React from "react";
import { Loader2 } from "lucide-react";

interface LoadingSpinnerProps {
  text?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  text = "Đang tải dữ liệu...",
}) => {
  return (
    <div className="flex flex-col justify-center items-center text-center p-10">
      <Loader2 className="h-10 w-10 text-green-600 animate-spin" />

      <p className="mt-4 text-lg font-medium text-gray-700">{text}</p>
    </div>
  );
};

export default LoadingSpinner;
