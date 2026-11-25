import { ChevronDownIcon, ChevronLeftIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { ReactNode, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';

import { SearchSchema } from '../types/schemas';
import { CreateButton } from './Buttons';
import { notifyError } from './toasts';

interface FeaturePageHeaderProps {
  title: string;
  createTo?: string;
  createLabel?: string;
  searchPlaceholder?: string;
  searchUrl?: string;
  searchQueryKey?: string;
  filterLabel?: string;
  filterChildren?: ReactNode;
  filterOpen?: boolean;
  onToggleFilter?: () => void;
  actions?: ReactNode;
}

type Inputs = z.infer<typeof SearchSchema>;

export const FeaturePageHeader = ({
  title,
  createTo,
  createLabel = 'Create New',
  searchPlaceholder,
  searchUrl,
  searchQueryKey,
  filterLabel,
  filterChildren,
  filterOpen = false,
  onToggleFilter,
  actions
}: FeaturePageHeaderProps) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, reset } = useForm<Inputs>({ resolver: zodResolver(SearchSchema) });

  const onSubmit: SubmitHandler<Inputs> = async (values) => {
    if (!searchUrl) return;
    setLoading(true);
    try {
      if (searchQueryKey) {
        await queryClient.invalidateQueries({ queryKey: [searchQueryKey] });
      }
      navigate(`${searchUrl}?search_term=${encodeURIComponent(values.search_term)}`);
      reset();
    } catch (error) {
      notifyError((error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mr-4 flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-primary hover:text-primary"
          aria-label="Go back">
          <ChevronLeftIcon className="h-5 w-5" />
        </button>
        <h2 className="text-sm font-semibold text-black">{title}</h2>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2">
        {filterLabel && onToggleFilter && (
          <div className="relative">
            <button
              type="button"
              onClick={onToggleFilter}
              className="inline-flex items-center gap-2 rounded bg-gray-200 px-4 py-2.5 text-sm font-bold text-black">
              {filterLabel}
              <ChevronDownIcon className="h-4" />
            </button>
            {filterOpen && (
              <ul className="absolute right-0 z-20 mt-2 min-w-44 rounded-md border border-[#eee] bg-white py-2 shadow">
                {filterChildren}
              </ul>
            )}
          </div>
        )}

        {searchUrl && (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex max-w-md overflow-hidden rounded-md border border-primary">
            <input
              {...register('search_term')}
              type="search"
              placeholder={searchPlaceholder || 'Search'}
              className="w-40 bg-white px-3 py-2 text-sm text-gray-600 outline-none md:w-52"
            />
            <button type="submit" disabled={loading} className="flex items-center justify-center bg-primary px-4">
              <MagnifyingGlassIcon className="h-4 text-white" />
            </button>
          </form>
        )}

        {actions}
        {createTo && <CreateButton to={createTo} label={createLabel} />}
      </div>
    </div>
  );
};
