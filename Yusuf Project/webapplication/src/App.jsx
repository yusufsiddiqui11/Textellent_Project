import React, { useState } from 'react';

const styles = {
  outer: {
    background: '#6C63FF',
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
  },
  card: {
    background: 'white',
    borderRadius: '16px',
    padding: '2rem 2.5rem',
    width: '100%',
    maxWidth: '420px',
  },
  heading: {
    fontSize: '22px',
    fontWeight: '700',
    color: '#1a1a1a',
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: '0.02em',
    margin: '0 0 4px',
    lineHeight: '1.3',
  },
  divider: {
    width: '36px',
    height: '3px',
    background: '#1a1a1a',
    margin: '10px auto',
    borderRadius: '2px',
  },
  subtitle: {
    color: '#6C63FF',
    fontSize: '15px',
    fontWeight: '600',
    textAlign: 'center',
    margin: '0 0 1.5rem',
  },
  row: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '10px',
    marginBottom: '10px',
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    border: '1px solid #d0d0d0',
    borderRadius: '6px',
    fontSize: '14px',
    color: '#333',
    boxSizing: 'border-box',
    outline: 'none',
    background: 'white',
    marginBottom: '10px',
  },
  tosWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '13px',
    color: '#555',
    margin: '6px 0 14px',
  },
  tosLink: {
    color: '#6C63FF',
    textDecoration: 'none',
  },
  submitBtn: {
    display: 'block',
    width: '100%',
    padding: '12px',
    background: 'linear-gradient(135deg, #b06fc0, #8b81e0, #6ac1db)',
    color: 'white',
    border: 'none',
    borderRadius: '30px',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    textAlign: 'center',
    letterSpacing: '0.01em',
  },
  submitBtnDisabled: {
    opacity: 0.7,
    cursor: 'not-allowed',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  modalBox: {
    background: 'white',
    borderRadius: '12px',
    padding: '1.5rem',
    width: '340px',
    maxWidth: '90vw',
  },
  modalTitle: {
    margin: '0 0 12px',
    fontSize: '17px',
    fontWeight: '600',
    color: '#1a1a1a',
  },
  modalHr: {
    border: 'none',
    borderTop: '1px solid #eee',
    margin: '0 0 12px',
  },
  modalField: {
    margin: '8px 0',
    fontSize: '14px',
    color: '#333',
  },
  modalLabel: {
    fontWeight: '600',
    color: '#555',
  },
  reasonText: {
    fontSize: '13px',
    color: '#777',
    marginTop: '10px',
  },
  closeBtn: {
    background: '#333',
    color: 'white',
    border: 'none',
    padding: '7px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    float: 'right',
    fontSize: '13px',
  },
};

const statusColors = {
  passed: 'green',
  failed: 'red',
  vetting: 'orange',
};

function App() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    companyName: '',
    website: '',
    email: '',
  });
  const [tosChecked, setTosChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [modalData, setModalData] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    const { firstName, lastName, companyName, website, email } = formData;
    if (!firstName || !lastName || !companyName || !website || !email) {
      alert('Please fill in all fields.');
      return;
    }
    if (!tosChecked) {
      alert('Please agree to the terms of service.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/v1/signup/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `${firstName} ${lastName}`,
          email,
          companyName,
          website,
        }),
      });
      const data = await response.json();
      setModalData(data);
      setShowModal(true);
    } catch (error) {
      console.error('Error submitting form:', error);
      alert('Failed to reach verification backend.');
    } finally {
      setLoading(false);
    }
  };

  const resultColor = modalData
    ? statusColors[(modalData.result || '').toLowerCase()] || '#333'
    : '#333';

  return (
    <div style={styles.outer}>
      <div style={styles.card}>
        <h1 style={styles.heading}>Unlock Powerful SMS<br />Marketing</h1>
        <div style={styles.divider} />
        <p style={styles.subtitle}>Start Your Free Trial Now</p>

        <div style={styles.row}>
          <input
            style={styles.input}
            type="text"
            name="firstName"
            placeholder="First Name"
            value={formData.firstName}
            onChange={handleChange}
          />
          <input
            style={styles.input}
            type="text"
            name="lastName"
            placeholder="Last Name"
            value={formData.lastName}
            onChange={handleChange}
          />
        </div>

        <input
          style={styles.input}
          type="text"
          name="companyName"
          placeholder="Business Name"
          value={formData.companyName}
          onChange={handleChange}
        />
        <input
          style={styles.input}
          type="url"
          name="website"
          placeholder="Business Website"
          value={formData.website}
          onChange={handleChange}
        />
        <input
          style={styles.input}
          type="email"
          name="email"
          placeholder="Business Email"
          value={formData.email}
          onChange={handleChange}
        />

        <label style={styles.tosWrapper}>
          <input
            type="checkbox"
            checked={tosChecked}
            onChange={(e) => setTosChecked(e.target.checked)}
            style={{ width: '15px', height: '15px', accentColor: '#6C63FF' }}
          />
          I agree to the <a href="#" style={styles.tosLink}>terms of service</a>
        </label>

        <button
          style={{
            ...styles.submitBtn,
            ...(loading ? styles.submitBtnDisabled : {}),
          }}
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? 'Verifying...' : 'Create My Account'}
        </button>
      </div>

      {/* Modal */}
      {showModal && modalData && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalBox}>
            <h3 style={styles.modalTitle}>Verification Assessment</h3>
            <hr style={styles.modalHr} />
            <div style={styles.modalField}>
              <span style={styles.modalLabel}>Spam:</span> {modalData.spam}
            </div>
            <div style={styles.modalField}>
              <span style={styles.modalLabel}>Confidence:</span> {modalData.confidence}
            </div>
            <div style={styles.modalField}>
              <span style={styles.modalLabel}>Result:</span>{' '}
              <strong style={{ color: resultColor }}>{modalData.result}</strong>
            </div>
            <p style={styles.reasonText}>
              <strong>Reason:</strong> {modalData.reason}
            </p>
            <button style={styles.closeBtn} onClick={() => setShowModal(false)}>
              Close
            </button>
            <div style={{ clear: 'both' }} />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;