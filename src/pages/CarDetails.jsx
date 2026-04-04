import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { carsData as mockCars } from '../data/cars';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const CarDetails = () => {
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
                    const dbCar = data.car;
                    // Seeded cars (Admin user_id=1) get the premium layout
                    const isPremium = dbCar.user_id === 1;

                    setCar({
                        ...dbCar,
                        isPremium: isPremium,
                        image: dbCar.image_url,
                        fuelType: dbCar.fuel_type,
                        // Provide default details for consistency
                        details: dbCar.details ? JSON.parse(dbCar.details) : {
                            tagline: "Premium Selection",
                            sub_tagline: "Experience AutoMarket Quality",
                            description: dbCar.description || "A luxury vehicle verified by our experts.",
                            specs: { battery: "N/A", motor: "V6/V8 Biturbo", topSpeed: "250 km/h", weight: "3,800 LBS" }
                        }
                    });
                }
            } catch (err) {
                console.error("Fetch error:", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchCar();
    }, [id]);

    if (isLoading) {
        return (
            <div className="min-vh-100 bg-black text-white d-flex flex-column align-items-center justify-content-center">
                <div className="spinner-border text-primary mb-3"></div>
                <p className="text-muted tracking-widest text-uppercase small">Authenticating Vehicle Data...</p>
            </div>
        );
    }

    if (!car) {
        return (
            <div className="min-vh-100 bg-dark text-white d-flex flex-column align-items-center justify-content-center">
                <h2 className="fw-bold">Vehicle Not Found</h2>
                <Link to="/inventory" className="btn btn-outline-light mt-4 rounded-pill px-4">Return to Inventory</Link>
            </div>
        );
    }

    const isPremium = car.isPremium;
    const { details } = car;

    return (
        <div className="bg-black text-white min-vh-100 overflow-hidden" style={{ fontFamily: "'Inter', sans-serif" }}>
            <Navbar />

            {/* If it's a premium showcase car, use the artistic layout */}
            {isPremium ? (
                <>
                    {/* SECTION 1: Hero Showcase */}
                    <section className="position-relative min-vh-100 d-flex flex-column justify-content-center pt-5">
                        <div className="container position-relative z-1 pt-5 mt-5">
                            <div className="row justify-content-between align-items-center mb-4">
                                <div className="col-lg-7">
                                    <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }} className="display-2 fw-bold tracking-tighter" style={{ letterSpacing: '-0.04em' }}>
                                        {details.tagline}
                                    </motion.h1>
                                    <motion.h2 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.2 }} className="display-4 fw-light text-muted tracking-tight">
                                        {details.sub_tagline}
                                    </motion.h2>
                                </div>
                                <div className="col-lg-4 text-lg-end mt-4 mt-lg-0">
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
                                        <p className="small text-muted">{details.description}</p>
                                        <Link to={`/pricing/${car.id}`} className="btn btn-outline-light rounded-pill px-5 py-2 mt-3 text-uppercase tracking-wider small fw-bold hover-primary text-decoration-none d-inline-block">
                                            Check Pricing
                                        </Link>
                                    </motion.div>
                                </div>
                            </div>
                        </div>

                        <div className="position-relative w-100 mt-5 pt-5 flex-grow-1 d-flex align-items-end">
                            <motion.img initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.5, ease: "easeOut" }} src={car.image} className="w-100 object-fit-cover" style={{ height: '60vh', filter: 'brightness(0.7) contrast(1.2)', maskImage: 'linear-gradient(to top, black 50%, transparent 100%)' }} alt={car.model} />
                            <div className="position-absolute w-100 text-center top-0 start-0 z-n1" style={{ opacity: 0.05 }}>
                                <h1 className="fw-bolder m-0" style={{ fontSize: '15vw', whiteSpace: 'nowrap' }}>{car.make.toUpperCase()}</h1>
                            </div>
                        </div>
                    </section>
                </>
            ) : (
                /* Dynamic User-Submitted Car Layout */
                <section className="pt-5 mt-5">
                    <div className="container py-5 mt-5">
                        <div className="row g-5">
                            <div className="col-lg-8">
                                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="position-relative ratio ratio-16x9 rounded-4 overflow-hidden border border-secondary border-opacity-25 shadow-lg">
                                    <img src={car.image} className="object-fit-cover" alt={car.model} />
                                    <div className="position-absolute top-0 end-0 m-4">
                                        <span className="badge bg-primary fs-4 px-4 py-3 rounded-4 shadow-lg">Sh {parseInt(car.price).toLocaleString()}</span>
                                    </div>
                                </motion.div>

                                <div className="mt-5 glass p-4 p-md-5 rounded-4 border border-secondary border-opacity-25" style={{ background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(20px)' }}>
                                    <h2 className="fw-bold mb-4">Vehicle Description</h2>
                                    <p className="lead text-muted" style={{ lineHeight: '1.8' }}>{car.description || "No description provided for this premium listing."}</p>

                                    <div className="row g-4 mt-4 py-4 border-top border-secondary border-opacity-10">
                                        <div className="col-6 col-md-3">
                                            <p className="text-muted small text-uppercase fw-bold mb-1">Mileage</p>
                                            <h5 className="fw-bold">{car.mileage?.toLocaleString()} km</h5>
                                        </div>
                                        <div className="col-6 col-md-3">
                                            <p className="text-muted small text-uppercase fw-bold mb-1">Fuel Type</p>
                                            <h5 className="fw-bold">{car.fuelType}</h5>
                                        </div>
                                        <div className="col-6 col-md-3">
                                            <p className="text-muted small text-uppercase fw-bold mb-1">Year</p>
                                            <h5 className="fw-bold">{car.year}</h5>
                                        </div>
                                        <div className="col-6 col-md-3">
                                            <p className="text-muted small text-uppercase fw-bold mb-1">Condition</p>
                                            <h5 className="fw-bold text-success">Verified</h5>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="col-lg-4">
                                <div className="sticky-top" style={{ top: '120px' }}>
                                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass p-4 rounded-4 border border-primary border-opacity-25 shadow-glow" style={{ background: 'rgba(227, 24, 55, 0.05)', backdropFilter: 'blur(30px)' }}>
                                        <h3 className="fw-bold mb-1">{car.make} {car.model}</h3>
                                        <p className="text-muted small mb-4">Listed on {new Date(car.created_at).toLocaleDateString()}</p>

                                        <div className="card bg-black bg-opacity-50 border-0 rounded-4 p-4 mb-4">
                                            <div className="d-flex align-items-center gap-3 mb-4">
                                                <div className="rounded-circle bg-primary bg-opacity-20 d-flex align-items-center justify-content-center" style={{ width: '50px', height: '50px' }}>
                                                    <i className="bi bi-person-badge text-primary fs-3"></i>
                                                </div>
                                                <div>
                                                    <h6 className="fw-bold mb-0">Verified Seller</h6>
                                                    <p className="text-muted small mb-0">AutoMarket Premium Member</p>
                                                </div>
                                            </div>

                                            <div className="d-grid gap-3">
                                                <a href={`tel:${car.contact_info}`} className="btn btn-primary rounded-pill py-3 fw-bold d-flex align-items-center justify-content-center gap-2">
                                                    <i className="bi bi-telephone-fill"></i> Call Seller
                                                </a>
                                                <a href={`https://wa.me/${car.contact_info?.replace(/[^0-9]/g, '')}`} target="_blank" className="btn btn-success rounded-pill py-3 fw-bold d-flex align-items-center justify-content-center gap-2">
                                                    <i className="bi bi-whatsapp"></i> WhatsApp
                                                </a>
                                            </div>
                                        </div>

                                        <p className="text-muted small text-center mb-0">
                                            <i className="bi bi-shield-check text-success me-1"></i>
                                            Safe Payment Guaranteed with AutoMarket
                                        </p>
                                    </motion.div>

                                    <div className="mt-4 glass p-4 rounded-4 border border-secondary border-opacity-10">
                                        <h6 className="fw-bold mb-3 text-uppercase small text-muted">Buyer Safety Tips</h6>
                                        <ul className="list-unstyled small text-muted mb-0">
                                            <li className="mb-2"><i className="bi bi-check2-circle text-primary me-2"></i> Inspect the vehicle in person</li>
                                            <li className="mb-2"><i className="bi bi-check2-circle text-primary me-2"></i> Verify documents before payment</li>
                                            <li><i className="bi bi-check2-circle text-primary me-2"></i> Use AutoMarket secure transfer</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* Common Specs Section for Premium only or as extra info */}
            {isPremium && (
                <section className="py-5 border-top border-secondary border-opacity-25" style={{ background: 'linear-gradient(180deg, #0a0a0a 0%, #111 100%)' }}>
                    <div className="container py-5">
                        <div className="row text-center text-lg-start g-4">
                            <div className="col-6 col-lg-3">
                                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} viewport={{ once: true }}>
                                    <p className="text-muted small text-uppercase tracking-wider mb-2">Battery / Engine</p>
                                    <h4 className="fw-light">{details.specs.battery}</h4>
                                </motion.div>
                            </div>
                            <div className="col-6 col-lg-3">
                                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} viewport={{ once: true }}>
                                    <p className="text-muted small text-uppercase tracking-wider mb-2">Powertrain</p>
                                    <h4 className="fw-light">{details.specs.motor}</h4>
                                </motion.div>
                            </div>
                            <div className="col-6 col-lg-3">
                                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }} viewport={{ once: true }}>
                                    <p className="text-muted small text-uppercase tracking-wider mb-2">Top Speed</p>
                                    <h4 className="fw-light">{details.specs.topSpeed}</h4>
                                </motion.div>
                            </div>
                            <div className="col-6 col-lg-3">
                                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }} viewport={{ once: true }}>
                                    <p className="text-muted small text-uppercase tracking-wider mb-2">Weight</p>
                                    <h4 className="fw-light">{details.specs.weight}</h4>
                                </motion.div>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            <Footer />

            <style>{`
                .shadow-glow {
                    box-shadow: 0 0 40px rgba(227, 24, 55, 0.1);
                }
                .tracking-widest { letter-spacing: 0.2em; }
            `}</style>
        </div>
    );
};

export default CarDetails;
