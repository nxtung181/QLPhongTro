import React, { useState, useEffect, useRef } from "react";
import ReactDOM from "react-dom";
import { MoreHorizontal } from "lucide-react";

export interface ActionMenuItem {
  label: string;
  icon: React.ReactNode;
  onClick: (e: React.MouseEvent) => void;
  className?: string;
  disabled?: boolean;
  hover?: string;
}

interface ActionMenuProps {
  actions: ActionMenuItem[];
}

const ActionMenu: React.FC<ActionMenuProps> = ({ actions }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<{
    top: number | "auto";
    left: number;
    bottom: number | "auto";
  }>({ top: "auto", left: 0, bottom: "auto" });

  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const toggleMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOpen) {
      setIsOpen(false);
      return;
    }

    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const estimatedMenuHeight = actions.length * 36 + 8;
      const spaceBelow = viewportHeight - rect.bottom;
      const spaceAbove = rect.top;

      let newTop: number | "auto" = "auto";
      let newBottom: number | "auto" = "auto";
      const newLeft = rect.right;

      if (
        spaceBelow < estimatedMenuHeight &&
        spaceAbove > estimatedMenuHeight
      ) {
        newBottom = viewportHeight - rect.top + 5;
      } else {
        newTop = rect.bottom + 5;
      }

      setMenuPosition({ top: newTop, left: newLeft, bottom: newBottom });
      setIsOpen(true);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (buttonRef.current?.contains(event.target as Node)) return;
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleActionClick = (action: ActionMenuItem, e: React.MouseEvent) => {
    e.stopPropagation();
    action.onClick(e);
    setIsOpen(false);
  };

  const menuContent = (
    <div
      ref={menuRef}
      className="fixed z-50 w-56 origin-top-right bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none"
      style={{
        top: menuPosition.top !== "auto" ? `${menuPosition.top}px` : "auto",
        left: `${menuPosition.left}px`,
        bottom:
          menuPosition.bottom !== "auto" ? `${menuPosition.bottom}px` : "auto",
        transform: "translateX(-100%)",
      }}
    >
      <div className="py-1">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={(e) => handleActionClick(action, e)}
            disabled={action.disabled}
            className={`group relative flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900
               ${
                 action.disabled
                   ? "cursor-not-allowed opacity-50 text-gray-400"
                   : ""
               }
               ${action.className || ""}`}
          >
            {action.icon}
            <span className="ml-3">{action.label}</span>

            {action.hover && (
              <div
                className="pointer-events-none absolute right-full top-1/2 mr-2 -translate-y-1/2 w-max max-w-[200px] 
                              opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-50"
              >
                <div className="bg-gray-800 text-white text-xs rounded py-1 px-2 shadow-lg text-center">
                  {action.hover}
                </div>
                {/* Mũi tên nhỏ chỉ vào nút */}
                <div className="absolute top-1/2 right-[-4px] -mt-1 border-4 border-transparent border-l-gray-800"></div>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={toggleMenu}
        className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
      >
        <MoreHorizontal className="h-5 w-5" />
      </button>
      {isOpen &&
        ReactDOM.createPortal(
          menuContent,
          document.getElementById("portal-root")!
        )}
    </div>
  );
};

export default ActionMenu;
