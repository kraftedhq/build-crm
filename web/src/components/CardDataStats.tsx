import clsx from 'clsx';
import React from 'react';

interface CardDataStatsProps {
  title: string;
  total?: string;
  className?: string;
}

const CardDataStats: React.FC<CardDataStatsProps> = ({ title, className, total }) => {
  return (
    <div className={clsx('rounded-md border border-stroke bg-white px-4 py-2', className)}>
      <div className="mt-4 flex items-end justify-between">
        <div>
          <h4 className="mb-4 text-[14px] font-bold text-black ">{title}</h4>
          <span className="text-[15px] font-medium text-primary">{total}</span>
        </div>
      </div>
    </div>
  );
};

export default CardDataStats;
