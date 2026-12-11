import { useEffect, useState } from 'react';
import axios from 'axios';
import apiClient, { getErrorMessage } from '../api/client';
import LoadingState from './LoadingState';

const DepartmentManagement = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const loadDepartments = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await apiClient.get('/departments', {
          signal: controller.signal,
        });
        setDepartments(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        if (axios.isCancel(err) || err?.name === 'CanceledError') {
          return;
        }
        setError(getErrorMessage(err, 'Failed to load departments.'));
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadDepartments();

    return () => {
      controller.abort();
    };
  }, [refreshKey]);

  return (
    <div className='panel'>
      <div className='panel-header'>
        <h2>Departments ({loading ? '...' : departments.length})</h2>
      </div>

      {loading && <LoadingState message='Loading departments...' />}

      {!loading && error && (
        <div className='error-state' role='alert'>
          <p className='error-state-title'>Unable to load departments</p>
          <p className='error-state-message'>{error}</p>
          <button
            type='button'
            className='btn-primary'
            onClick={() => setRefreshKey((prev) => prev + 1)}
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && departments.length === 0 && (
        <div className='empty-state'>
          <p>No departments found.</p>
        </div>
      )}

      {!loading && !error && departments.length > 0 && (
        <div className='doctor-grid'>
          {departments.map((department) => {
            const isActive = department.status === 'Active';
            const specCount = (department.specializations || []).length;

            return (
              <article key={department.id} className='doctor-card'>
                <div className='doctor-card-top'>
                  <div>
                    <h3>{department.name}</h3>
                    <p className='doctor-specialty'>
                      {specCount} {specCount === 1 ? 'Specialization' : 'Specializations'}
                    </p>
                  </div>
                  <span
                    className={`availability-badge ${
                      isActive ? 'badge-available' : 'badge-leave'
                    }`}
                  >
                    {department.status}
                  </span>
                </div>

                <p className='meta-value'>
                  {department.description || 'No description added yet.'}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DepartmentManagement;
