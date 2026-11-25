import { useState } from 'react';

import CardDataStats from '../components/CardDataStats';
import { TableLoader } from '../components/Loaders/TableLoader';
import { DeleteModal } from '../components/Modals/DeleteModal';
import Actions from '../components/QuotationActions';
import { TableData, TableError, TableHeader, TableNoData } from '../components/Tables';
import TableContainer from '../components/Tables/TableContainer';
import { notifyError, notifySuccess } from '../components/toasts';
import useDeleteRequest from '../hooks/useDeleteRequest';
import useGetRequest from '../hooks/useGetRequest';
import DefaultLayout from '../layout/DefaultLayout';
import { Quotation } from '../types';
import { formatNumbers } from '../utils';

const Overview: React.FC = () => {
  const { data, isError, isLoading } = useGetRequest(`quotations?page=1&limit=20`, `quotations`);
  const { data: quotationStats } = useGetRequest('quotations/stats', 'quotation_stats');
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState('');
  const deleteQuotation = useDeleteRequest('quotations', `quotations/${selected}`);

  const handleDelete = async () => {
    try {
      await deleteQuotation.mutateAsync();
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

      <div id="cards" className=" grid grid-cols-1 gap-4 bg-white md:grid-cols-2   md:gap-6 xl:grid-cols-4 2xl:gap-7.5">
        <CardDataStats className="bg1" title="Draft Quotations" total={quotationStats?.data?.draft || 0} />
        <CardDataStats
          className="bg2"
          title="Quotations Pending Review"
          total={quotationStats?.data?.pending_review || 0}
        />
        <CardDataStats
          className="bg3"
          title="Deposit Required Quotations"
          total={quotationStats?.data?.deposit_required || 0}
        />
        <CardDataStats
          className="bg4"
          title="Quotations Pending Approval"
          total={quotationStats?.data?.pending_approval || 0}
        />
      </div>

      <div className="mt-4 grid grid-cols-12 gap-4 md:mt-6 md:gap-6 2xl:my-7.5 2xl:gap-7.5">
        <div className=" col-span-12 mb-10">
          <TableContainer>
            <thead>
              <tr className="bg-gray-2 text-left">
                <TableHeader> No.</TableHeader>
                <TableHeader> Created At</TableHeader>
                <TableHeader> Updated At</TableHeader>
                <TableHeader> Customer Name</TableHeader>
                <TableHeader> Status</TableHeader>
                <TableHeader> Building Type</TableHeader>
                <TableHeader> Building Length</TableHeader>
                <TableHeader width="150">Building Width</TableHeader>
                <TableHeader> Building Height</TableHeader>
                <TableHeader> Roof Shape</TableHeader>
                <TableHeader> Total Amount (£)</TableHeader>
                <TableHeader width="0">Actions</TableHeader>
              </tr>
            </thead>

            <tbody>
              {isLoading && <TableLoader />}
              {isError && <TableError />}
              {data?.data === null && <TableNoData />}

              {data?.data?.map((quotation: Quotation) => (
                <tr key={quotation.number}>
                  <TableData> {quotation.generated_quotation_number} </TableData>
                  <TableData> {quotation.created_at.substring(0, 10)} </TableData>
                  <TableData> {quotation.updated_at.substring(0, 10)} </TableData>
                  <TableData> {quotation.customer} </TableData>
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
                  <TableData>
                    <TableData>{formatNumbers(quotation.no_of_bays * quotation.bay_size)} m </TableData>
                  </TableData>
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
                      detailsUrl={`quotations/${quotation.number}`}
                    />
                  </TableData>
                </tr>
              ))}
            </tbody>
          </TableContainer>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default Overview;
