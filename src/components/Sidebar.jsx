const Sidebar = () => {
  return (
    <div className='sidebar'>
      <div className='brand-logo'>
        <span className='logo-icon'>+</span>
        <span>HealthCare</span>
      </div>
      <ul>
        <li className='active'>Dashboard</li>
        <li>Patients</li>
        <li>Doctors</li>
        <li>Appointments</li>
      </ul>
    </div>
  );
};

export default Sidebar;
