import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import teslaHero from '../assets/tesla_style_hero_1775154304167.png';


const Login = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const returnTo = location.state?.from || '/inventory';

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isAuthenticating, setIsAuthenticating] = useState(false);
    const [authSuccess, setAuthSuccess] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsAuthenticating(true);
        setErrorMsg('');

        try {
            const apiBase = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
            const res = await fetch(`${apiBase}/api/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();

            if (res.ok && data.success) {
                setAuthSuccess(true);
                // Optionally save user info
                localStorage.setItem("user", JSON.stringify(data.user));
                setTimeout(() => {
                    navigate(returnTo);
                }, 800);
            } else {
                setErrorMsg(data.message || "Invalid credentials");
                setIsAuthenticating(false);
            }
        } catch (err) {
            console.error(err);
            setErrorMsg("Network error. Check if backend is running.");
            setIsAuthenticating(false);
        }
    };

    return (
        <section className="min-vh-100 position-relative overflow-hidden d-flex align-items-center justify-content-center bg-dark">

            {/* Elegant Cinematic Background */}
            <div className="position-absolute top-0 start-0 w-100 h-100 z-0">
                <img
                    src={teslaHero}
                    alt="Luxury Showroom Background"
                    className="w-100 h-100 object-fit-cover"
                    style={{ filter: 'brightness(0.2) blur(8px) saturate(1.2)' }}
                />
                <div className="position-absolute w-100 h-100 top-0 start-0" style={{ background: 'linear-gradient(135deg, rgba(15,17,19,0.9) 0%, rgba(15,17,19,0.4) 100%)' }}></div>
            </div>

            {/* Premium Glass Dashboard Container */}
            <motion.div
                className="container position-relative z-1"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, ease: "easeOut" }}
                style={{ maxWidth: '450px' }}
            >
                <div className="glass p-5 rounded-4 shadow-lg border border-secondary border-opacity-25" style={{ background: 'rgba(28, 31, 34, 0.65)', backdropFilter: 'blur(24px)' }}>

                    {/* Header */}
                    <div className="text-center mb-5">
                        <Link to="/" className="text-decoration-none d-inline-block mb-4">
                            <i className="bi bi-car-front text-primary display-4"></i>
                        </Link>
                        <h2 className="text-white fw-light tracking-tight mb-2" style={{ letterSpacing: '-0.02em' }}>Welcome Back</h2>
                        <p className="text-muted small text-uppercase tracking-wider">Sign in to your AutoMarket account</p>
                    </div>

                    <form onSubmit={handleLogin}>

                        {errorMsg && (
                            <div className="alert alert-danger bg-danger bg-opacity-25 text-danger border-danger border-opacity-50 py-2 px-3 small rounded-3 mb-3">
                                {errorMsg}
                            </div>
                        )}

                        <div className="mb-4">
                            <label className="text-muted small text-uppercase tracking-wider fw-bold mb-2">Email Address</label>
                            <input
                                type="email"
                                className="form-control bg-transparent text-white border-secondary border-opacity-50 py-3 px-4 shadow-none premium-input"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="mb-5">
                            <div className="d-flex justify-content-between mb-2">
                                <label className="text-muted small text-uppercase tracking-wider fw-bold">Password</label>
                                <a href="#" className="text-primary small text-decoration-none hover-primary transition">Forgot?</a>
                            </div>
                            <input
                                type="password"
                                className="form-control bg-transparent text-white border-secondary border-opacity-50 py-3 px-4 shadow-none premium-input"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        {/* Sign In Button */}
                        <div className="d-grid gap-2 mb-4">
                            <button
                                type="submit"
                                className="btn btn-primary rounded-pill py-3 fw-bold text-uppercase tracking-wider position-relative overflow-hidden"
                                disabled={isAuthenticating}
                            >
                                <AnimatePresence mode="wait">
                                    {!isAuthenticating ? (
                                        <motion.span key="text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                            Sign In
                                        </motion.span>
                                    ) : authSuccess ? (
                                        <motion.span key="success" initial={{ scale: 0 }} animate={{ scale: 1 }} className="d-flex align-items-center justify-content-center gap-2">
                                            <i className="bi bi-check2-circle fs-5"></i> Verified
                                        </motion.span>
                                    ) : (
                                        <motion.span key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                            <div className="spinner-border spinner-border-sm text-white" role="status"></div>
                                        </motion.span>
                                    )}
                                </AnimatePresence>
                            </button>
                        </div>

                        {/* Divider */}
                        <div className="position-relative text-center mb-4 mt-2">
                            <hr className="border-secondary opacity-25" />
                            <span className="position-absolute top-50 start-50 translate-middle px-3 text-muted small bg-dark" style={{ backgroundColor: '#1C1F22 !important' }}>OR</span>
                        </div>

                        {/* Browse as Guest */}
                        <div className="d-grid gap-2 mb-4">
                            <Link to="/inventory" className="btn bg-transparent border border-secondary border-opacity-50 text-white rounded-pill py-3 fw-bold text-uppercase tracking-wider hover-lift">
                                Browse as Guest
                            </Link>
                        </div>

                        {/* Minimalist Social Logins */}
                        <div className="d-flex justify-content-center gap-3">
                            <button type="button" className="btn btn-outline-secondary border-opacity-25 rounded-circle d-flex align-items-center justify-content-center hover-lift" style={{ width: '50px', height: '50px' }}>
                                <i className="bi bi-google text-white fs-5"></i>
                            </button>
                            <button type="button" className="btn btn-outline-secondary border-opacity-25 rounded-circle d-flex align-items-center justify-content-center hover-lift" style={{ width: '50px', height: '50px' }}>
                                <i className="bi bi-apple text-white fs-4"></i>
                            </button>
                        </div>

                        <div className="text-center mt-5">
                            <p className="text-muted small mb-0">Don't have an account? <Link to="/signup" className="text-white fw-bold text-decoration-none border-bottom border-primary pb-1 ms-1">Create one</Link></p>
                        </div>
                    </form>
                </div>
            </motion.div>

            <style>{`
                .premium-input {
                    transition: all 0.3s ease;
                    border-radius: 8px;
                }
                .premium-input:focus {
                    border-color: var(--primary) !important;
                    background-color: rgba(255, 255, 255, 0.05) !important;
                }
                .hover-lift {
                    transition: transform 0.2s ease, background-color 0.2s ease;
                }
                .hover-lift:hover {
                    transform: translateY(-2px);
                    background-color: rgba(255,255,255,0.05);
                }
            `}</style>
        </section>
    );
};

export default Login;
