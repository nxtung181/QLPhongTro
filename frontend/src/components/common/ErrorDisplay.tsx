// import React from "react";
// import { WifiOff, ServerCrash, AlertCircle } from "lucide-react";

// interface ErrorDisplayProps {
//   error: string | null | undefined;
//   onRetry: () => void;
// }

// const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ error, onRetry }) => {
//   let icon = <AlertCircle className="h-16 w-16 text-red-400" />;
//   let title = "Đã xảy ra lỗi";

//   const errorMessage = error || "Một lỗi không mong muốn đã xảy ra.";

//   if (errorMessage.includes("mạng") || errorMessage.includes("kết nối")) {
//     icon = <WifiOff className="h-16 w-16 text-gray-400" />;
//     title = "Lỗi kết nối mạng";
//   } else if (errorMessage.includes("Máy chủ") || errorMessage.includes("500")) {
//     icon = <ServerCrash className="h-16 w-16 text-red-500" />;
//     title = "Lỗi máy chủ";
//   }

//   return (
//     <div className="text-center p-10 flex flex-col items-center justify-center bg-gray-50 rounded-lg shadow-inner">
//       {icon}

//       <h3 className="mt-4 text-xl font-semibold text-gray-800">{title}</h3>

//       <p className="mt-2 text-gray-600 max-w-md">{errorMessage}</p>

//       <button
//         onClick={onRetry}
//         className="mt-6 py-2 px-5 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 transition shadow-md"
//       >
//         Thử lại
//       </button>
//     </div>
//   );
// };

// export default ErrorDisplay;
