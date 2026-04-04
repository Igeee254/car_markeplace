import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { carsData as mockCars } from '../data/cars';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Pricing = () => {
    const { id } = useParams();
    const [car, setCar] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchCar = async () => {
            try {
                const apiBase = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
                const response = await fetch(`${apiBase}/api/car/${id}`);
                const data = await response.json();
                if (data.success) {
                    setCar(data.car);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchCar();
    }, [id]);

    if (isLoading) return <div className="min-vh-100 bg-black text-white d-flex align-items-center justify-content-center"><div className="spinner-border text-primary"></div></div>;
    if (!car) return <div className="min-vh-100 bg-dark text-white d-flex align-items-center justify-content-center"><h2>Car not found</h2></div>;

    const basePrice = parseInt(car.price);
    const monthlyLoan = Math.round(basePrice / 60 * 1.1);
    const dailyRent = Math.round(basePrice * 0.002);

    return (
        <div className="bg-black text-white min-vh-100">
            <Navbar />
            <div className="container py-5 mt-5">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-5"
                >
                    <h1 className="display-4 fw-bold mb-2">{car.make} {car.model}</h1>
                    <p className="text-muted tracking-widest text-uppercase small">Choose Your Ownership Experience</p>
                </motion.div>

                <div className="row g-4 justify-content-center">
                    {/* Full Purchase */}
                    <div className="col-lg-4">
                        <motion.div
                            whileHover={{ y: -10 }}
                            className="glass p-5 rounded-4 border border-secondary border-opacity-25 h-100 d-flex flex-column"
                            style={{ background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(10px)' }}
                        >
                            <div className="mb-4">
                                <i className="bi bi-cash-stack text-primary display-4"></i>
                            </div>
                            <h3 className="fw-bold mb-3">Full Ownership</h3>
                            <p className="text-muted small mb-4">Complete ownership with no recurring payments. Best value for long-term drivers.</p>
                            <div className="mt-auto">
                                <h2 className="display-6 fw-bold mb-4">Sh {basePrice.toLocaleString()}</h2>
                                <Link to={`/payment/${id}`} className="btn btn-primary w-100 py-3 rounded-pill fw-bold text-uppercase tracking-wider text-decoration-none d-inline-block text-center">Buy Now</Link>
                            </div>
                        </motion.div>
                    </div>

                    {/* Loan / Finance */}
                    <div className="col-lg-4">
                        <motion.div
                            whileHover={{ y: -10 }}
                            className="glass p-5 rounded-4 border border-primary border-opacity-50 h-100 d-flex flex-column position-relative overflow-hidden"
                            style={{ background: 'rgba(227, 24, 55, 0.05)', backdropFilter: 'blur(10px)' }}
                        >
                            <div className="position-absolute top-0 end-0 bg-primary text-white px-3 py-1 small fw-bold">POPULAR</div>
                            <div className="mb-4">
                                <i className="bi bi-percent text-primary display-4"></i>
                            </div>
                            <h3 className="fw-bold mb-3">Finance / Loan</h3>
                            <p className="text-muted small mb-4">Low monthly payments with 10% down payment options. 1.9% APR available.</p>
                            <div className="mt-auto">
                                <h2 className="display-6 fw-bold mb-0">Sh {monthlyLoan.toLocaleString()}</h2>
                                <p className="text-muted small mb-4">per month / 60 months</p>
                                <button className="btn btn-primary w-100 py-3 rounded-pill fw-bold text-uppercase tracking-wider shadow-lg">Start Finance</button>
                            </div>
                        </motion.div>
                    </div>

                    {/* Rental / Subscription */}
                    <div className="col-lg-4">
                        <motion.div
                            whileHover={{ y: -10 }}
                            className="glass p-5 rounded-4 border border-secondary border-opacity-25 h-100 d-flex flex-column"
                            style={{ background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(10px)' }}
                        >
                            <div className="mb-4">
                                <i className="bi bi-calendar-event text-primary display-4"></i>
                            </div>
                            <h3 className="fw-bold mb-3">Lease / Rent</h3>
                            <p className="text-muted small mb-4">Ultimate flexibility. Rent per day or sign a 12-month luxury subscription.</p>
                            <div className="mt-auto">
                                <h2 className="display-6 fw-bold mb-0">Sh {dailyRent.toLocaleString()}</h2>
                                <p className="text-muted small mb-4">per day</p>
                                <button className="btn btn-outline-light w-100 py-3 rounded-pill fw-bold text-uppercase tracking-wider">Book Rental</button>
                            </div>
                        </motion.div>
                    </div>
                </div>

                <div className="text-center mt-5 pt-4">
                    <Link to={`/car/${id}`} className="text-muted text-decoration-none small hover-white">
                        <i className="bi bi-chevron-left"></i> Back to Vehicle Details
                    </Link>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default Pricing;
