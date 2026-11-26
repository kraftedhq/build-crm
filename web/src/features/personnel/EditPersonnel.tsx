import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';

import Breadcrumb from '../../components/Breadcrumb';
import { LoadingButton } from '../../components/Buttons';
import { QuotationLabel } from '../../components/Forms';
import { Loader } from '../../components/Loaders/TableLoader';
import { notifyError, notifySuccess } from '../../components/toasts';
import useGetRequest from '../../hooks/useGetRequest';
import usePatchRequest from '../../hooks/usePathRequest';
import DefaultLayout from '../../layout/DefaultLayout';

const personnelSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  email: z.string().trim().email('Invalid email address').or(z.literal('')),
  phone: z.string(),
  role: z.string(),
  job_title: z.string(),
  department: z.string(),
  address: z.string(),
  status: z.enum(['ACTIVE', 'INACTIVE']),
  notes: z.string()
});

const EditPersonnel: React.FC = () => {
  const { number } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [person, setPerson] = useState({
    name: '',
    email: '',
    phone: '',
    role: '',
    job_title: '',
    department: '',
    address: '',
    status: 'ACTIVE',
    notes: ''
  });

  const { data, isLoading, isError } = useGetRequest(`personnel/${number}`, `personnel-${number}`);
  const updatePersonnel = usePatchRequest<any>({ url: `personnel/${number}`, queryKey: 'personnel' });

  useEffect(() => {
    if (data?.data) {
      setPerson({
        name: data.data.name || '',
        email: data.data.email || '',
        phone: data.data.phone || '',
        role: data.data.role || '',
        job_title: data.data.job_title || '',
        department: data.data.department || '',
        address: data.data.address || '',
        status: data.data.status === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE',
        notes: data.data.notes || ''
      });
    }
  }, [data]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = personnelSchema.safeParse(person);
    if (!parsed.success) {
      notifyError(parsed.error.issues[0]?.message || 'Invalid personnel details');
      return;
    }

    setLoading(true);
    try {
      await updatePersonnel.mutateAsync(parsed.data);
      notifySuccess('Personnel updated successfully');
      navigate('/dashboard/personnel');
    } catch (error) {
      notifyError(error instanceof Error ? error.message : 'Personnel could not be updated');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DefaultLayout>
      <Breadcrumb pageName="Edit Personnel" primary={false} />
      <div className="bg-white pb-2.5 text-black sm:px-7.5">
        {isLoading && <Loader />}
        {isError && <p className="mt-6 text-danger">Personnel could not be loaded.</p>}
        {!isLoading && !isError && data?.data && (
          <form onSubmit={submit}>
            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
              <div className="sm:col-span-3">
                <QuotationLabel required name="name" text="Name" />
                <input
                  required
                  id="name"
                  value={person.name}
                  onChange={(e) => setPerson({ ...person, name: e.target.value })}
                  className="input-class mt-2"
                />
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel name="email" text="Email" />
                <input
                  id="email"
                  type="email"
                  value={person.email}
                  onChange={(e) => setPerson({ ...person, email: e.target.value })}
                  className="input-class mt-2"
                />
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel name="phone" text="Phone" />
                <input
                  id="phone"
                  value={person.phone}
                  onChange={(e) => setPerson({ ...person, phone: e.target.value })}
                  className="input-class mt-2"
                />
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel name="job_title" text="Job Title" />
                <input
                  id="job_title"
                  value={person.job_title}
                  onChange={(e) => setPerson({ ...person, job_title: e.target.value })}
                  className="input-class mt-2"
                />
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel name="department" text="Department" />
                <input
                  id="department"
                  value={person.department}
                  onChange={(e) => setPerson({ ...person, department: e.target.value })}
                  className="input-class mt-2"
                />
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel name="role" text="Role" />
                <input
                  id="role"
                  value={person.role}
                  onChange={(e) => setPerson({ ...person, role: e.target.value })}
                  className="input-class mt-2"
                />
              </div>
              <div className="sm:col-span-6">
                <QuotationLabel name="address" text="Address" />
                <input
                  id="address"
                  value={person.address}
                  onChange={(e) => setPerson({ ...person, address: e.target.value })}
                  className="input-class mt-2"
                />
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel name="status" text="Status" />
                <select
                  id="status"
                  value={person.status}
                  onChange={(e) => setPerson({ ...person, status: e.target.value })}
                  className="input-class mt-2">
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>
              <div className="sm:col-span-6">
                <QuotationLabel name="notes" text="Notes" />
                <textarea
                  id="notes"
                  value={person.notes}
                  onChange={(e) => setPerson({ ...person, notes: e.target.value })}
                  className="input-class mt-2 min-h-24"
                />
              </div>
            </div>
            <LoadingButton text="Save Personnel" loading={loading} />
          </form>
        )}
      </div>
    </DefaultLayout>
  );
};

export default EditPersonnel;
