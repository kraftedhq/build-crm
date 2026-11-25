import React, { FC } from 'react';

interface TableHeaderProps {
  children: React.ReactNode;
  width?: string;
  className?: string;
}

const TableHeader: React.FC<TableHeaderProps> = ({ children, width = '220', className = '' }) => {
  return <th className={`max-w-${width}px px-4 py-4 font-medium text-black ${className}`}>{children}</th>;
};

interface TableRowProps {
  children: React.ReactNode;
}

const TableRow: React.FC<TableRowProps> = ({ children }) => {
  return <tr className="bg-[#d6d5d5] text-left dark:bg-meta-4">{children}</tr>;
};

interface TableDataProps {
  children: React.ReactNode;
  className?: string;
}

const TableData: React.FC<TableDataProps> = ({ children, className = '' }) => {
  return <td className={`overflow-ellipsis px-4 py-3 text-xs text-black ${className}`}>{children}</td>;
};

const TableError: FC = () => {
  return (
    <tr className=" w-full">
      <TableData>Failed to fetch data</TableData>
    </tr>
  );
};

interface TableNoDataProps {
  colSpan?: number;
  title?: string;
  description?: string;
}

const TableNoData: FC<TableNoDataProps> = ({
  colSpan = 1,
  title = 'No data found',
  description = 'There are no records to display yet.'
}) => {
  return (
    <tr>
      <td colSpan={colSpan} className="h-56 px-4 text-center">
        <div className="flex flex-col items-center justify-center text-black">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-2 text-xl">—</div>
          <p className="font-bold">{title}</p>
          <p className="mt-1 text-sm text-bodydark2">{description}</p>
        </div>
      </td>
    </tr>
  );
};

export { TableData, TableError, TableHeader, TableNoData, TableRow };
