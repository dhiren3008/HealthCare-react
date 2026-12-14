import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AppointmentDetailsModal from './AppointmentDetailsModal';
import AppointmentForm from './AppointmentForm';
import DeleteModal from './DeleteModal';
import LoadingState from './LoadingState';
import Pagination from './Pagination';
import WhatsAppIcon from './WhatsAppIcon';
import { paginateItems } from '../utils/pagination';
import { openAppointmentWhatsApp } from '../utils/whatsapp';

const APPOINTMENTS_PER_PAGE = 6;

const AppointmentManagement = (props) => {
  const location = useLocation();
  const navigate = useNavigate();
  const initialDoctorIdFromNav = location.state?.doctorId || '';

  const appointments = props.appointments || [];
  const patients = props.patients || [];
  const doctors = props.doctors || [];

  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [doctorFilter, setDoctorFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [sortBy, setSortBy] = useState('date-asc');
  const [currentPage, setCurrentPage] = useState(1);

  const [showForm, setShowForm] = useState(Boolean(initialDoctorIdFromNav));
  const [preselectedDoctorId, setPreselectedDoctorId] = useState(
    initialDoctorIdFromNav
  );
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [viewingAppointment, setViewingAppointment] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    if (initialDoctorIdFromNav) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [initialDoctorIdFromNav, location.pathname, navigate]);

  const query = searchText.trim().toLowerCase();

  const filteredAppointments = appointments.filter((appt) => {
    const patientName = String(appt.patientName || '').toLowerCase();
    const doctorName = String(appt.doctorName || '').toLowerCase();
    const reason = String(appt.reason || '').toLowerCase();
    const id = String(appt.id || '').toLowerCase();

    const matchesSearch =
      !query ||
      patientName.includes(query) ||
      doctorName.includes(query) ||
      reason.includes(query) ||
      id.includes(query);

    const matchesStatus =
      statusFilter === 'All' || appt.status === statusFilter;

    const matchesDoctor =
      doctorFilter === 'All' || appt.doctorId === doctorFilter;

    const matchesDate = !dateFilter || appt.date === dateFilter;

    return matchesSearch && matchesStatus && matchesDoctor && matchesDate;
  });

  // Appointments arrive sorted earliest-first; reverse for latest-first
  const sortedAppointments =
    sortBy === 'date-desc'
      ? [...filteredAppointments].reverse()
      : filteredAppointments;

  const {
    paginatedItems: paginatedAppointments,
    safePage,
    totalPages,
  } = paginateItems(sortedAppointments, currentPage, APPOINTMENTS_PER_PAGE);

  const hasActiveFilters =
    searchText ||
    statusFilter !== 'All' ||
    doctorFilter !== 'All' ||
    dateFilter;

  const handleOpenAdd = () => {
    setEditingAppointment(null);
    setPreselectedDoctorId('');
    setSaveError('');
    setShowForm(true);
  };

  const handleOpenEdit = (appointment) => {
    setViewingAppointment(null);
    setEditingAppointment(appointment);
    setPreselectedDoctorId('');
    setSaveError('');
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingAppointment(null);
    setPreselectedDoctorId('');
    setSaveError('');
  };

  const handleSave = async (formData) => {
    setIsSaving(true);
    setSaveError('');

    const result = editingAppointment
      ? await props.onUpdateAppointment(editingAppointment.id, formData)
      : await props.onSaveAppointment(formData);

    setIsSaving(false);

    if (result.ok) {
      handleCloseForm();
    } else {
      setSaveError(result.error || 'Failed to save appointment.');
    }
  };

  const handleStatusChange = async (appointmentId, nextStatus) => {
    setUpdatingId(appointmentId);
    setActionError('');

    const result = await props.onUpdateAppointment(appointmentId, {
      status: nextStatus,
    });

    setUpdatingId(null);

    if (!result.ok) {
      setActionError(result.error || 'Failed to update status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) {
      return;
    }

    setIsDeleting(true);
    setDeleteError('');

    const result = await props.onDeleteAppointment(deleteTarget.id);

    setIsDeleting(false);

    if (result.ok) {
      setDeleteTarget(null);
    } else {
      setDeleteError(result.error || 'Failed to delete appointment.');
    }
  };

  const handleClearFilters = () => {
    setSearchText('');
    setStatusFilter('All');
    setDoctorFilter('All');
    setDateFilter('');
    setSortBy('date-asc');
    setCurrentPage(1);
  };

  return (
    <div className='panel'>
      <div className='panel-header'>
        <h2>
          Appointments ({props.loading ? '...' : sortedAppointments.length})
        </h2>
        <div className='action-buttons'>
          <button
            type='button'
            className='btn-primary'
            onClick={handleOpenAdd}
          >
            + Book Appointment
          </button>
        </div>
      </div>

      {showForm && (
        <AppointmentForm
          key={
            editingAppointment
              ? editingAppointment.id
              : preselectedDoctorId || 'new'
          }
          appointments={appointments}
          patients={patients}
          doctors={doctors}
          editingAppointment={editingAppointment}
          initialDoctorId={preselectedDoctorId}
          isSaving={isSaving}
          saveError={saveError}
          onSaveAppointment={handleSave}
          onCancel={handleCloseForm}
        />
      )}

      <AppointmentDetailsModal
        appointment={viewingAppointment}
        onEdit={handleOpenEdit}
        onClose={() => setViewingAppointment(null)}
      />

      {deleteTarget && (
        <DeleteModal
          title='Delete Appointment'
          message={`Are you sure you want to delete appointment ${deleteTarget.id} for ${deleteTarget.patientName} on ${deleteTarget.date} at ${deleteTarget.time}?`}
          error={deleteError}
          isDeleting={isDeleting}
          onConfirm={handleConfirmDelete}
          onCancel={() => {
            if (!isDeleting) {
              setDeleteTarget(null);
              setDeleteError('');
            }
          }}
        />
      )}

      <div className='controls'>
        <input
          type='text'
          maxLength={60}
          className='search-input'
          placeholder='Search patient, doctor, ID, or reason...'
          value={searchText}
          onChange={(e) => {
            setSearchText(e.target.value);
            setCurrentPage(1);
          }}
        />
        <select
          className='filter-select'
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
          aria-label='Filter by status'
        >
          <option value='All'>All Statuses</option>
          <option value='Scheduled'>Scheduled</option>
          <option value='Completed'>Completed</option>
          <option value='Cancelled'>Cancelled</option>
        </select>
        <select
          className='filter-select'
          value={doctorFilter}
          onChange={(e) => {
            setDoctorFilter(e.target.value);
            setCurrentPage(1);
          }}
          aria-label='Filter by doctor'
        >
          <option value='All'>All Doctors</option>
          {doctors.map((doctor) => (
            <option key={doctor.id} value={doctor.id}>
              {doctor.name}
            </option>
          ))}
        </select>
        <input
          type='date'
          className='filter-select'
          value={dateFilter}
          onChange={(e) => {
            setDateFilter(e.target.value);
            setCurrentPage(1);
          }}
          aria-label='Filter by date'
        />
        <select
          className='filter-select'
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value);
            setCurrentPage(1);
          }}
          aria-label='Sort appointments'
        >
          <option value='date-asc'>Earliest First</option>
          <option value='date-desc'>Latest First</option>
        </select>
      </div>

      {actionError && (
        <p className='form-error' role='alert'>
          {actionError}
        </p>
      )}

      {props.loading && <LoadingState message='Loading appointments...' />}

      {!props.loading && props.error && (
        <div className='error-state' role='alert'>
          <p className='error-state-title'>Unable to sync appointments</p>
          <p className='error-state-message'>{props.error}</p>
          <button
            type='button'
            className='btn-primary'
            onClick={props.onRetry}
          >
            Retry
          </button>
        </div>
      )}

      {!props.loading && !props.error && sortedAppointments.length === 0 && (
        <div className='empty-state'>
          <p>No appointments found.</p>
          {hasActiveFilters && (
            <button
              type='button'
              className='btn-secondary'
              onClick={handleClearFilters}
            >
              Clear Filters
            </button>
          )}
        </div>
      )}

      {!props.loading && !props.error && sortedAppointments.length > 0 && (
        <>
          <div className='table-wrapper'>
            <table className='patient-table'>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Date & Time</th>
                  <th>Type</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedAppointments.map((appt) => (
                <tr
                  key={appt.id}
                  className='clickable-row'
                  onClick={() => setViewingAppointment(appt)}
                >
                  <td>{appt.id}</td>
                  <td>{appt.patientName}</td>
                  <td>{appt.doctorName}</td>
                  <td>
                    {appt.date} at {appt.time}
                  </td>
                  <td>{appt.type}</td>
                  <td>{appt.reason}</td>
                  <td>
                    <select
                      className='filter-select'
                      value={appt.status}
                      disabled={
                        updatingId === appt.id || appt.status === 'Cancelled'
                      }
                      aria-label={`Status for ${appt.id}`}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) =>
                        handleStatusChange(appt.id, e.target.value)
                      }
                    >
                      <option value='Scheduled'>Scheduled</option>
                      <option value='Completed'>Completed</option>
                      <option value='Cancelled'>Cancelled</option>
                    </select>
                  </td>
                  <td>
                    <div className='action-buttons'>
                      <button
                        type='button'
                        className='btn-edit'
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenEdit(appt);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type='button'
                        className='btn-delete'
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteError('');
                          setDeleteTarget(appt);
                        }}
                      >
                        Delete
                      </button>
                      <button
                        type='button'
                        className='btn-whatsapp'
                        disabled={!appt.patientContact}
                        aria-label={`Send appointment status to ${appt.patientName} on WhatsApp`}
                        title='Send status on WhatsApp'
                        onClick={(e) => {
                          e.stopPropagation();
                          openAppointmentWhatsApp(appt);
                        }}
                      >
                        <WhatsAppIcon />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </div>
  );
};

export default AppointmentManagement;
