import React from "react";
import clsx from "clsx";

interface CardDataStatsProps {
  title: string;
  total?: string;
  className?: string;
}

const CardDataStats: React.FC<CardDataStatsProps> = ({ title, className, total }) => {
  return (
    <div className={clsx("rounded-md border border-gray-100 bg-white px-4 py-2", className)}>
      <div className="mt-4 flex items-end justify-between">
        <div>
          <h4 className="mb-4 text-[14px] font-medium text-black">{title}</h4>
          <span className="text-primary text-[15px]">{total}</span>
        </div>
      </div>
    </div>
  );
};

export default CardDataStats;
