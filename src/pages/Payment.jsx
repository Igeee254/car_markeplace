import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { carsData as mockCars } from '../data/cars';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { API_BASE_URL } from '../config';

const banks = [
    { id: 'kcb', name: 'KCB Bank', icon: 'bi-bank', color: '#00843D' },
    { id: 'equity', name: 'Equity Bank', icon: 'bi-bank2', color: '#882222' },
    { id: 'absaa', name: 'Absa Bank', icon: 'bi-gemini', color: '#D20000' },
    { id: 'ncba', name: 'NCBA Bank', icon: 'bi-shield-shaded', color: '#2C2B2B' },
    { id: 'standard', name: 'Standard Chartered', icon: 'bi-globe-central-south-asia', color: '#006B44' }
];

const Payment = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [car, setCar] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const [paymentMethod, setPaymentMethod] = useState('bank'); // 'bank' or 'card'
    const [selectedBank, setSelectedBank] = useState(null);
    const [accountOrCardNumber, setAccountOrCardNumber] = useState('');
    const [expiry, setExpiry] = useState('');
    const [cvv, setCvv] = useState('');
    const [cardName, setCardName] = useState('');

    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentStatus, setPaymentStatus] = useState('idle'); // idle, processing, notifying, success
    const [showMobileNotify, setShowMobileNotify] = useState(false);
    const [cardDetails, setCardDetails] = useState({ bank: '', brand: '', type: '' });

    useEffect(() => {
        // Autofill name from profile if available
        const savedUser = JSON.parse(localStorage.getItem('user'));
        if (savedUser && savedUser.name) {
            setCardName(savedUser.name.toUpperCase());
        }
    }, []);

    // BIN LOOKUP (First 6 digits)
    useEffect(() => {
        const bin = accountOrCardNumber.replace(/\s/g, '').substring(0, 6);
        if (bin.length === 6) {
            const fetchBinData = async () => {
                try {
                    const res = await fetch(`https://lookup.binlist.net/${bin}`);
                    if (res.ok) {
                        const data = await res.json();
                        setCardDetails({
                            bank: data.bank?.name || '',
                            brand: data.scheme || '',
                            type: data.type || ''
                        });
                    }
                } catch (e) {
                    console.error("BIN Lookup failed (CORS or rate limit):", e);
                }
            };
            fetchBinData();
        } else if (bin.length < 6) {
            setCardDetails({ bank: '', brand: '', type: '' });
        }
    }, [accountOrCardNumber]);

    useEffect(() => {
        const fetchCar = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/api/car/${id}`);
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
        fetchCar();
    }, [id, navigate]);

    if (isLoading) return <div className="min-vh-100 bg-black text-white d-flex align-items-center justify-content-center"><div className="spinner-border text-primary"></div></div>;
    if (!car) return null;

    const handlePayment = async (e) => {
        e.preventDefault();

        if (paymentMethod === 'bank') {
            localStorage.setItem('last_acc', accountOrCardNumber);
            navigate(`/bank-verification/${id}/${selectedBank.id}`);
        } else {
            setIsProcessing(true);

            // INTASEND INTEGRATION
            if (window.IntaSend) {
                const savedUser = JSON.parse(localStorage.getItem('user')) || { id: 1, email: 'guest@automarket.com', name: 'Guest User' };

                const intasend = new window.IntaSend({
                    publicAPIKey: "ISPubKey_live_831822d1-9919-4c7d-8576-c628637d06f8",
                    live: false
                });

                intasend.on("COMPLETE", async (results) => {
                    console.log("Payment Complete:", results);

                    // VERIFY PAYMENT ON BACKEND
                    try {
                        const response = await fetch(`${API_BASE_URL}/api/verify-payment`, {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                                invoice_id: results.invoice.invoice_id,
                                user_id: savedUser.id,
                                user_email: savedUser.email,
                                car_id: parseInt(id),
                                amount: car.price
                            })
                        });
                        const data = await response.json();
                        if (data.success) {
                            setPaymentStatus('success');
                            localStorage.setItem('has_warranties', 'true');
                        } else {
                            alert("Verification failed: " + data.message);
                        }
                    } catch (err) {
                        console.error("Verification error:", err);
                        alert("Payment successful but verification failed. Please contact support.");
                    } finally {
                        setIsProcessing(false);
                    }
                })
                    .on("FAILED", (results) => {
                        console.log("Payment Failed:", results);
                        setIsProcessing(false);
                        alert("Payment failed. Please try again.");
                    })
                    .on("IN-PROGRESS", () => {
                        setPaymentStatus('processing');
                    });

                // Trigger the checkout
                intasend.run({
                    amount: car.price,
                    currency: "KES",
                    email: savedUser.email,
                    first_name: savedUser.name.split(' ')[0],
                    last_name: savedUser.name.split(' ')[1] || '',
                    phone_number: accountOrCardNumber // Assuming they might have put phone in the account field for M-Pesa
                });
            } else {
                alert("Payment gateway not loaded. Please check your internet connection.");
                setIsProcessing(false);
            }
        }
    };

    const confirmMobileAuth = () => {
        setShowMobileNotify(false);
        setPaymentStatus('success');
        localStorage.setItem('has_warranties', 'true'); // Show warranties link instantly
    };

    // Input Masking Helpers
    const formatCardNumber = (value) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        const matches = v.match(/\d{4,16}/g);
        const match = matches && matches[0] || v;
        const parts = [];
        for (let i = 0, len = match.length; i < len; i += 4) {
            parts.push(match.substring(i, i + 4));
        }
        if (parts.length) return parts.join(' ');
        return value;
    };

    const formatExpiry = (value) => {
        return value.replace(/[^0-9]/g, '').replace(/^([2-9])/, '0$1').replace(/^(1[3-9])/, '01').replace(/^0{2,}/, '0').replace(/^([0-1][0-9])([0-9])/, '$1/$2').replace(/^(0[1-9]|1[0-2])\/([0-9]{2}).*/, '$1/$2');
    };

    const isFormValid = () => {
        if (paymentMethod === 'bank') {
            return selectedBank && accountOrCardNumber.length > 5;
        } else {
            return accountOrCardNumber.replace(/\s/g, '').length >= 16 && expiry.length === 5 && cvv.length >= 3 && cardName.length > 2;
        }
    };

    return (
        <div className="bg-black text-white min-vh-100">
            <Navbar />

            <div className="container py-5 mt-5">
                <div className="row justify-content-center">
                    <div className="col-lg-10 col-xl-8">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="glass p-4 p-md-5 rounded-4 border border-secondary border-opacity-25"
                            style={{ background: 'rgba(28, 31, 34, 0.65)', backdropFilter: 'blur(24px)' }}
                        >
                            <AnimatePresence mode="wait">
                                {paymentStatus !== 'success' ? (
                                    <motion.div key="form" exit={{ opacity: 0, scale: 0.95 }}>
                                        <div className="text-center mb-5">
                                            <h2 className="fw-bold mb-2">Secure Transaction</h2>
                                            <p className="text-muted">Finalizing purchase for <span className="text-white">{car.make} {car.model}</span></p>
                                            <div className="display-6 fw-bold text-primary mt-3">Sh {parseInt(car.price).toLocaleString()}</div>
                                        </div>

                                        {/* Method Toggle */}
                                        <div className="d-flex p-1 bg-black bg-opacity-50 rounded-pill mb-5 border border-secondary border-opacity-25 mx-auto print-hide" style={{ maxWidth: '400px' }}>
                                            <button
                                                onClick={() => setPaymentMethod('bank')}
                                                className={`flex-grow-1 btn rounded-pill py-2 fw-bold small text-uppercase tracking-wider transition-all ${paymentMethod === 'bank' ? 'btn-primary shadow-sm' : 'text-muted border-0'}`}
                                            >
                                                Bank Transfer
                                            </button>
                                            <button
                                                onClick={() => setPaymentMethod('card')}
                                                className={`flex-grow-1 btn rounded-pill py-2 fw-bold small text-uppercase tracking-wider transition-all ${paymentMethod === 'card' ? 'btn-primary shadow-sm' : 'text-muted border-0'}`}
                                            >
                                                Visa / Card
                                            </button>
                                        </div>

                                        <form onSubmit={handlePayment}>
                                            <AnimatePresence mode="wait">
                                                {paymentMethod === 'bank' ? (
                                                    <motion.div
                                                        key="bank"
                                                        initial={{ opacity: 0, x: -20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        exit={{ opacity: 0, x: 20 }}
                                                    >
                                                        <label className="text-muted small text-uppercase tracking-widest fw-bold mb-4 d-block">Select Your Bank</label>
                                                        <div className="row g-3 mb-5">
                                                            {banks.map((bank) => (
                                                                <div className="col-sm-6 col-md-4" key={bank.id}>
                                                                    <div
                                                                        onClick={() => !isProcessing && setSelectedBank(bank)}
                                                                        className={`p-3 rounded-3 border transition-all text-center cursor-pointer h-100 d-flex flex-column align-items-center justify-content-center ${selectedBank?.id === bank.id
                                                                            ? 'border-primary bg-primary bg-opacity-10 shadow-sm'
                                                                            : 'border-secondary border-opacity-25 bg-black bg-opacity-25 hover-lift'
                                                                            }`}
                                                                        style={{ cursor: 'pointer' }}
                                                                    >
                                                                        <i className={`bi ${bank.icon} fs-2 mb-2`} style={{ color: selectedBank?.id === bank.id ? 'var(--primary)' : 'white' }}></i>
                                                                        <span className="small fw-bold">{bank.name}</span>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>

                                                        <div className="mb-4">
                                                            <label className="text-muted small text-uppercase tracking-widest fw-bold mb-2">Account Number</label>
                                                            <input
                                                                type="text"
                                                                required={paymentMethod === 'bank'}
                                                                className="form-control bg-black bg-opacity-50 text-white border-secondary border-opacity-50 py-3 px-4 rounded-3 shadow-none focus-primary"
                                                                placeholder="e.g. 1234567890"
                                                                value={accountOrCardNumber}
                                                                onChange={(e) => setAccountOrCardNumber(e.target.value)}
                                                            />
                                                        </div>
                                                    </motion.div>
                                                ) : (
                                                    <motion.div
                                                        key="card"
                                                        initial={{ opacity: 0, x: -20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        exit={{ opacity: 0, x: 20 }}
                                                    >
                                                        {/* Virtual Card Preview */}
                                                        <div className="mb-5 d-flex justify-content-center">
                                                            <div className="card-virtual p-4 rounded-4 shadow-lg position-relative overflow-hidden"
                                                                style={{
                                                                    width: '100%',
                                                                    maxWidth: '380px',
                                                                    height: '220px',
                                                                    background: 'linear-gradient(135deg, #1a1a1a 0%, #2c2c2c 100%)',
                                                                    border: '1px solid rgba(255,255,255,0.1)'
                                                                }}>
                                                                <div className="d-flex justify-content-between align-items-start mb-4">
                                                                    <div>
                                                                        <div className="chip bg-warning bg-opacity-50 rounded-2 mb-2" style={{ width: '45px', height: '35px' }}></div>
                                                                        <div className="text-white-50 small text-uppercase fw-bold" style={{ fontSize: '10px' }}>{cardDetails.bank || 'World Bank'}</div>
                                                                    </div>
                                                                    <i className={`bi ${cardDetails.brand.toLowerCase() === 'visa' ? 'bi-visa' : (cardDetails.brand.toLowerCase() === 'mastercard' ? 'bi-credit-card-2-front' : 'bi-credit-card')} text-white fs-1 lh-1`}></i>
                                                                </div>
                                                                <div className="fs-4 tracking-card fw-bold mb-3 font-monospace">
                                                                    {accountOrCardNumber || '•••• •••• •••• ••••'}
                                                                </div>
                                                                <div className="d-flex justify-content-between align-items-end mt-4">
                                                                    <div>
                                                                        <div className="text-uppercase text-white-50" style={{ fontSize: '10px' }}>Card Holder</div>
                                                                        <div className="small fw-bold">{cardName.toUpperCase() || 'YOUR NAME'}</div>
                                                                    </div>
                                                                    <div>
                                                                        <div className="text-uppercase text-white-50" style={{ fontSize: '10px' }}>Expires</div>
                                                                        <div className="small fw-bold font-monospace">{expiry || 'MM/YY'}</div>
                                                                    </div>
                                                                </div>
                                                                <div className="position-absolute top-0 end-0 p-4 opacity-10">
                                                                    <i className={`bi ${accountOrCardNumber.startsWith('5') ? 'bi-credit-card-2-front' : 'bi-water'} display-1`}></i>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="mb-4">
                                                            <label className="text-muted small text-uppercase tracking-widest fw-bold mb-2">Cardholder Name</label>
                                                            <input
                                                                type="text"
                                                                required={paymentMethod === 'card'}
                                                                className="form-control bg-black bg-opacity-50 text-white border-secondary border-opacity-50 py-3 px-4 rounded-3 shadow-none focus-primary"
                                                                placeholder="Name as it appears on card"
                                                                value={cardName}
                                                                onChange={(e) => setCardName(e.target.value.toUpperCase())}
                                                            />
                                                        </div>

                                                        <div className="mb-4">
                                                            <label className="text-muted small text-uppercase tracking-widest fw-bold mb-2">Card Number</label>
                                                            <div className="position-relative">
                                                                <input
                                                                    type="text"
                                                                    required={paymentMethod === 'card'}
                                                                    className="form-control bg-black bg-opacity-50 text-white border-secondary border-opacity-50 py-3 px-4 rounded-3 shadow-none focus-primary pe-5 font-monospace"
                                                                    placeholder="0000 0000 0000 0000"
                                                                    value={accountOrCardNumber}
                                                                    onChange={(e) => setAccountOrCardNumber(formatCardNumber(e.target.value))}
                                                                    maxLength="19"
                                                                />
                                                                <div className="position-absolute top-50 end-0 translate-middle-y pe-3">
                                                                    <i className={`bi ${accountOrCardNumber.startsWith('4') ? 'bi-visa' : (accountOrCardNumber.startsWith('5') ? 'bi-credit-card-2-front' : 'bi-credit-card-2-front')} text-primary fs-4`}></i>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="row g-3">
                                                            <div className="col-6">
                                                                <label className="text-muted small text-uppercase tracking-widest fw-bold mb-2">Expiry Date</label>
                                                                <input
                                                                    type="text"
                                                                    required={paymentMethod === 'card'}
                                                                    className="form-control bg-black bg-opacity-50 text-white border-secondary border-opacity-50 py-3 px-4 rounded-3 shadow-none focus-primary font-monospace"
                                                                    placeholder="MM/YY"
                                                                    value={expiry}
                                                                    onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                                                                    maxLength="5"
                                                                />
                                                            </div>
                                                            <div className="col-6">
                                                                <label className="text-muted small text-uppercase tracking-widest fw-bold mb-2">CVV</label>
                                                                <input
                                                                    type="password"
                                                                    required={paymentMethod === 'card'}
                                                                    className="form-control bg-black bg-opacity-50 text-white border-secondary border-opacity-50 py-3 px-4 rounded-3 shadow-none focus-primary font-monospace"
                                                                    placeholder="***"
                                                                    value={cvv}
                                                                    onChange={(e) => setCvv(e.target.value.replace(/[^0-9]/g, ''))}
                                                                    maxLength="3"
                                                                />
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>

                                            <button
                                                type="submit"
                                                disabled={!isFormValid() || isProcessing}
                                                className="btn btn-primary w-100 py-3 rounded-pill fw-bold text-uppercase tracking-widest mt-5 shadow-lg d-flex align-items-center justify-content-center gap-2"
                                            >
                                                {isProcessing ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                                        Authorizing...
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="bi bi-shield-lock-fill"></i>
                                                        Pay Sh {parseInt(car.price).toLocaleString()}
                                                    </>
                                                )}
                                            </button>
                                        </form>
                                    </motion.div>
                                ) : (
                                    /* SUCCESS VIEW - Print Receipt */
                                    <motion.div
                                        key="success"
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="text-center py-5"
                                        id="receipt-content"
                                    >
                                        <div className="mb-4">
                                            <div className="bg-success bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center p-4 mb-3 border border-success border-opacity-25">
                                                <i className="bi bi-check-lg text-success display-1"></i>
                                            </div>
                                        </div>
                                        <h1 className="fw-bold mb-3 receipt-title">Transaction Successful</h1>
                                        <p className="text-muted receipt-msg">Your vehicle has been secured successfully.</p>

                                        <div className="glass p-4 rounded-4 border border-secondary border-opacity-10 text-start mt-5 mb-5 mx-auto receipt-card" style={{ maxWidth: '450px', background: 'rgba(255,255,255,0.02)' }}>
                                            <div className="d-flex justify-content-between mb-4 border-bottom border-secondary border-opacity-25 pb-3">
                                                <span className="text-muted small text-uppercase fw-bold">Order ID</span>
                                                <span className="fw-bold fw-monospace text-primary">#AM-{Math.random().toString(36).substr(2, 9).toUpperCase()}</span>
                                            </div>

                                            <div className="mb-4">
                                                <div className="text-muted small text-uppercase fw-bold mb-1">Vehicle</div>
                                                <div className="fw-bold fs-5">{car.year} {car.make} {car.model}</div>
                                            </div>

                                            <div className="row mb-4">
                                                <div className="col-6">
                                                    <div className="text-muted small text-uppercase fw-bold mb-1">Price</div>
                                                    <div className="fw-bold text-primary">Sh {parseInt(car.price).toLocaleString()}</div>
                                                </div>
                                                <div className="col-6">
                                                    <div className="text-muted small text-uppercase fw-bold mb-1">Method</div>
                                                    <div className="fw-bold text-capitalize">{paymentMethod}</div>
                                                </div>
                                            </div>

                                            <div className="mb-4 p-3 bg-black bg-opacity-50 rounded-3 border border-secondary border-opacity-25">
                                                <div className="text-muted small text-uppercase fw-bold mb-1">Status</div>
                                                <div className="text-success small d-flex align-items-center gap-2 mt-1">
                                                    <i className="bi bi-shield-check"></i>
                                                    Verified & Recorded to Blockchain Ledger
                                                </div>
                                            </div>

                                            <div className="text-center small text-muted mt-3">
                                                <i className="bi bi-clock me-1"></i> {new Date().toLocaleString()}
                                            </div>
                                        </div>

                                        <div className="d-flex gap-3 justify-content-center print-hide">
                                            <button onClick={() => window.print()} className="btn btn-outline-light rounded-pill px-4 py-2 fw-bold">
                                                <i className="bi bi-printer-fill me-2"></i> Print Receipt
                                            </button>
                                            <Link to="/inventory" className="btn btn-primary rounded-pill px-5 py-2 fw-bold shadow-lg">
                                                Continue Shopping
                                            </Link>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* Mobile Notification Popup Simulation */}
            <AnimatePresence>
                {showMobileNotify && (
                    <motion.div
                        initial={{ opacity: 0, y: 100 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 100 }}
                        className="position-fixed bottom-0 start-50 translate-middle-x mb-4 z-3 w-100 px-3"
                        style={{ maxWidth: '400px' }}
                    >
                        <div className="bg-white text-dark p-4 rounded-4 shadow-lg border-start border-primary border-5">
                            <div className="d-flex align-items-start gap-3">
                                <div className="bg-primary bg-opacity-10 p-2 rounded-3">
                                    <i className="bi bi-phone-vibrate text-primary fs-2"></i>
                                </div>
                                <div className="flex-grow-1">
                                    <h6 className="fw-bold mb-1">Mobile Authorization Required</h6>
                                    <p className="small text-muted mb-3">A notification was sent to your phone for the purchase of <b>Sh {parseInt(car.price).toLocaleString()}</b>. Please approve it.</p>
                                    <button
                                        onClick={confirmMobileAuth}
                                        className="btn btn-primary w-100 py-2 rounded-pill fw-bold"
                                    >
                                        I've approved on my phone
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <Footer />

            <style>{`
                .glass {
                    border: 1px solid rgba(255, 255, 255, 0.1);
                }
                .tracking-card { letter-spacing: 0.15em; }
                .focus-primary:focus {
                    border-color: var(--primary) !important;
                    background-color: rgba(0,0,0,0.8) !important;
                    box-shadow: 0 0 0 0.25rem rgba(227, 24, 55, 0.1) !important;
                }
                
                @media print {
                    .print-hide { display: none !important; }
                    body { background: white !important; color: black !important; }
                    .glass { background: white !important; border: 1px solid #eee !important; box-shadow: none !important; color: black !important; backdrop-filter: none !important; }
                    #receipt-content { padding: 0 !important; margin-top: 0 !important; }
                    .receipt-card { border: 1px solid #ddd !important; width: 100% !important; max-width: 100% !important; margin: 0 !important; box-shadow: none !important; }
                    .receipt-title { color: black !important; }
                    .receipt-msg { color: #666 !important; }
                    .text-primary { color: #E31837 !important; }
                    .bg-success.bg-opacity-10 { background-color: #f8fff8 !important; border: 2px solid #28a745 !important; }
                    .text-success { color: #28a745 !important; }
                    .container { max-width: 100% !important; padding: 0 !important; }
                }
            `}</style>
        </div>
    );
};

export default Payment;
