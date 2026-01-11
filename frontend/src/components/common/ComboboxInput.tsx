import React, { useState, Fragment } from "react";
import { Combobox, Transition } from "@headlessui/react";
import { ChevronsUpDown, Check, AlertCircle } from "lucide-react";

interface BaseItem {
  id: number;
  [key: string]: any;
}

interface ComboboxInputProps<T extends BaseItem> {
  label: string;
  value: T | null;
  onChange: (value: T) => void;
  options: T[]; 
  displayValue: (item: T) => string;

  renderOption?: (item: T) => React.ReactNode;

  placeholder?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  disabledReason?: string;
}

const ComboboxInput = <T extends BaseItem>({
  label,
  value,
  onChange,
  options,
  displayValue,
  renderOption,
  placeholder = "Chọn...",
  error,
  required = false,
  disabled = false,
  className = "",
  disabledReason,
}: ComboboxInputProps<T>) => {
  const [query, setQuery] = useState("");

  const filteredOptions =
    query === ""
      ? options
      : options.filter((item) =>
          displayValue(item)
            .toLowerCase()
            .replace(/\s+/g, "")
            .includes(query.toLowerCase().replace(/\s+/g, ""))
        );

  return (
    <div className={`mb-3 ${className}`}>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>

      <Combobox
        value={value}
        onChange={onChange}
        disabled={disabled}
        by={(a: T, b: T) => a?.id === b?.id}
      >
        <div className="relative mt-1">
          <div
            className={`relative w-full cursor-default overflow-hidden rounded-lg bg-white text-left border focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-opacity-75 focus-visible:ring-offset-2 focus-visible:ring-offset-teal-300 sm:text-sm ${
              error
                ? "border-red-500"
                : "border-gray-300 focus-within:border-green-500 focus-within:ring-1 focus-within:ring-green-500"
            } ${disabled ? "bg-gray-100 cursor-not-allowed opacity-75" : ""}`}
          >
            <Combobox.Input
              autoComplete="off"
              className={`w-full border-none py-2.5 pl-3 pr-10 text-sm leading-5 text-gray-900 focus:ring-0 ${
                disabled ? "bg-gray-100 cursor-not-allowed" : ""
              }`}
              displayValue={(item: T) => (item ? displayValue(item) : "")}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={placeholder}
              onClick={(e: any) => {
                if (!disabled)
                  e.target.parentElement?.querySelector("button")?.click();
              }}
            />
            <Combobox.Button className="absolute inset-y-0 right-0 flex items-center pr-2">
              <ChevronsUpDown
                className="h-5 w-5 text-gray-400"
                aria-hidden="true"
              />
            </Combobox.Button>
          </div>

          <Transition
            as={Fragment}
            leave="transition ease-in duration-100"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
            afterLeave={() => setQuery("")}
          >
            <Combobox.Options className="absolute mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm z-50">
              {filteredOptions.length === 0 && query !== "" ? (
                <div className="relative cursor-default select-none py-2 px-4 text-gray-700">
                  Không tìm thấy kết quả.
                </div>
              ) : options.length === 0 ? (
                <div className="relative cursor-default select-none py-2 px-4 text-gray-500 italic text-center">
                  Danh sách trống
                </div>
              ) : (
                filteredOptions.map((item) => (
                  <Combobox.Option
                    key={item.id}
                    className={({ active }) =>
                      `relative cursor-default select-none py-2 pl-10 pr-4 ${
                        active ? "bg-green-600 text-white" : "text-gray-900"
                      }`
                    }
                    value={item}
                  >
                    {({ selected, active }) => (
                      <>
                        <span
                          className={`block truncate ${
                            selected ? "font-medium" : "font-normal"
                          }`}
                        >
                          {renderOption
                            ? renderOption(item)
                            : displayValue(item)}
                        </span>
                        {selected ? (
                          <span
                            className={`absolute inset-y-0 left-0 flex items-center pl-3 ${
                              active ? "text-white" : "text-green-600"
                            }`}
                          >
                            <Check className="h-5 w-5" aria-hidden="true" />
                          </span>
                        ) : null}
                      </>
                    )}
                  </Combobox.Option>
                ))
              )}
            </Combobox.Options>
          </Transition>
        </div>
      </Combobox>

      {error && (
        <p className="mt-1 text-xs text-red-500 animate-pulse flex items-center gap-1">
          <AlertCircle className="w-3 h-3" /> {error}
        </p>
      )}
      
      {disabled && (
        <p className="mt-1 text-xs text-yellow-500  flex items-center gap-1">
          <AlertCircle className="w-3 h-3" /> {disabledReason}
        </p>
      )}
    </div>
  );
};

export default ComboboxInput;
