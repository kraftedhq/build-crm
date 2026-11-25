import { zodResolver } from '@hookform/resolvers/zod';
import Pagination from '@mui/material/Pagination';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';

import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import EntityActions from '../../components/Actions';
import { CreateButton } from '../../components/Buttons';
import { ErrorMessage } from '../../components/ErrorMessage';
import { TableLoader } from '../../components/Loaders/TableLoader';
import { DeleteModal } from '../../components/Modals/DeleteModal';
import { TableData, TableError, TableHeader, TableNoData, TableRow } from '../../components/Tables';
import TableContainer from '../../components/Tables/TableContainer';
import { notifyError, notifySuccess } from '../../components/toasts';
import useDeleteRequest from '../../hooks/useDeleteRequest';
import useGetRequest from '../../hooks/useGetRequest';
import DefaultLayout from '../../layout/DefaultLayout';
import { MaterialPrice } from '../../types';
import { SearchSchema } from '../../types/schemas';

type Inputs = z.infer<typeof SearchSchema>;

const MaterialPrices = () => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<Inputs>({
    resolver: zodResolver(SearchSchema)
  });

  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState('');
  const [limit] = useState(10);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [disabled, setDisabled] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isError, isLoading } = useGetRequest(`material-prices?page=${page}&limit=${limit}`, `material-prices`, {
    page
  });

  const deleteMaterialPrice = useDeleteRequest('material-prices', `material-prices/${selected}`);

  const handleDelete = async () => {
    try {
      await deleteMaterialPrice.mutateAsync();
      setShowModal(false);
      notifySuccess('Material price deleted');
    } catch (err) {
      notifyError('Material price not deleted');
      setShowModal(false);
    }
  };

  const handleChange = (_event: any, value: any) => {
    if (value === page) return;

    setPage(value);

    queryClient.refetchQueries({ queryKey: ['material-prices'], type: 'active' });
    queryClient.invalidateQueries({ queryKey: ['material-prices'] });
  };

  useEffect(() => {
    if (data?.total) {
      const calculatedTotalPages = Math.ceil(data.total / limit);
      setTotalPages(calculatedTotalPages);
    }
  }, [data, limit]);

  const goBack = () => {
    navigate(-1);
  };

  const onSubmit: SubmitHandler<Inputs> = async (data: any) => {
    setLoading(true);
    setDisabled(true);

    try {
      await queryClient.invalidateQueries({ queryKey: ['material-prices-search'] });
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
    <DefaultLayout>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className=" flex flex-row items-center">
          <button onClick={goBack} className=" mr-4 cursor-pointer rounded-full bg-white p-3  hover:bg-gray-200">
            <ArrowLeftIcon className=" h-4" />
          </button>
          <h2 className="text-base font-bold text-black">Material Prices</h2>
        </div>

        <div className=" flex flex-row">
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="mx-auto mr-4 flex max-w-md overflow-hidden rounded-md border border-primary font-[sans-serif]">
            <div className=" flex flex-col">
              <input
                {...register('search_term')}
                type="search"
                placeholder="Search"
                className="w-full bg-white px-4 py-2 text-sm text-gray-600 outline-none"
              />
              <small> {errors.search_term?.message && <ErrorMessage error={errors.search_term?.message} />}</small>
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
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 192.904 192.904"
                  width="16px"
                  className="fill-white">
                  <path d="m190.707 180.101-47.078-47.077c11.702-14.072 18.752-32.142 18.752-51.831C162.381 36.423 125.959 0 81.191 0 36.422 0 0 36.423 0 81.193c0 44.767 36.422 81.187 81.191 81.187 19.688 0 37.759-7.049 51.831-18.751l47.079 47.078a7.474 7.474 0 0 0 5.303 2.197 7.498 7.498 0 0 0 5.303-12.803zM15 81.193C15 44.694 44.693 15 81.191 15c36.497 0 66.189 29.694 66.189 66.193 0 36.496-29.692 66.187-66.189 66.187C44.693 147.38 15 117.689 15 81.193z"></path>
                </svg>
              )}
            </button>
          </form>

          <CreateButton to="create-new" />
        </div>
      </div>

      {/* Delete a material price */}
      {showModal && (
        <DeleteModal
          handleClick={handleDelete}
          title="Delete Material Price"
          handleShow={() => setShowModal(!showModal)}
        />
      )}
      <TableContainer>
        <thead>
          <TableRow>
            <TableHeader>Name</TableHeader>
            <TableHeader>Unit Cost (£)</TableHeader>
            <TableHeader>Actions</TableHeader>
          </TableRow>
        </thead>

        <tbody>
          {isLoading && <TableLoader />}
          {isError && <TableError />}
          {data?.data === null && <TableNoData />}

          {data?.data?.map((MaterialPrice: MaterialPrice) => (
            <tr key={MaterialPrice.number}>
              <TableData>{MaterialPrice.name}</TableData>
              <TableData>{MaterialPrice.unit_cost}</TableData>

              <TableData>
                <EntityActions
                  onTrashClick={() => {
                    setShowModal(!showModal);
                    setSelected(MaterialPrice.number);
                  }}
                  editUrl={`edit/${MaterialPrice.number}`}
                  detailsUrl={`${MaterialPrice.number}`}
                />
              </TableData>
            </tr>
          ))}
        </tbody>
      </TableContainer>
      <div className=" mb-15 mt-4 flex items-center justify-center ">
        <Pagination count={totalPages} page={page} onChange={handleChange} />
      </div>
    </DefaultLayout>
  );
};

export default MaterialPrices;
