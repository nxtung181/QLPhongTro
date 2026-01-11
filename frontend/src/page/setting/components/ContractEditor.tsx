import React, { useRef, useMemo } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import { Plus } from "lucide-react";

const SYSTEM_VARIABLES = [
  { label: "Mã số hợp đồng", value: "{{contractNumber}}" },
  { label: "Ngày tạo hợp đồng (dd)", value: "{{createDateDay}}" },
  { label: "Tháng tạo hợp đồng (mm)", value: "{{createDateMonth}}" },
  { label: "Năm tạo hợp đồng (yyyy)", value: "{{createDateYear}}" },

  { label: "Họ tên chủ nhà (Bên A)", value: "{{landlordName}}" },
  { label: "Số điện thoại chủ nhà", value: "{{landlordPhone}}" },
  { label: "CCCD/CMND chủ nhà", value: "{{landlordIdentity}}" },
  { label: "Ngày cấp CCCD chủ nhà", value: "{{landlordIssueDate}}" },
  { label: "Nơi cấp CCCD chủ nhà", value: "{{landlordIssuePlace}}" },
  { label: "Số tài khoản ngân hàng chủ nhà", value: "{{landlordBankNumber}}" },
  { label: "Tên ngân hàng chủ nhà", value: "{{landlordBankName}}" },

  { label: "Họ tên người thuê (Bên B)", value: "{{tenantName}}" },
  { label: "Số điện thoại người thuê", value: "{{tenantPhone}}" },
  { label: "CCCD/CMND người thuê", value: "{{tenantIdentity}}" },
  { label: "Ngày sinh người thuê", value: "{{tenantBirthDate}}" },
  {
    label: "Hộ khẩu thường trú người thuê",
    value: "{{tenantPermanentAddress}}",
  },
  { label: "Ngày cấp CCCD người thuê", value: "{{tenantIssueDate}}" },
  { label: "Nơi cấp CCCD người thuê", value: "{{tenantIssuePlace}}" },

  { label: "Địa chỉ tòa nhà / căn hộ", value: "{{apartmentAddress}}" },
  { label: "Tên phòng / Số phòng", value: "{{roomName}}" },
  { label: "Diện tích phòng (m²)", value: "{{roomArea}}" },
  { label: "Số người ở tối đa", value: "{{maxOccupancy}}" },

  { label: "Ngày bắt đầu thuê", value: "{{startDate}}" },
  { label: "Ngày kết thúc thuê", value: "{{endDate}}" },
  { label: "Thời hạn thuê (tháng)", value: "{{rentPeriod}}" },
  { label: "Loại hợp đồng", value: "{{contractType}}" },

  { label: "Giá thuê phòng (số)", value: "{{rentalPrice}}" },
  { label: "Giá thuê phòng (bằng chữ)", value: "{{rentalPriceWords}}" },
  { label: "Chu kỳ thanh toán", value: "{{paymentPeriod}}" },
  { label: "Tiền đặt cọc (số)", value: "{{deposit}}" },
  { label: "Tiền đặt cọc (bằng chữ)", value: "{{depositWords}}" },

  { label: "Danh sách dịch vụ", value: "{{services}}" },
];

interface Props {
  value: string;
  onChange: (content: string) => void;
  readOnly?: boolean;
}

const ContractEditor: React.FC<Props> = ({ value, onChange, readOnly }) => {
  const quillRef = useRef<ReactQuill>(null);

  const modules = useMemo(
    () => ({
      toolbar: {
        container: [
          [{ header: [1, 2, 3, false] }],
          ["bold", "italic", "underline", "strike"], 
          [{ align: [] }],
          [{ list: "ordered" }, { list: "bullet" }], 
          [{ indent: "-1" }, { indent: "+1" }], 
          [{ color: [] }, { background: [] }], 
          ["clean"],
        ],
      },
    }),
    []
  );

  const formats = [
    "header",
    "bold",
    "italic",
    "underline",
    "strike",
    "align",
    "list",
    "bullet",
    "indent",
    "color",
    "background",
  ];

  const insertVariable = (variable: string) => {
    if (quillRef.current) {
      const editor = quillRef.current.getEditor();
      const cursorPosition = editor.getSelection(); 

      if (cursorPosition) {
        editor.insertText(cursorPosition.index, variable);
        editor.setSelection(cursorPosition.index + variable.length);
      } else {
        const length = editor.getLength();
        editor.insertText(length, variable);
      }
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-4 h-full bg-gray-100 p-4">
      <div className="w-full md:w-64 flex-shrink-0 bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex flex-col h-fit md:h-full overflow-hidden">
        <h4 className="font-bold text-gray-700 mb-3 text-sm uppercase flex items-center gap-2">
          <Plus size={16} className="text-green-600" />
          Chèn dữ liệu động
        </h4>
        <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
          {SYSTEM_VARIABLES.map((item) => (
            <button
              disabled={readOnly}
              onClick={() => insertVariable(item.value)}
              className={`w-full text-left px-3 py-2 text-xs font-medium text-gray-700 bg-gray-50 hover:bg-green-50 hover:text-green-700 hover:border-green-200 border border-transparent rounded-lg transition-all group flex justify-between items-center

    ${
      readOnly
        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
        : "bg-gray-50 hover:bg-green-50 hover:text-green-700"
    }
  `}
            >
              {item.label}
              <span className="text-[10px] text-gray-400 font-mono group-hover:text-green-500">
                {item.value}
              </span>
            </button>
          ))}
        </div>
        <div className="mt-3 pt-3 border-t border-gray-100 text-[10px] text-gray-400 italic">
          * Click để chèn vào vị trí con trỏ
        </div>
      </div>

      <div className="flex-1 overflow-y-auto flex justify-center custom-scrollbar pb-10">
        <div className="w-[21cm] min-h-[29.7cm] bg-white shadow-lg mx-auto">
          <ReactQuill
            ref={quillRef}
            theme="snow"
            value={value}
            onChange={readOnly ? () => {} : onChange}
            readOnly={readOnly}
            modules={readOnly ? { toolbar: false } : modules}
            formats={formats}
            className="h-full contract-quill"
          />
        </div>
      </div>

      <style>{`
        /* Ẩn border mặc định của Quill container */
        .contract-quill .ql-container {
          border: none !important;
          font-family: 'Times New Roman', serif !important;
          font-size: 13pt !important; /* Cỡ chữ chuẩn hợp đồng */
        }
        
        /* Toolbar dính lên trên cùng khi cuộn */
        .contract-quill .ql-toolbar {
          position: sticky;
          top: 0;
          z-index: 50;
          background: #f9fafb;
          border: none !important;
          border-bottom: 1px solid #e5e7eb !important;
          padding: 12px !important;
        }

        /* Vùng soạn thảo (Editor) */
        .contract-quill .ql-editor {
          min-height: 29.7cm; /* Chiều cao A4 */
          padding: 2.5cm 2cm !important; /* Lề chuẩn văn bản hành chính */
          line-height: 1.6; /* Giãn dòng chuẩn */
        }

        /* Placeholder khi chưa nhập gì */
        .contract-quill .ql-editor.ql-blank::before {
          font-style: italic;
          color: #9ca3af;
          left: 2cm; 
        }

        /* Scrollbar tùy chỉnh cho đẹp */
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #d1d5db;
          border-radius: 20px;
        }
      `}</style>
    </div>
  );
};

export default ContractEditor;
