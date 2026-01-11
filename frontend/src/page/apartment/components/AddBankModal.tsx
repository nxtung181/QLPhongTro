import React, { useEffect, useState } from "react";
import { CreditCard } from "lucide-react";
import {
    apiGetBankOwnerName,
    apiGetListBank,
} from "../../../features/apartment/apartmentApi";
import type { Apartment, UpdateApartmentBank } from "../../../features/apartment/Apartment";
import { useToast } from "../../../hooks/useToast";

interface BankOption {
    id: number;
    name: string;
    shortName: string;
    bin: string;
}

interface AddBankModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: UpdateApartmentBank) => Promise<void>;
    apartment: Apartment;
}

const AddBankModal: React.FC<AddBankModalProps> = ({
    isOpen,
    onClose,
    onSave,
    apartment
}) => {
    const [formData, setFormData] = useState<UpdateApartmentBank>({
        id: apartment.id,
        bankName: apartment.bankName ?? '',
        bankShortName: apartment.bankShortName ?? '',
        bankBin: apartment.bankBin ?? '',
        bankAccountNumber: apartment.bankAccountNumber ?? '',
        bankOwnerName: apartment.bankOwnerName ?? '',
        isActiveBank: true,
    });
    const [bankList, setBankList] = useState<BankOption[]>([]);
    const [loadingBanks, setLoadingBanks] = useState(false);
    const [isCheckingAccount, setIsCheckingAccount] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);


    useEffect(() => {
        if (!isOpen) return;

        const fetchBanks = async () => {
            setLoadingBanks(true);
            try {
                setBankList(await apiGetListBank());
            } finally {
                setLoadingBanks(false);
            }
        };

        fetchBanks();
    }, [isOpen]);

    const checkBankAccount = async (bin: string, accountNumber: string) => {
        if (!bin || !accountNumber) return;

        try {
            setIsCheckingAccount(true);
            setFormData((prev) => ({
                ...prev,
                bankOwnerName: ''
            }));
            const ownerName = await apiGetBankOwnerName(bin, accountNumber);
            setFormData((prev) => ({
                ...prev,
                bankOwnerName: ownerName
            }));
        } catch (error) {
            console.log(error);
        } finally {
            setIsCheckingAccount(false);
        }
    };

    const handleBankChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const bankBin = e.target.value;
        const bank = bankList.find((b) => b.bin === bankBin);
        if (!bank) return;

        setFormData((prev) => ({
            ...prev,
            bankShortName: bank.shortName,
            bankName: bank.name,
            bankBin: bank.bin
        }));

        if (formData.bankAccountNumber) {
            checkBankAccount(formData.bankBin, formData.bankAccountNumber);
        }
    };

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.bankName) {
            newErrors.bankName = "Vui lòng chọn ngân hàng";
        }

        if (!formData.bankAccountNumber) {
            newErrors.bankAccountNumber = "Vui lòng nhập số tài khoản";
        }

        if (!formData.bankOwnerName) {
            newErrors.bankOwnerName = "Không lấy được tên chủ tài khoản";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = async () => {
        if (!validateForm()) return;

        try {
            setIsSubmitting(true);
            await onSave(formData);
            onClose();
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl animate-scaleIn">
                <div className="flex justify-between items-center border-b px-6 py-4 bg-gray-50 rounded-t-2xl">
                    <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                        <CreditCard size={18} /> Thông tin thanh toán
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-200 rounded-full"
                    >
                        ✕
                    </button>
                </div>

                <div className="p-6">
                    <section className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                        <h4 className="text-sm font-bold text-blue-700 uppercase mb-3 flex items-center gap-2">
                            <CreditCard size={16} /> Thông tin ngân hàng
                        </h4>

                        <div className="mb-5">
                            <label className="block text-m font-medium mb-1">
                                Ngân hàng thụ hưởng<span className="text-red-500 ml-1">(*)</span>
                            </label>
                            <select
                                value={formData.bankBin}
                                onChange={handleBankChange}
                                disabled={loadingBanks}
                                required
                                className="w-full px-3 py-2 border rounded-md bg-white"
                            >
                                <option value="">
                                    {loadingBanks ? "Đang tải ngân hàng..." : "Chọn ngân hàng"}
                                </option>
                                {bankList.map((b) => (
                                    <option key={b.id} value={b.bin}>
                                        {b.shortName} ({b.name})
                                    </option>
                                ))}
                            </select>
                            {errors.bankName && (
                                <p className="text-sm text-red-500 mt-1">{errors.bankName}</p>
                            )}
                        </div>

                        <div className="mb-5">
                            <label className="block text-m font-medium">
                                Số tài khoản<span className="text-red-500 ml-1">(*)</span>
                            </label>
                            <input
                                name="bankAccountNumber"
                                value={formData.bankAccountNumber}
                                disabled={isCheckingAccount}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        bankAccountNumber: e.target.value,
                                    })
                                }
                                onBlur={() =>
                                    checkBankAccount(
                                        formData.bankBin,
                                        formData.bankAccountNumber
                                    )
                                }
                                className="w-full px-3 py-2 border rounded-md bg-white"
                            />
                            {errors.bankAccountNumber && (
                                <p className="text-sm text-red-500 mt-1">{errors.bankAccountNumber}</p>
                            )}
                        </div>
                        <div className="mb-5">
                            <label className="block text-m font-medium">
                                Tên chủ tài khoản<span className="text-red-500 ml-1">(*)</span>
                            </label>
                            <input
                                name="bankOwnerName"
                                value={isCheckingAccount ? '' : formData.bankOwnerName}
                                placeholder={isCheckingAccount ? "Đang lấy dữ liệu..." : ""}
                                disabled={isCheckingAccount}
                                readOnly
                                className="w-full px-3 py-2 border rounded-md bg-gray"
                            />
                            {errors.bankOwnerName && (
                                <p className="text-sm text-red-500 mt-1">{errors.bankOwnerName}</p>
                            )}
                        </div>
                        <div className="flex items-center mb-5 gap-6">
                            <label className="text-m font-medium whitespace-nowrap">
                                Kích hoạt
                            </label>

                            <div className="flex items-center gap-6">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="isActiveBank"
                                        checked={formData.isActiveBank === true}
                                        onChange={() =>
                                            setFormData((prev) => ({ ...prev, isActiveBank: true }))
                                        }
                                        className="accent-green-600"
                                    />
                                    <span className="text-sm">Có</span>
                                </label>

                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="isActiveBank"
                                        checked={formData.isActiveBank === false}
                                        onChange={() =>
                                            setFormData((prev) => ({ ...prev, isActiveBank: false }))
                                        }
                                        className="accent-red-600"
                                    />
                                    <span className="text-sm">Không</span>
                                </label>
                            </div>
                        </div>

                    </section>

                    <div className="flex justify-end gap-3 pt-4 mt-4 border-t">
                        <button
                            onClick={onClose}
                            className=" px-4 py-2 rounded-lg border border-red-500 text-red-600 bg-white hover:bg-red-50 transition hover:text-red-700"
                        >
                            Hủy
                        </button>

                        <button
                            disabled={isSubmitting || loadingBanks || isCheckingAccount}
                            onClick={handleSave}
                            className=" px-4 py-2 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 active:scale-95 transition"
                        >
                            Lưu
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AddBankModal;
