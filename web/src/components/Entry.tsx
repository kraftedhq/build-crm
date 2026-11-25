import { FC } from 'react';

interface EntryProps {
  title: string;
  value: string | number;
}

export const Entry: FC<EntryProps> = ({ title, value }) => {
  return (
    <div className=" flex flex-row justify-between p-4">
      <p className="text-[14px] font-bold">{title}</p>
      <p className=" text-13">{value}</p>
    </div>
  );
};
