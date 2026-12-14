import { Link } from 'react-router-dom';

const HomePage = (props) => {
  return (
    <div className='home-page'>
      {/* Top Utility Bar */}
      <div className='top-bar'>
        <div className='top-bar-left'>
          <span>EMERGENCY: +91 7425994177</span>
          <span>Open 24/7</span>
          <span>Kolhapur, Maharashtra</span>
        </div>
        <Link to='/dashboard' className='top-bar-link'>
          Patient Portal Login
        </Link>
      </div>

      {/* Main Hero Section */}
      <section className='hero-section'>
        <img
          src='/hero-doctor.jpg'
          alt='Doctor consulting with a smiling patient'
          className='hero-bg-image'
        />
        <div className='hero-overlay' />

        <div className='hero-container'>
          {/* Navbar */}
          <header className='hero-nav'>
            <Link to='/' className='brand-logo home-brand'>
              <span className='logo-icon'>+</span>
              <span>HealthCare</span>
            </Link>

            <nav className='hero-nav-links'>
              <Link to='/' className='hero-nav-link active'>
                Home
              </Link>
              <Link to='/patients' className='hero-nav-link'>
                Patients
              </Link>
              <Link to='/doctors' className='hero-nav-link'>
                Doctors
              </Link>
              <Link to='/appointments' className='hero-nav-link'>
                Appointments
              </Link>
              <Link to='/departments' className='hero-nav-link'>
                Departments
              </Link>
            </nav>
          </header>

          {/* Hero Content */}
          <div className='hero-main'>
            <p className='hero-eyebrow'>Private Healthcare Excellence</p>
            <h1 className='hero-title'>
              Modern Medicine.
              <br />
              Caring People.
            </h1>
            <p className='hero-subtitle'>
              World-class care with advanced technology and expert specialists
              focused on your well-being.
            </p>

            <div className='hero-buttons'>
              <button
                type='button'
                className='hero-btn-primary'
                onClick={props.onOpenRegistration}
              >
                Registration Form
              </button>
              <Link to='/dashboard' className='hero-btn-secondary'>
                Dashboard
              </Link>
            </div>

            {props.successMessage && (
              <div className='hero-success-banner' role='status'>
                <span>{props.successMessage}</span>
                <div className='hero-success-actions'>
                  <Link to='/registered-data' className='hero-success-link'>
                    View List
                  </Link>
                  <button
                    type='button'
                    className='hero-success-close'
                    onClick={props.onDismissSuccess}
                    aria-label='Dismiss message'
                  >
                    &times;
                  </button>
                </div>
              </div>
            )}

            <div className='hero-stats'>
              <div className='hero-stat'>
                <h3>25+</h3>
                <p>Years of Experience</p>
              </div>
              <div className='hero-stat'>
                <h3>50K+</h3>
                <p>Patients Treated</p>
              </div>
              <div className='hero-stat'>
                <h3>100+</h3>
                <p>Expert Doctors</p>
              </div>
              <div className='hero-stat'>
                <h3>4.8★</h3>
                <p>Patient Rating</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
