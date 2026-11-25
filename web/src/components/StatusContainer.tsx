import ChevronDownIcon from '@heroicons/react/24/outline/ChevronDownIcon';
import { ArrowLeftIcon } from '@heroicons/react/24/solid';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { FC, ReactNode, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { SearchSchema } from '../types/schemas';
import { CreateButton } from './Buttons';
import { notifyError } from './toasts';

interface StatusValueProps {
  children: ReactNode;
  onClick: () => void;
}

const StatusValue: FC<StatusValueProps> = ({ children, onClick }) => {
  return (
    <li
      className="mx-2 block cursor-pointer rounded px-4 py-2 text-black hover:bg-primary hover:text-white"
      onClick={onClick}>
      {children}
    </li>
  );
};

interface StatusContainerProps {
  children: ReactNode;
  statusText: string;
  toggleDropdown: () => void;
  isDropdownVisible: boolean;
  data: any;
  placeholder: string;
  link?: string;
  queryKey: string;
}

type Inputs = z.infer<typeof SearchSchema>;

const StatusContainer: FC<StatusContainerProps> = ({
  children,
  statusText,
  link,
  queryKey,
  placeholder,
  isDropdownVisible,
  toggleDropdown
}) => {
  const { handleSubmit, register, reset } = useForm<Inputs>({
    resolver: zodResolver(SearchSchema)
  });

  const [disabled, setDisabled] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const goBack = () => {
    navigate(-1);
  };

  const queryClient = useQueryClient();

  const onSubmit: SubmitHandler<Inputs> = async (data: any) => {
    setLoading(true);
    setDisabled(true);

    try {
      await queryClient.invalidateQueries({ queryKey: [queryKey] });
      navigate(`q?search_term=${data.search_term}`);
      reset();
    } catch (error) {
      notifyError((error as Error).message);
    } finally {
      setLoading(false);
      setDisabled(false);
    }
  };

  return (
    <div className="mb-6 flex flex-col-reverse justify-between gap-3 sm:items-center md:flex-row">
      <div className=" flex flex-col md:flex-row md:items-center">
        <button
          onClick={goBack}
          className=" hidden cursor-pointer rounded-full bg-white p-3 hover:bg-gray-200 md:mr-4  md:block">
          <ArrowLeftIcon className=" h-4" />
        </button>

        <button
          onClick={toggleDropdown}
          data-dropdown-delay="500"
          data-dropdown-trigger="hover"
          className="inline-flex w-auto items-center rounded bg-gray-200 px-3 py-2.5 text-center text-sm font-bold text-black focus:outline-none focus:ring-0 lg:px-5"
          type="button">
          {statusText}
          <ChevronDownIcon className="ml-2 h-4" />
        </button>
        <div className={` z-10 ${isDropdownVisible ? 'block' : 'hidden'} divide-y divide-gray-100 rounded `}>
          <ul className="absolute left-[5%] mt-2 w-auto justify-start rounded-md border border-[#eee] bg-white py-2 text-13 text-gray-700 shadow md:mt-6 xl:left-[9%]">
            {children}
          </ul>
        </div>
      </div>

      <div className="flex flex-row ">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mx-auto mr-4 flex max-w-md overflow-hidden rounded-md border border-primary font-[sans-serif]">
          <div className=" flex flex-col">
            <input
              {...register('search_term')}
              type="search"
              placeholder={placeholder}
              className="w-full bg-white px-4 py-2 text-sm text-gray-600 outline-none"
            />
          </div>
          <button type="submit" disabled={disabled} className="flex items-center justify-center bg-primary px-5">
            {loading ? (
              <svg
                className="-ml-1 mr-3 h-5 w-5 animate-spin text-black"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24">
                <circle className="opacity-25" stroke="currentColor" strokeWidth="4" cx="12" cy="12" r="10"></circle>
                <path
                  className="opacity-75"
                  fill="#fff"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192.904 192.904" width="16px" className="fill-white">
                <path d="m190.707 180.101-47.078-47.077c11.702-14.072 18.752-32.142 18.752-51.831C162.381 36.423 125.959 0 81.191 0 36.422 0 0 36.423 0 81.193c0 44.767 36.422 81.187 81.191 81.187 19.688 0 37.759-7.049 51.831-18.751l47.079 47.078a7.474 7.474 0 0 0 5.303 2.197 7.498 7.498 0 0 0 5.303-12.803zM15 81.193C15 44.694 44.693 15 81.191 15c36.497 0 66.189 29.694 66.189 66.193 0 36.496-29.692 66.187-66.189 66.187C44.693 147.38 15 117.689 15 81.193z"></path>
              </svg>
            )}
          </button>
        </form>
        <CreateButton to={link} />
      </div>
    </div>
  );
};

export { StatusContainer, StatusValue };
