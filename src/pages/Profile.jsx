import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

const Profile = () => {
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            setUser(JSON.parse(savedUser));
        } else {
            navigate('/login');
        }
    }, [navigate]);

    if (!user) return null;

    return (
        <div className="bg-dark min-vh-100 text-white">
            <Navbar />
            <div className="container py-5" style={{ marginLeft: 'auto', marginRight: 'auto', maxWidth: '800px', paddingLeft: '80px' }}>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="glass p-5 rounded-4 border border-secondary border-opacity-25 shadow-lg mt-5"
                    style={{ background: 'rgba(28, 31, 34, 0.65)', backdropFilter: 'blur(24px)' }}
                >
                    <div className="text-center mb-5">
                        <div
                            className="rounded-circle bg-primary bg-opacity-15 border border-primary border-opacity-50 d-inline-flex align-items-center justify-content-center text-primary fw-bold mb-4"
                            style={{ width: '100px', height: '100px', fontSize: '3rem' }}
                        >
                            {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <h1 className="display-5 fw-bold mb-0">{user.name}</h1>
                        <p className="text-muted text-uppercase tracking-widest small mt-2">Premium Member</p>
                    </div>

                    <div className="row g-4 justify-content-center">
                        <div className="col-md-10">
                            <div className="p-4 rounded-3 border border-secondary border-opacity-25 bg-black bg-opacity-25 mb-3">
                                <label className="text-muted small text-uppercase tracking-wider fw-bold mb-1">Email Address</label>
                                <p className="mb-0 fs-5">{user.email}</p>
                            </div>

                            <div className="p-4 rounded-3 border border-secondary border-opacity-25 bg-black bg-opacity-25 mb-3">
                                <label className="text-muted small text-uppercase tracking-wider fw-bold mb-1">Account Status</label>
                                <p className="mb-0 fs-5 text-success">Verified Account</p>
                            </div>

                            <button
                                onClick={() => {
                                    localStorage.removeItem('user');
                                    window.location.href = '/';
                                }}
                                className="btn btn-outline-danger w-100 py-3 rounded-pill fw-bold text-uppercase tracking-wider mt-4"
                            >
                                Log Out
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Profile;
