const Sidebar = (props) => {
  return (
    <div className='sidebar'>
      <div className='brand-logo'>
        <span className='logo-icon'>+</span>
        <span>HealthCare</span>
      </div>
      <ul>
        <li
          className={props.activeTab === 'Dashboard' ? 'active' : ''}
          onClick={() => props.setActiveTab('Dashboard')}
        >
          Dashboard
        </li>
        <li
          className={props.activeTab === 'Patients' ? 'active' : ''}
          onClick={() => props.setActiveTab('Patients')}
        >
          Patients
        </li>
        <li
          className={props.activeTab === 'Registration' ? 'active' : ''}
          onClick={() => props.setActiveTab('Registration')}
        >
          Registration
        </li>
        <li
          className={props.activeTab === 'Registered Data' ? 'active' : ''}
          onClick={() => props.setActiveTab('Registered Data')}
        >
          Registered Data
        </li>
        <li
          className={props.activeTab === 'Doctors' ? 'active' : ''}
          onClick={() => props.setActiveTab('Doctors')}
        >
          Doctors
        </li>
        <li
          className={props.activeTab === 'Departments' ? 'active' : ''}
          onClick={() => props.setActiveTab('Departments')}
        >
          Departments
        </li>
        <li>Appointments</li>
      </ul>
    </div>
  );
};

export default Sidebar;
