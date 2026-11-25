import { FC, ReactNode } from 'react';
import { FeaturePageHeader } from './FeaturePageHeader';

interface StatusValueProps {
  children: ReactNode;
  onClick: () => void;
}

export const StatusValue: FC<StatusValueProps> = ({ children, onClick }) => (
  <li
    className="mx-2 block cursor-pointer rounded px-4 py-2 text-black hover:bg-primary hover:text-white"
    onClick={onClick}>
    {children}
  </li>
);

interface StatusContainerProps {
  children: ReactNode;
  title: string;
  statusText: string;
  toggleDropdown: () => void;
  isDropdownVisible: boolean;
  placeholder: string;
  link?: string;
  queryKey: string;
}

export const StatusContainer: FC<StatusContainerProps> = ({
  children,
  title,
  statusText,
  toggleDropdown,
  isDropdownVisible,
  placeholder,
  link,
  queryKey
}) => (
  <FeaturePageHeader
    title={title}
    createTo={link}
    createLabel="Create New"
    searchPlaceholder={placeholder}
    searchUrl="q"
    searchQueryKey={queryKey}
    filterLabel={statusText}
    filterChildren={children}
    filterOpen={isDropdownVisible}
    onToggleFilter={toggleDropdown}
  />
);
