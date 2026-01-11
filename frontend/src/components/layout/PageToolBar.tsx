import React from "react";

interface PageToolbarProps {
  children: React.ReactNode;
}

const PageToolbar: React.FC<PageToolbarProps> = ({ children }) => {
  return (
    <div className="mb-6 p-4 bg-white rounded-lg shadow-sm flex flex-col md:flex-row md:items-center gap-4">
      {children}
    </div>
  );
};

export default PageToolbar;
