import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { motion, AnimatePresence } from 'framer-motion';

import { API_BASE_URL } from '../config';

const SellCar = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [formData, setFormData] = useState({
        make: '',
        model: '',
        year: '',
        mileage: '',
        fuel_type: 'Petrol',
        price: '',
        description: '',
        contact_info: ''
    });

    const [images, setImages] = useState([]);
    const [previews, setPreviews] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState('');
    const fileInputRef = useRef(null);

    useEffect(() => {
        const savedUser = JSON.parse(localStorage.getItem('user'));
        if (!savedUser) {
            navigate('/signup');
        } else {
            setUser(savedUser);
        }
    }, [navigate]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;
        const newFiles = files.slice(0, 6 - images.length);
        setImages(prev => [...prev, ...newFiles]);
        const newPreviews = newFiles.map(file => URL.createObjectURL(file));
        setPreviews(prev => [...prev, ...newPreviews]);
    };

    const removeImage = (index) => {
        const newImages = [...images];
        const newPreviews = [...previews];
        URL.revokeObjectURL(newPreviews[index]);
        newImages.splice(index, 1);
        newPreviews.splice(index, 1);
        setImages(newImages);
        setPreviews(newPreviews);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setMessage('');

        try {
            const response = await fetch(`${API_BASE_URL}/api/list-car`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    user_id: user.id,
                    ...formData,
                    // In a real app we'd upload images to a server, here we'll use a placeholder for the demo
                    image_url: previews.length > 0 ? previews[0] : undefined
                })
            });

            const result = await response.json();
            if (result.success) {
                setMessage("Vehicle listed successfully! Redirecting to inventory...");
                setTimeout(() => navigate('/inventory'), 2000);
            } else {
                setMessage(result.message || "Failed to list vehicle");
            }
        } catch (err) {
            setMessage("Network error. Please try again.");
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-dark text-white min-vh-100 d-flex flex-column">
            <Navbar />

            <main className="flex-grow-1" style={{ paddingTop: '100px' }}>
                <div className="container py-5">

                    <div className="text-center mb-5">
                        <h1 className="display-5 fw-bold mb-3">Sell Your Car</h1>
                        <p className="text-muted lead">List your premium vehicle on the world's fastest growing AutoMarket in minutes.</p>
                    </div>

                    <div className="row justify-content-center">
                        <div className="col-lg-8">
                            <form onSubmit={handleSubmit} className="glass p-4 p-md-5 rounded-4 border border-secondary border-opacity-25" style={{ background: 'rgba(28, 31, 34, 0.65)', backdropFilter: 'blur(20px)' }}>

                                {message && (
                                    <div className={`alert ${message.includes('success') ? 'alert-success' : 'alert-danger'} mb-4 rounded-3 fw-bold`}>
                                        {message}
                                    </div>
                                )}

                                <h4 className="fw-bold mb-4 border-bottom border-secondary border-opacity-25 pb-3">Vehicle Details</h4>

                                <div className="row g-4 mb-5">
                                    <div className="col-md-6">
                                        <label className="form-label text-muted small fw-bold text-uppercase">Make</label>
                                        <select name="make" required onChange={handleInputChange} className="form-select bg-dark text-white border-secondary shadow-none py-3">
                                            <option value="">Select Make...</option>
                                            <option>Tesla</option>
                                            <option>Porsche</option>
                                            <option>BMW</option>
                                            <option>Mercedes-Benz</option>
                                            <option>Toyota</option>
                                            <option>Audi</option>
                                        </select>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label text-muted small fw-bold text-uppercase">Model</label>
                                        <input name="model" required type="text" onChange={handleInputChange} className="form-control bg-dark text-white border-secondary shadow-none py-3" placeholder="e.g. Model S Plaid" />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label text-muted small fw-bold text-uppercase">Year</label>
                                        <input name="year" required type="number" onChange={handleInputChange} className="form-control bg-dark text-white border-secondary shadow-none py-3" placeholder="2024" />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label text-muted small fw-bold text-uppercase">Mileage (km)</label>
                                        <input name="mileage" type="number" onChange={handleInputChange} className="form-control bg-dark text-white border-secondary shadow-none py-3" placeholder="12,000" />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label text-muted small fw-bold text-uppercase">Fuel Type</label>
                                        <select name="fuel_type" onChange={handleInputChange} className="form-select bg-dark text-white border-secondary shadow-none py-3">
                                            <option>Petrol</option>
                                            <option>Diesel</option>
                                            <option>Electric</option>
                                            <option>Hybrid</option>
                                        </select>
                                    </div>
                                </div>

                                <h4 className="fw-bold mb-4 border-bottom border-secondary border-opacity-25 pb-3">Pricing, Media & Contact</h4>

                                <div className="row g-4 mb-5">
                                    <div className="col-md-6">
                                        <label className="form-label text-muted small fw-bold text-uppercase">Asking Price (Sh)</label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-dark border-secondary text-muted">Sh</span>
                                            <input name="price" required type="number" onChange={handleInputChange} className="form-control bg-dark text-white border-secondary shadow-none py-3" placeholder="8,500,000" />
                                        </div>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label text-muted small fw-bold text-uppercase">Contact (WhatsApp/Phone)</label>
                                        <input name="contact_info" required type="text" onChange={handleInputChange} className="form-control bg-dark text-white border-secondary shadow-none py-3" placeholder="+254 7XX XXX XXX" />
                                    </div>
                                    <div className="col-12">
                                        <label className="form-label text-muted small fw-bold text-uppercase">Description</label>
                                        <textarea name="description" onChange={handleInputChange} className="form-control bg-dark text-white border-secondary shadow-none" rows="4" placeholder="Describe the condition, features, and history of your vehicle..."></textarea>
                                    </div>

                                    <div className="col-12">
                                        <label className="form-label text-muted small fw-bold text-uppercase d-block mb-3">Vehicle Photos</label>

                                        <div className="row g-3 mb-4">
                                            <AnimatePresence>
                                                {previews.map((preview, index) => (
                                                    <motion.div key={preview} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }} className="col-4 col-md-3">
                                                        <div className="position-relative ratio ratio-1x1 rounded-3 overflow-hidden border border-secondary shadow">
                                                            <img src={preview} alt="Upload Preview" className="object-fit-cover w-100 h-100" />
                                                            <button
                                                                type="button"
                                                                onClick={() => removeImage(index)}
                                                                className="btn btn-danger btn-sm position-absolute top-0 end-0 m-1 rounded-circle p-1 lh-1"
                                                            >
                                                                <i className="bi bi-x fs-6"></i>
                                                            </button>
                                                        </div>
                                                    </motion.div>
                                                ))}
                                            </AnimatePresence>

                                            {previews.length < 6 && (
                                                <div className="col-4 col-md-3">
                                                    <div
                                                        onClick={() => fileInputRef.current.click()}
                                                        className="ratio ratio-1x1 border border-secondary border-dashed rounded-3 d-flex flex-column align-items-center justify-content-center bg-dark bg-opacity-25 hover-lift cursor-pointer"
                                                        style={{ borderStyle: 'dashed', cursor: 'pointer' }}
                                                    >
                                                        <div className="d-flex flex-column align-items-center justify-content-center">
                                                            <i className="bi bi-camera-fill fs-3 text-muted mb-1"></i>
                                                            <span className="small text-muted fw-bold">Add</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <input type="file" ref={fileInputRef} onChange={handleFileChange} multiple accept="image/*" className="d-none" />

                                        <div onClick={() => fileInputRef.current.click()} className="border border-secondary border-opacity-50 border-dashed rounded-4 p-5 text-center bg-dark bg-opacity-50 transition-all hover-glow" style={{ borderStyle: 'dashed', cursor: 'pointer' }}>
                                            <i className="bi bi-images display-4 text-primary mb-3 d-block"></i>
                                            <h5 className="fw-bold">Upload Photos</h5>
                                            <p className="text-muted small mb-0">Tap here to select car photos or use your camera.</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="d-grid gap-2">
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="btn btn-primary btn-lg rounded-pill fw-bold py-3 text-uppercase tracking-widest shadow-lg d-flex align-items-center justify-content-center gap-2"
                                    >
                                        {isSubmitting ? <span className="spinner-border spinner-border-sm"></span> : <i className="bi bi-rocket-takeoff-fill"></i>}
                                        Publish Listing to Marketplace
                                    </button>
                                </div>

                            </form>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />

            <style>{`
                .hover-glow:hover {
                    border-color: var(--primary) !important;
                    background-color: rgba(227, 24, 55, 0.05) !important;
                    box-shadow: 0 0 20px rgba(227, 24, 55, 0.15);
                }
                .cursor-pointer { cursor: pointer; }
                .border-dashed { border-style: dashed !important; }
                .tracking-widest { letter-spacing: 0.1em; }
            `}</style>
        </div>
    );
};

export default SellCar;
