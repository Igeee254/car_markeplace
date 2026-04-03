import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const CarCard = ({ car }) => {
    // Standardize data for both mock and DB cars
    const price = car.price || 0;
    const mileage = car.mileage || '0';
    const fuelType = car.fuelType || car.fuel_type || 'Petrol';
    const transmission = car.transmission || 'Automatic';
    const location = car.location || 'Nairobi, KE';
    const image = car.image || car.image_url || 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80';

    return (
        <motion.div
            className="card bg-dark border border-secondary border-opacity-25 rounded-4 overflow-hidden h-100 hover-lift glass text-white"
            whileHover={{ y: -5 }}
            transition={{ duration: 0.2 }}
            style={{ background: 'rgba(28, 31, 34, 0.65)', backdropFilter: 'blur(10px)' }}
        >
            <Link to={`/car/${car.id}`} className="position-relative d-block text-decoration-none" style={{ height: '220px', backgroundColor: '#1C1F22' }}>
                <img
                    src={image}
                    alt={`${car.year} ${car.make} ${car.model}`}
                    className="w-100 h-100 object-fit-cover"
                    style={{ transition: 'all 0.3s', cursor: 'pointer' }}
                />
                <span className="badge bg-primary position-absolute top-0 end-0 m-3 px-3 py-2 rounded-pill shadow-sm fw-bold">
                    Sh {price.toLocaleString()}
                </span>
                <div className="position-absolute bottom-0 start-0 w-100 p-3 bg-gradient-to-t from-black to-transparent">
                    <span className="badge bg-dark bg-opacity-50 border border-secondary border-opacity-25 small">{fuelType}</span>
                </div>
            </Link>

            <div className="card-body p-4 d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                        <p className="text-muted small fw-bold mb-0 tracking-wider text-uppercase">{car.year} • {car.make}</p>
                        <h4 className="card-title fw-bold mb-0">{car.model}</h4>
                    </div>
                    {car.contact_info && (
                        <span className="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 small px-2">Verified Seller</span>
                    )}
                </div>

                <div className="d-flex gap-3 mb-4 text-muted small mt-3">
                    <div className="d-flex align-items-center gap-1">
                        <i className="bi bi-speedometer2"></i> {mileage.toLocaleString()} km
                    </div>
                    <div className="d-flex align-items-center gap-1 text-truncate">
                        <i className="bi bi-gear"></i> {transmission}
                    </div>
                </div>

                <div className="mt-auto pt-3 border-top border-secondary border-opacity-25 d-flex justify-content-between align-items-center">
                    <div className="text-muted small d-flex align-items-center gap-1">
                        <i className="bi bi-geo-alt text-primary"></i> {location}
                    </div>
                    <Link to={`/pricing/${car.id}`} className="btn btn-primary btn-sm rounded-pill px-4 fw-bold shadow-sm transition-all hover-glow">View Details</Link>
                </div>
            </div>
        </motion.div>
    );
};

export default CarCard;
