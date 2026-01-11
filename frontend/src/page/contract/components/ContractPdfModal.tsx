import React, { useEffect, useState } from "react";
import { X, Download, FileText, Loader2 } from "lucide-react";
import { base64ToBlob } from "../../../utils/fileUtils";

interface ContractPdfModalProps {
  isOpen: boolean;
  onClose: () => void;
  base64Data: string | null;
  fileName?: string;
}

const ContractPdfModal: React.FC<ContractPdfModalProps> = ({
  isOpen,
  onClose,
  base64Data,
  fileName = "hop-dong.pdf",
}) => {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setPdfUrl(null);
      return;
    }

    if (base64Data) {
      setIsProcessing(true);
      try {
        const blob = base64ToBlob(base64Data, "application/pdf");

        const url = URL.createObjectURL(blob);
        setPdfUrl(url);
      } catch (error) {
        console.error("Lỗi convert PDF:", error);
      } finally {
        setIsProcessing(false);
      }

      return () => {
        if (pdfUrl) URL.revokeObjectURL(pdfUrl);
      };
    } else {
      setPdfUrl(null);
    }
  }, [base64Data, isOpen]);

  if (!isOpen) return null;

  const isLoading = !base64Data || isProcessing || !pdfUrl;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden border border-gray-100">
        {/* --- HEADER --- */}
        <div className="flex justify-between items-center px-6 py-4 border-b bg-gray-50/80 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg text-green-600">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-gray-800 text-lg">
                Xem chi tiết Hợp đồng
              </h3>
              {isLoading && (
                <p className="text-xs text-gray-500 animate-pulse">
                  Đang đồng bộ dữ liệu...
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Nút Download - Chỉ hiện khi đã có file */}
            {!isLoading && pdfUrl && (
              <a
                href={pdfUrl}
                download={fileName}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
                title="Tải xuống máy"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Tải về</span>
              </a>
            )}

            {/* Nút Đóng */}
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-200 text-gray-500 hover:text-gray-800 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-gray-100 relative w-full h-full flex flex-col">
          {isLoading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-10 h-10 text-green-600 animate-spin" />
              <p className="text-gray-500 font-medium">
                Đang tải bản xem trước...
              </p>
            </div>
          ) : (
            <iframe
              src={`${pdfUrl}#toolbar=0&navpanes=0&scrollbar=0`}
              className="w-full h-full border-0"
              title="PDF Viewer"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ContractPdfModal;
