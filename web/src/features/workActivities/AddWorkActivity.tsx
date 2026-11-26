import { useState } from 'react';

import Breadcrumb from '../../components/Breadcrumb';
import { LoadingButton } from '../../components/Buttons';
import { QuotationLabel } from '../../components/Forms';
import { notifyError, notifySuccess } from '../../components/toasts';
import useGetRequest from '../../hooks/useGetRequest';
import usePostRequest from '../../hooks/usePostRequest';
import DefaultLayout from '../../layout/DefaultLayout';

const stages = [
  { value: 'PLANNED', label: 'Planned' },
  { value: 'IN_PROGRESS', label: 'In progress' },
  { value: 'DONE', label: 'Done' },
  { value: 'ON_HOLD', label: 'On hold' }
];

const AddWorkActivity: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [activity, setActivity] = useState({
    title: '',
    stage: 'PLANNED',
    customer_number: '',
    address: '',
    description: '',
    assigned_person: '',
    estimate: '',
    notes: '',
    people_involved: '',
    tools_needed: '',
    in_charge: '',
    start_date: '',
    estimated_completion_date: ''
  });

  const customers = useGetRequest('customers?page=1&limit=100', 'customers');
  const personnel = useGetRequest('personnel', 'personnel');
  const createActivity = usePostRequest({ url: 'work-activities', queryKey: 'work-activities' });

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      await createActivity.mutateAsync({
        ...activity,
        estimate: Number(activity.estimate || 0)
      });
      notifySuccess('Work activity created successfully');
      setActivity({
        title: '',
        stage: 'PLANNED',
        customer_number: '',
        address: '',
        description: '',
        assigned_person: '',
        estimate: '',
        notes: '',
        people_involved: '',
        tools_needed: '',
        in_charge: '',
        start_date: '',
        estimated_completion_date: ''
      });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : 'Work activity could not be created');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DefaultLayout>
      <Breadcrumb pageName="Create Work Activity" primary={false} />
      <div className="z-0 bg-white pb-2.5 text-black sm:px-7.5 xl:pb-1">
        <div className="flex w-full flex-col lg:w-10/12">
          <form onSubmit={submit}>
            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
              <div className="sm:col-span-3">
                <QuotationLabel required name="title" text="Activity" />
                <input
                  required
                  id="title"
                  value={activity.title}
                  onChange={(e) => setActivity({ ...activity, title: e.target.value })}
                  className="input-class mt-2"
                />
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel required name="start_date" text="Start Date" />
                <input
                  required
                  id="start_date"
                  type="date"
                  value={activity.start_date}
                  onChange={(e) => setActivity({ ...activity, start_date: e.target.value })}
                  className="input-class mt-2"
                />
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel required name="estimated_completion_date" text="Estimated Completion Date" />
                <input
                  required
                  id="estimated_completion_date"
                  type="date"
                  value={activity.estimated_completion_date}
                  onChange={(e) => setActivity({ ...activity, estimated_completion_date: e.target.value })}
                  className="input-class mt-2"
                />
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel name="stage" text="Stage" />
                <select
                  id="stage"
                  value={activity.stage}
                  onChange={(e) => setActivity({ ...activity, stage: e.target.value })}
                  className="input-class mt-2">
                  {stages.map((stage) => (
                    <option key={stage.value} value={stage.value}>
                      {stage.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel name="customer_number" text="Customer" />
                <select
                  id="customer_number"
                  value={activity.customer_number}
                  onChange={(e) => setActivity({ ...activity, customer_number: e.target.value })}
                  className="input-class mt-2">
                  <option value="">Select customer</option>
                  {customers.data?.data?.map((item: any) => (
                    <option key={item.number} value={item.number}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel required name="assigned_person" text="Assigned Person" />
                <select
                  required
                  id="assigned_person"
                  value={activity.assigned_person}
                  onChange={(e) => setActivity({ ...activity, assigned_person: e.target.value })}
                  className="input-class mt-2">
                  <option value="">Select person</option>
                  {personnel.data?.data
                    ?.filter((item: any) => item.status === 'ACTIVE')
                    .map((item: any) => (
                      <option key={item.number} value={item.number}>
                        {item.name}
                      </option>
                    ))}
                </select>
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel required name="in_charge" text="In Charge" />
                <select
                  required
                  id="in_charge"
                  value={activity.in_charge}
                  onChange={(e) => setActivity({ ...activity, in_charge: e.target.value })}
                  className="input-class mt-2">
                  <option value="">Select person</option>
                  {personnel.data?.data
                    ?.filter((item: any) => item.status === 'ACTIVE')
                    .map((item: any) => (
                      <option key={item.number} value={item.number}>
                        {item.name}
                      </option>
                    ))}
                </select>
              </div>
              <div className="sm:col-span-6">
                <QuotationLabel name="address" text="Address" />
                <input
                  id="address"
                  value={activity.address}
                  onChange={(e) => setActivity({ ...activity, address: e.target.value })}
                  className="input-class mt-2"
                />
              </div>
              <div className="sm:col-span-6">
                <QuotationLabel name="description" text="Description" />
                <textarea
                  id="description"
                  value={activity.description}
                  onChange={(e) => setActivity({ ...activity, description: e.target.value })}
                  className="input-class mt-2 min-h-24"
                />
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel name="estimate" text="Estimate (£)" />
                <input
                  id="estimate"
                  type="number"
                  min="0"
                  step="0.01"
                  value={activity.estimate}
                  onChange={(e) => setActivity({ ...activity, estimate: e.target.value })}
                  className="input-class mt-2"
                />
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel name="people_involved" text="People Involved" />
                <input
                  id="people_involved"
                  value={activity.people_involved}
                  onChange={(e) => setActivity({ ...activity, people_involved: e.target.value })}
                  className="input-class mt-2"
                />
              </div>
              <div className="sm:col-span-6">
                <QuotationLabel name="tools_needed" text="Tools Needed" />
                <textarea
                  id="tools_needed"
                  value={activity.tools_needed}
                  onChange={(e) => setActivity({ ...activity, tools_needed: e.target.value })}
                  className="input-class mt-2 min-h-20"
                />
              </div>
              <div className="sm:col-span-6">
                <QuotationLabel name="notes" text="Notes" />
                <textarea
                  id="notes"
                  value={activity.notes}
                  onChange={(e) => setActivity({ ...activity, notes: e.target.value })}
                  className="input-class mt-2 min-h-24"
                />
              </div>
            </div>
            <LoadingButton text="Save Work Activity" loading={loading} />
          </form>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default AddWorkActivity;
