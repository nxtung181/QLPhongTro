import type { User } from "../../features/user/User";
import type { Apartment } from "../../features/apartment/Apartment";
import type { LoadingStatus } from "../../utils/type";
import Sidebar from "./Sidebar";
import Header from "./Header";
import HelpButton from "./HelpButton";
import LoadingSpinner from "./LoadingSpinner";
import Notification from "../common/Notification";
import { useEffect, useState } from "react";

interface PageLayoutProps {
  user: User | null;
  apartments: Apartment[];
  selectedApartment?: Apartment | undefined;
  children: React.ReactNode;

  title: string;
  pageIcon: React.ElementType;
  loadingStatus?: LoadingStatus;
  error?: string | null;
  onRetry?: () => void;
  apartmentName?: string;
}

const PageLayout: React.FC<PageLayoutProps> = ({
  user,
  apartments,
  selectedApartment,
  children,

  title,
  pageIcon,
  apartmentName,
  loadingStatus,
  error,
  onRetry,
}) => {
  const PageIcon = pageIcon;
  const [isHide, setIsHide] = useState<boolean>(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 768px)");

    const handleChange = () => {
      setIsHide(media.matches);
    };

    handleChange();
    media.addEventListener("change", handleChange);

    return () => media.removeEventListener("change", handleChange);
  }, []);

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      <Sidebar isHide={isHide} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          user={user}
          apartments={apartments}
          selectedApartment={selectedApartment}
          isHide={isHide}
          onToggleSidebar={() => setIsHide((prev) => !prev)}
        />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-6">
          <div className="items-center mb-6">
            <h1 className="text-2xl font-semibold text-gray-800 flex items-center">
              <PageIcon className="h-6 w-6 mr-2 text-green-600" />
              {title}
            </h1>
            <p className="text-sm text-gray-600 mb-6 truncate max-w-[200px] md:max-w-[300px] ">
              {apartmentName}
            </p>
          </div>

          {loadingStatus === "idle" && <Notification />}

          {loadingStatus === "loading" && <LoadingSpinner />}

          {/* {loadingStatus === "failed" && (
            <ErrorDisplay error={error} onRetry={onRetry || (() => {})} />
          )} */}

          {loadingStatus === "succeeded" && children}
        </main>
      </div>
      <HelpButton />
      {!isHide && (
        <div
          className="fixed inset-0  bg-black/40 z-30 backdrop-blur-sm md:hidden"
          onClick={() => setIsHide(true)}
        />
      )}
    </div>
  );
};

export default PageLayout;
