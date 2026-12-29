import { useEffect, useMemo, useState } from 'react';
import { Search, Users } from 'lucide-react';
import { getAdminCustomers } from '../services/adminService';

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(date);
};

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    getAdminCustomers()
      .then((records) => {
        if (!Array.isArray(records)) throw new Error('Unexpected customer response.');
        if (isMounted) setCustomers(records);
      })
      .catch((loadError) => {
        if (isMounted) {
          setError(loadError.response?.data?.message || loadError.message || 'Could not load customers.');
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return customers.filter((customer) =>
      [customer.fullName, customer.email, customer.phone]
        .some((value) => value?.toLowerCase().includes(query))
    );
  }, [customers, search]);

  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <span className="admin-eyebrow">CUSTOMER DIRECTORY</span>
          <h1>Customers</h1>
          <p>Registered accounts from the secured customer database.</p>
        </div>
        <span className="admin-category-summary"><Users size={16} /> {customers.length} customers</span>
      </div>
      {error && <div className="admin-alert admin-alert--error" role="alert">{error}</div>}
      <section className="admin-panel admin-products-panel">
        <div className="admin-products-toolbar">
          <label className="admin-search">
            <Search size={16} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email or phone..."
              aria-label="Search customers"
            />
          </label>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Customer</th>
                <th scope="col">Email</th>
                <th scope="col">Phone</th>
                <th scope="col">Registered</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan="4" className="admin-table__empty">Loading customer accounts…</td></tr>
              ) : filteredCustomers.length === 0 ? (
                <tr><td colSpan="4" className="admin-table__empty">{error ? 'Customer data unavailable.' : 'No customers found.'}</td></tr>
              ) : filteredCustomers.map((customer) => (
                <tr key={customer.customerId}>
                  <td>
                    <div className="admin-customer-name">
                      <span>{customer.fullName?.slice(0, 1).toUpperCase() || '?'}</span>
                      <strong>{customer.fullName}</strong>
                    </div>
                  </td>
                  <td>{customer.email}</td>
                  <td>{customer.phone || '—'}</td>
                  <td>{formatDate(customer.registrationDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="admin-table-footer">
          <span>{isLoading ? 'Loading…' : `${filteredCustomers.length} of ${customers.length} customers`}</span>
          <span>Only CUSTOMER-role accounts are listed</span>
        </div>
      </section>
    </div>
  );
}

export default AdminCustomers;
