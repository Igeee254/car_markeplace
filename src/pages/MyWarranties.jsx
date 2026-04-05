import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { API_BASE_URL } from '../config';

const MyWarranties = () => {
    const navigate = useNavigate();
    const [warranties, setWarranties] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] = useState(null);

    useEffect(() => {
        const savedUser = JSON.parse(localStorage.getItem('user'));
        if (!savedUser) {
            navigate('/signup');
            return;
        }
        setUser(savedUser);

        const fetchWarranties = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/api/my-warranties?email=${savedUser.email}`);
                const data = await response.json();
                if (data.success) {
                    setWarranties(data.warranties);
                }
            } catch (err) {
                console.error("Failed to fetch warranties:", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchWarranties();
    }, [navigate]);

    const calculateTimeRemaining = (endDate) => {
        const total = Date.parse(endDate) - Date.parse(new Date());
        if (total <= 0) return { expired: true };

        const days = Math.floor(total / (1000 * 60 * 60 * 24));
        const months = Math.floor(days / 30);
        const remainingDays = days % 30;

        return { months, days: remainingDays, expired: false, totalDays: days };
    };

    return (
        <div className="bg-black text-white min-vh-100 d-flex flex-column">
            <Navbar />

            <main className="flex-grow-1" style={{ paddingTop: '100px' }}>
                <div className="container py-5">
                    <div className="row mb-5 align-items-end">
                        <div className="col-lg-8">
                            <h1 className="display-4 fw-bold mb-2">My Warranties</h1>
                            <p className="text-muted lead">Exclusive protection plans and free services for your AutoMarket fleet.</p>
                        </div>
                        <div className="col-lg-4 text-lg-end">
                            <span className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 px-4 py-2 rounded-pill fw-bold">
                                {warranties.length} Active Protection Plans
                            </span>
                        </div>
                    </div>

                    {isLoading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" role="status"></div>
                            <p className="mt-3 text-muted">Retrieving active protection data...</p>
                        </div>
                    ) : warranties.length === 0 ? (
                        <div className="glass p-5 rounded-4 text-center border border-secondary border-opacity-10">
                            <i className="bi bi-shield-slash display-1 text-muted mb-4 d-block"></i>
                            <h3>No Active Warranties</h3>
                            <p className="text-muted mb-4">You haven't purchased any vehicles yet. Our premium warranties are automatically activated upon checkout.</p>
                            <Link to="/inventory" className="btn btn-primary rounded-pill px-5 py-2 fw-bold">Browse Inventory</Link>
                        </div>
                    ) : (
                        <div className="row g-4">
                            {warranties.map((warranty) => {
                                const time = calculateTimeRemaining(warranty.end_date);
                                return (
                                    <div className="col-lg-6" key={warranty.id}>
                                        <motion.div
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="glass p-4 p-md-5 rounded-4 border border-secondary border-opacity-25 h-100 position-relative overflow-hidden"
                                            style={{ background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(20px)' }}
                                        >
                                            {/* Decorative Background Icon */}
                                            <div className="position-absolute top-0 end-0 p-4 opacity-5 mt-4">
                                                <i className="bi bi-shield-fill-check display-1"></i>
                                            </div>

                                            <div className="d-flex align-items-center gap-4 mb-5">
                                                <div className="ratio ratio-1x1 rounded-3 overflow-hidden border border-secondary border-opacity-25" style={{ width: '100px' }}>
                                                    <img src={warranty.image_url || 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80'} className="object-fit-cover" alt="Car" />
                                                </div>
                                                <div>
                                                    <h3 className="fw-bold mb-1">{warranty.make} {warranty.model}</h3>
                                                    <span className={`badge ${time.expired ? 'bg-danger' : 'bg-primary'} shadow-lg py-2 px-4 rounded-pill fw-bold text-uppercase small`}>
                                                        {time.expired ? 'Warranty Voided' : 'Protection Active'}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="row g-4 mb-5">
                                                <div className="col-6">
                                                    <div className="p-3 bg-black bg-opacity-50 rounded-3 border border-secondary border-opacity-10 h-100 text-center">
                                                        <p className="text-muted small text-uppercase fw-bold mb-1">Time Remaining</p>
                                                        {time.expired ? (
                                                            <h4 className="fw-bold text-danger mb-0">Expired</h4>
                                                        ) : (
                                                            <h4 className="fw-bold mb-0 text-primary">
                                                                {time.months}m {time.days}d
                                                            </h4>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="col-6">
                                                    <div className="p-3 bg-black bg-opacity-50 rounded-3 border border-secondary border-opacity-10 h-100 text-center">
                                                        <p className="text-muted small text-uppercase fw-bold mb-1">Status</p>
                                                        <h4 className="fw-bold mb-0">{warranty.status.toUpperCase()}</h4>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mb-4">
                                                <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
                                                    <i className="bi bi-shield-lock text-success"></i> Insurance Details
                                                </h6>
                                                <div className="p-3 bg-black bg-opacity-25 rounded-3 border border-secondary border-opacity-10">
                                                    <div className="d-flex justify-content-between mb-2">
                                                        <span className="text-muted small">Provider</span>
                                                        <span className="small fw-bold">{warranty.insurance_company}</span>
                                                    </div>
                                                    <div className="d-flex justify-content-between">
                                                        <span className="text-muted small">Policy No.</span>
                                                        <span className="small fw-bold text-primary">{warranty.insurance_policy_no}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mb-4">
                                                <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
                                                    <i className="bi bi-calendar-check text-info"></i> Service Schedule
                                                </h6>
                                                <div className="p-3 bg-black bg-opacity-25 rounded-3 border border-secondary border-opacity-10">
                                                    <div className="d-flex justify-content-between">
                                                        <span className="text-muted small">Next Service Due</span>
                                                        <span className="small fw-bold text-info">
                                                            {new Date(warranty.service_due_date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mb-4">
                                                <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
                                                    <i className="bi bi-stars text-warning"></i> Inclusive Services
                                                </h6>
                                                <div className="d-flex flex-wrap gap-2">
                                                    {warranty.benefits.split(',').map((benefit, i) => (
                                                        <span key={i} className="badge bg-secondary bg-opacity-10 text-white-50 border border-secondary border-opacity-10 py-2 px-3 fw-light">
                                                            <i className="bi bi-check2-circle text-primary me-2"></i> {benefit.trim()}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                            <div className="mb-3 text-center">
                                                <span className="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 p-2 small w-100">
                                                    <i className="bi bi-check-circle-fill me-2"></i> Comprehensive Insurance Active
                                                </span>
                                            </div>

                                            <div className="mt-5 d-grid">
                                                <button disabled={time.expired} className="btn btn-outline-light rounded-pill py-3 fw-bold tracking-widest text-uppercase small hover-primary transition-all">
                                                    <i className="bi bi-tools me-2"></i> Request Free Service
                                                </button>
                                            </div>

                                            <div className="text-center mt-3">
                                                <p className="text-muted small mb-0">Expires on: {new Date(warranty.end_date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                            </div>
                                        </motion.div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </main>

            <Footer />
            <style>{`
                .glass { background: rgba(255, 255, 255, 0.05); }
                .hover-primary:hover { 
                    background-color: var(--primary) !important; 
                    border-color: var(--primary) !important;
                    box-shadow: 0 0 20px rgba(227, 24, 55, 0.3);
                }
                .tracking-widest { letter-spacing: 0.2em; }
            `}</style>
        </div>
    );
};

export default MyWarranties;
