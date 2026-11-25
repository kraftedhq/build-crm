import { useState } from 'react';

import Breadcrumb from '../../components/Breadcrumb';
import { LoadingButton } from '../../components/Buttons';
import { QuotationLabel } from '../../components/Forms';
import { notifyError, notifySuccess } from '../../components/toasts';
import usePostRequest from '../../hooks/usePostRequest';
import DefaultLayout from '../../layout/DefaultLayout';

const AddPersonnel: React.FC = () => {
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
  const createPersonnel = usePostRequest({ url: 'personnel', queryKey: 'personnel' });

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      await createPersonnel.mutateAsync(person);
      notifySuccess('Personnel created successfully');
      setPerson({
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
    } catch (error) {
      notifyError(error instanceof Error ? error.message : 'Personnel could not be created');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DefaultLayout>
      <Breadcrumb pageName="Create Personnel" primary={false} />
      <div className="bg-white pb-2.5 text-black sm:px-7.5">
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
      </div>
    </DefaultLayout>
  );
};

export default AddPersonnel;
