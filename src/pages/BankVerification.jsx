import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { carsData } from '../data/cars';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const bankBranding = {
    kcb: { name: 'KCB Bank', color: '#00843D', accent: '#FFD700', logo: 'bi-bank', desc: 'Secure Online Banking' },
    equity: { name: 'Equity Bank', color: '#882222', accent: '#FFFFFF', logo: 'bi-bank2', desc: 'EazzyNet Secure Payment' },
    absaa: { name: 'Absa Bank', color: '#D20000', accent: '#FFFFFF', logo: 'bi-gemini', desc: 'Online Transaction Portal' },
    ncba: { name: 'NCBA Bank', color: '#1A1A1A', accent: '#B5A264', logo: 'bi-shield-shaded', desc: 'Go for It - Secure Portal' },
    standard: { name: 'Standard Chartered', color: '#006B44', accent: '#0097D9', logo: 'bi-globe-central-south-asia', desc: 'SC Mobile Security' }
};

const BankVerification = () => {
    const { carId, bankId } = useParams();
    const navigate = useNavigate();
    const [car, setCar] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const bank = bankBranding[bankId];

    const [isVerifying, setIsVerifying] = useState(false);
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState('login'); // login, otp, success
    const accountNumber = localStorage.getItem('last_acc') || 'Unknown';

    useEffect(() => {
        const fetchCar = async () => {
            try {
                const apiBase = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
                const response = await fetch(`${apiBase}/api/car/${carId}`);
                const data = await response.json();
                if (data.success) {
                    setCar(data.car);
                } else {
                    navigate('/inventory');
                }
            } catch (err) {
                console.error(err);
                navigate('/inventory');
            } finally {
                setIsLoading(false);
            }
        };
        if (!bank) navigate('/inventory');
        else fetchCar();
    }, [carId, bank, navigate]);

    if (isLoading) return <div className="min-vh-100 bg-white d-flex align-items-center justify-content-center"><div className="spinner-border text-primary"></div></div>;
    if (!car || !bank) return null;

    const handleLogin = (e) => {
        e.preventDefault();
        setIsVerifying(true);
        setTimeout(() => {
            setIsVerifying(false);
            setStep('otp');
        }, 2000);
    };

    const handleOtp = async (e) => {
        e.preventDefault();
        setIsVerifying(true);

        const savedUser = JSON.parse(localStorage.getItem('user'));

        try {
            const apiBase = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
            await fetch(`${apiBase}/api/transaction`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    user_id: savedUser?.id || 1,
                    user_email: savedUser?.email || "guest@automarket.com",
                    car_id: parseInt(carId),
                    amount: car.price,
                    method: "bank",
                    bank_name: bank.name,
                    account_number: accountNumber,
                    receiver_account: `AutoMarket ${bank.name} Settlement A/C`
                })
            });
        } catch (err) {
            console.error("Failed to save transaction:", err);
        }

        setTimeout(() => {
            setIsVerifying(false);
            setStep('success');
            localStorage.setItem('has_warranties', 'true'); // Show warranties link instantly
        }, 2000);
    };

    return (
        <div className="min-vh-100" style={{ backgroundColor: '#f8f9fa', color: '#333' }}>
            {/* Bank Header */}
            <div className="py-3 shadow-sm sticky-top" style={{ backgroundColor: bank.color, color: bank.accent }}>
                <div className="container d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-3">
                        <i className={`bi ${bank.logo} fs-3`}></i>
                        <h4 className="mb-0 fw-bold">{bank.name}</h4>
                    </div>
                    <div className="small fw-semibold">{bank.desc}</div>
                </div>
            </div>

            <div className="container py-5">
                <div className="row justify-content-center">
                    <div className="col-md-6 col-lg-5">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white p-4 p-md-5 rounded-4 shadow-lg border-0"
                        >
                            <AnimatePresence mode='wait'>
                                {step === 'login' && (
                                    <motion.div key="login" exit={{ opacity: 0, x: -20 }}>
                                        <div className="text-center mb-4">
                                            <h5 className="fw-bold mb-1">Authorization Required</h5>
                                            <p className="text-muted small">Enter your bank credentials to authorize payment of **Sh {car.price.toLocaleString()}** to AutoMarket.</p>
                                        </div>
                                        <form onSubmit={handleLogin}>
                                            <div className="mb-3">
                                                <label className="form-label small fw-bold">Online Banking ID</label>
                                                <input type="text" required className="form-control py-2 shadow-none border-secondary border-opacity-25" placeholder="Customer / User ID" />
                                            </div>
                                            <div className="mb-4">
                                                <label className="form-label small fw-bold">Password / PIN</label>
                                                <input type="password" required className="form-control py-2 shadow-none border-secondary border-opacity-25" placeholder="••••••••" />
                                            </div>
                                            <button
                                                disabled={isVerifying}
                                                className="btn w-100 py-3 fw-bold text-uppercase tracking-widest border-0"
                                                style={{ backgroundColor: bank.color, color: bank.accent }}
                                            >
                                                {isVerifying ? <span className="spinner-border spinner-border-sm"></span> : 'Secure Sign In'}
                                            </button>
                                        </form>
                                    </motion.div>
                                )}

                                {step === 'otp' && (
                                    <motion.div key="otp" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                                        <div className="text-center mb-4">
                                            <div className="rounded-circle bg-light d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '60px', height: '60px' }}>
                                                <i className="bi bi-shield-check fs-2" style={{ color: bank.color }}></i>
                                            </div>
                                            <h5 className="fw-bold mb-1">Verify OTP</h5>
                                            <p className="text-muted small">We've sent a 6-digit code to your phone. Enter it below to complete the transaction.</p>
                                        </div>
                                        <form onSubmit={handleOtp}>
                                            <div className="mb-4">
                                                <input
                                                    type="text"
                                                    required
                                                    maxLength="6"
                                                    className="form-control py-3 text-center fs-4 tracking-widest shadow-none border-secondary border-opacity-25"
                                                    placeholder="0 0 0 0 0 0"
                                                    value={otp}
                                                    onChange={(e) => setOtp(e.target.value)}
                                                />
                                            </div>
                                            <button
                                                disabled={isVerifying || otp.length < 6}
                                                className="btn w-100 py-3 fw-bold text-uppercase tracking-widest border-0"
                                                style={{ backgroundColor: bank.color, color: bank.accent }}
                                            >
                                                {isVerifying ? <span className="spinner-border spinner-border-sm"></span> : 'Complete Payment'}
                                            </button>
                                            <p className="text-center mt-3 text-muted small">Didn't receive code? <span className="text-primary cursor-pointer">Resend OTP</span></p>
                                        </form>
                                    </motion.div>
                                )}

                                {step === 'success' && (
                                    <motion.div key="success" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
                                        <div className="mb-4">
                                            <div className="rounded-circle bg-success bg-opacity-10 d-inline-flex align-items-center justify-content-center" style={{ width: '80px', height: '80px' }}>
                                                <i className="bi bi-check-circle-fill text-success fs-1"></i>
                                            </div>
                                        </div>
                                        <h4 className="fw-bold mb-2">Transaction Approved</h4>
                                        <div className="bg-light rounded-3 p-4 mb-4 text-start mt-4">
                                            <div className="d-flex justify-content-between mb-2 small"><span className="text-muted">Amount:</span><span className="fw-bold">Sh {car.price.toLocaleString()}</span></div>
                                            <div className="d-flex justify-content-between mb-2 small"><span className="text-muted">From:</span><span className="fw-bold">****{accountNumber.slice(-4)}</span></div>
                                            <div className="d-flex justify-content-between mb-2 small"><span className="text-muted">To:</span><span className="fw-bold text-success">AutoMarket {bank.name} A/C</span></div>
                                            <div className="d-flex justify-content-between small"><span className="text-muted">Timestamp:</span><span className="fw-bold text-dark">{new Date().toLocaleString()}</span></div>
                                        </div>
                                        <div className="d-flex flex-column gap-3 mt-4 print-hide">
                                            <button
                                                onClick={() => window.print()}
                                                className="btn btn-outline-dark w-100 py-3 fw-bold text-uppercase tracking-widest"
                                            >
                                                <i className="bi bi-printer-fill me-2"></i> Download Receipt (PDF)
                                            </button>
                                            <button
                                                onClick={() => navigate('/inventory')}
                                                className="btn w-100 py-3 fw-bold text-uppercase tracking-widest border-0 text-white"
                                                style={{ backgroundColor: bank.color }}
                                            >
                                                Return to Merchant
                                            </button>
                                        </div>
                                        <style>{`
                                            @media print {
                                                .print-hide, .sticky-top, footer, .btn { display: none !important; }
                                                body { background: white !important; color: black !important; padding: 20px !important; }
                                                .bg-white { box-shadow: none !important; border: 1px solid #eee !important; }
                                                .bg-light { background: #f9f9f9 !important; border: 1px solid #ddd !important; }
                                                .text-muted, .text-success, .text-dark { color: black !important; }
                                                .rounded-4 { border-radius: 0 !important; }
                                            }
                                        `}</style>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    </div>
                </div>

                <div className="row justify-content-center mt-5">
                    <div className="col-md-8 text-center text-muted small">
                        <p>© {new Date().getFullYear()} {bank.name}. All Rights Reserved. Member KDIC. Regulated by the Central Bank of Kenya.</p>
                        <div className="d-flex justify-content-center gap-3">
                            <span>Privacy Policy</span>
                            <span>Security Center</span>
                            <span>Terms of Use</span>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default BankVerification;
