import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const location = useLocation();
  const path = location.pathname;

  return (
    <div className='sidebar'>
      <div className='brand-logo'>
        <span className='logo-icon'>+</span>
        <span>HealthCare</span>
      </div>
      <ul>
        <li className={path === '/' ? 'active' : ''}>
          <Link to='/'>Dashboard</Link>
        </li>
        <li className={path.startsWith('/patients') ? 'active' : ''}>
          <Link to='/patients'>Patients</Link>
        </li>
        <li className={path === '/registration' ? 'active' : ''}>
          <Link to='/registration'>Registration</Link>
        </li>
        <li className={path === '/registered-data' ? 'active' : ''}>
          <Link to='/registered-data'>Registered Data</Link>
        </li>
        <li className={path === '/doctors' ? 'active' : ''}>
          <Link to='/doctors'>Doctors</Link>
        </li>
        <li className={path === '/departments' ? 'active' : ''}>
          <Link to='/departments'>Departments</Link>
        </li>
        <li className={path === '/appointments' ? 'active' : ''}>
          <Link to='/appointments'>Appointments</Link>
        </li>
      </ul>
    </div>
  );
};

export default Sidebar;
