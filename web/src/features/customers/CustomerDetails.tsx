import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

import Actions from '../../components/Actions';
import Breadcrumb from '../../components/Breadcrumb';
import { Entry } from '../../components/Entry';
import { TableLoader } from '../../components/Loaders/TableLoader';
import { DeleteModal } from '../../components/Modals/DeleteModal';
import { TableData, TableError, TableHeader, TableNoData, TableRow } from '../../components/Tables';
import TableContainer from '../../components/Tables/TableContainer';
import { notifyError, notifySuccess } from '../../components/toasts';
import useDeleteRequest from '../../hooks/useDeleteRequest';
import useGetRequest from '../../hooks/useGetRequest';
import DefaultLayout from '../../layout/DefaultLayout';
import { Quotation } from '../../types';

const CustomerDetails = () => {
  const { number } = useParams();
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState('');
  const { data } = useGetRequest(`customers/${number}`, `customers-${number}`);
  const {
    data: customerQuotationsData,
    isLoading: quotationDataLoading,
    isError: quotationDataError
  } = useGetRequest(`quotations/customers/${number}`, `quotations-${number}`);
  const deleteQuotation = useDeleteRequest('quotations', `quotations/${selected}`);
  const queryClient = useQueryClient();

  const handleDelete = async () => {
    try {
      await deleteQuotation.mutateAsync();
      queryClient.invalidateQueries({ queryKey: ['quotations'] });
      setShowModal(false);
      notifySuccess('Quotation deleted');
    } catch (err) {
      notifyError('Quotation not deleted');
      setShowModal(false);
    }
  };

  return (
    <DefaultLayout>
      {showModal && (
        <DeleteModal handleClick={handleDelete} title="Delete Quotation" handleShow={() => setShowModal(!showModal)} />
      )}

      <>
        <Breadcrumb pageName={data?.data?.name} primary={false} />
        <div className="grid grid-cols-1 text-black sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-10">
          <Entry title="Name" value={data?.data?.name} />
          <Entry title="Telephone Number" value={data?.data?.phone_number} />
          <Entry title="Email Address" value={data?.data?.email_address} />
          <Entry title="First Line Address" value={data?.data?.street_address} />
          <Entry title="Second Line Address" value={data?.data?.alternative_street_address} />
          <Entry title="City" value={data?.data?.city} />
          <Entry title="County / Province" value={data?.data?.province} />
          <Entry title="Post Code" value={data?.data?.postal_code} />
          <Entry title="Status" value={data?.data?.status} />
        </div>
      </>

      <div className="col-span-12 mt-10 min-w-full text-13">
        <TableContainer>
          <thead>
            <TableRow>
              <TableHeader> No.</TableHeader>
              <TableHeader> Created At</TableHeader>
              <TableHeader> Updated At</TableHeader>
              <TableHeader> Status</TableHeader>
              <TableHeader> Building Type</TableHeader>
              <TableHeader> Building Length</TableHeader>
              <TableHeader width="150">Building Width</TableHeader>
              <TableHeader> Building Height</TableHeader>
              <TableHeader> Roof Shape</TableHeader>
              <TableHeader> Total Amount (£)</TableHeader>
              <TableHeader width="0">Actions</TableHeader>
            </TableRow>
          </thead>

          <tbody>
            {quotationDataLoading && <TableLoader />}
            {quotationDataError && <TableError />}
            {customerQuotationsData?.data === null && <TableNoData />}

            {customerQuotationsData?.data?.map((quotation: Quotation) => (
              <tr key={quotation.number}>
                <TableData> {quotation.generated_quotation_number} </TableData>
                <TableData> {quotation.created_at.substring(0, 10)} </TableData>
                <TableData> {quotation.updated_at.substring(0, 10)} </TableData>
                <TableData>
                  <span
                    className={`bg-opacity-10 py-1 text-sm font-medium uppercase ${
                      quotation.status === 'DRAFT'
                        ? 'text-success'
                        : quotation.status === 'CLOSED'
                          ? 'text-danger'
                          : 'text-warning'
                    }`}>
                    {quotation.status}
                  </span>
                </TableData>
                <TableData> {quotation.building_type} </TableData>
                <TableData>{quotation.no_of_bays * quotation.bay_size} m</TableData>
                <TableData>
                  {quotation.building_width} {quotation.building_width_units}
                </TableData>
                <TableData>
                  {quotation.building_height} {quotation.building_height_units}
                </TableData>
                <TableData> {quotation.roof_shape} </TableData>
                <TableData> {quotation.quotation_total.toLocaleString() || 0} </TableData>

                <TableData>
                  <Actions
                    onTrashClick={() => {
                      setShowModal(!showModal);
                      setSelected(quotation.number);
                    }}
                    editUrl={`/dashboard/quotations/edit/${quotation.number}`}
                    detailsUrl={`/dashboard/quotations/${quotation.number}`}
                  />
                </TableData>
              </tr>
            ))}
          </tbody>
        </TableContainer>
      </div>
    </DefaultLayout>
  );
};

export default CustomerDetails;
