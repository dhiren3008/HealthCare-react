const AVAILABILITY_CLASS = {
  Available: 'badge-available',
  Busy: 'badge-busy',
  'On Leave': 'badge-leave',
};

const SpecializationDoctors = (props) => {
  const doctors = props.doctors || [];

  if (doctors.length === 0) {
    return (
      <p className='spec-doctors-empty'>
        No doctors assigned to this specialization yet.
      </p>
    );
  }

  return (
    <>
      {doctors.map((doc) => {
        const badgeClass = AVAILABILITY_CLASS[doc.availability] || 'badge-leave';
        return (
          <div key={doc.id} className='spec-doctor-row'>
            <span className='spec-doctor-name'>{doc.name}</span>
            <span className={`availability-badge ${badgeClass}`}>
              {doc.availability}
            </span>
          </div>
        );
      })}
    </>
  );
};

export default SpecializationDoctors;
