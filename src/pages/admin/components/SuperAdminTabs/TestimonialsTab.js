// eeep-frontend/src/pages/admin/components/SuperAdminTabs/TestimonialsTab.js
import React, { useState, useEffect } from 'react';
import { FaCheckCircle, FaTimesCircle, FaStar, FaEye, FaTrash, FaSpinner, FaFilter, FaSearch, FaComment, FaUserSecret } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../../config/api.config';

const TestimonialsTab = () => {
    const [testimonials, setTestimonials] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState('pending'); // 'pending', 'approved', 'all'
    const [searchTerm, setSearchTerm] = useState('');
    const [actionLoading, setActionLoading] = useState({});

    useEffect(() => {
        fetchTestimonials();
    }, [activeFilter]);

    const fetchTestimonials = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            let endpoint = `${API_URL}/testimonials/all`;

            if (activeFilter === 'pending') {
                endpoint = `${API_URL}/testimonials/pending`;
            } else if (activeFilter === 'approved') {
                // We'll filter from all testimonials
                endpoint = `${API_URL}/testimonials/all`;
            }

            const response = await fetch(endpoint, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();

            if (data.success) {
                let filteredTestimonials = data.data || [];

                if (activeFilter === 'approved') {
                    filteredTestimonials = filteredTestimonials.filter(t => t.isApproved);
                }

                setTestimonials(filteredTestimonials);
            } else {
                toast.error(data.error?.message || 'Failed to load testimonials');
            }
        } catch (error) {
            console.error('Error fetching testimonials:', error);
            toast.error('Failed to load testimonials');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id, featured = false) => {
        setActionLoading(prev => ({ ...prev, [id]: true }));
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/testimonials/${id}/approve`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ isFeatured: featured })
            });
            const data = await response.json();

            if (data.success) {
                toast.success(featured ? 'Testimonial approved and featured!' : 'Testimonial approved!');
                fetchTestimonials();
            } else {
                toast.error(data.error?.message || 'Failed to approve testimonial');
            }
        } catch (error) {
            console.error('Error approving testimonial:', error);
            toast.error('Failed to approve testimonial');
        } finally {
            setActionLoading(prev => ({ ...prev, [id]: false }));
        }
    };

    const handleFeature = async (id, featured) => {
        setActionLoading(prev => ({ ...prev, [id]: true }));
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/testimonials/${id}/feature`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ featured })
            });
            const data = await response.json();

            if (data.success) {
                toast.success(featured ? 'Testimonial featured on homepage!' : 'Testimonial removed from featured');
                fetchTestimonials();
            } else {
                toast.error(data.error?.message || 'Failed to update testimonial');
            }
        } catch (error) {
            console.error('Error featuring testimonial:', error);
            toast.error('Failed to update testimonial');
        } finally {
            setActionLoading(prev => ({ ...prev, [id]: false }));
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this testimonial? This action cannot be undone.')) {
            return;
        }

        setActionLoading(prev => ({ ...prev, [id]: true }));
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/testimonials/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();

            if (data.success) {
                toast.success('Testimonial deleted successfully');
                fetchTestimonials();
            } else {
                toast.error(data.error?.message || 'Failed to delete testimonial');
            }
        } catch (error) {
            console.error('Error deleting testimonial:', error);
            toast.error('Failed to delete testimonial');
        } finally {
            setActionLoading(prev => ({ ...prev, [id]: false }));
        }
    };

    const filteredTestimonials = testimonials.filter(testimonial => {
        if (!searchTerm) return true;

        const searchLower = searchTerm.toLowerCase();
        return (
            (testimonial.studentName && testimonial.studentName.toLowerCase().includes(searchLower)) ||
            (testimonial.comment && testimonial.comment.toLowerCase().includes(searchLower)) ||
            (testimonial.university && testimonial.university.toLowerCase().includes(searchLower))
        );
    });

    const renderStars = (rating) => {
        return Array.from({ length: 5 }, (_, i) => (
            <FaStar key={i} style={{ color: i < rating ? '#f39c12' : '#ddd', fontSize: '14px' }} />
        ));
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    return (
        <div className="testimonials-tab">
            <div className="tab-header">
                <h2><FaComment /> Testimonial Management</h2>
                <p>Review and manage student success stories</p>
            </div>

            <div className="filters-section">
                <div className="filter-buttons">
                    <button
                        className={`filter-btn ${activeFilter === 'pending' ? 'active' : ''}`}
                        onClick={() => setActiveFilter('pending')}
                    >
                        <FaEye /> Pending Review ({testimonials.filter(t => !t.isApproved).length})
                    </button>
                    <button
                        className={`filter-btn ${activeFilter === 'approved' ? 'active' : ''}`}
                        onClick={() => setActiveFilter('approved')}
                    >
                        <FaCheckCircle /> Approved ({testimonials.filter(t => t.isApproved).length})
                    </button>
                    <button
                        className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
                        onClick={() => setActiveFilter('all')}
                    >
                        <FaFilter /> All Testimonials ({testimonials.length})
                    </button>
                </div>

                <div className="search-box">
                    <FaSearch className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search testimonials..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <div className="loading-container">
                    <FaSpinner className="spinning" />
                    <p>Loading testimonials...</p>
                </div>
            ) : filteredTestimonials.length === 0 ? (
                <div className="empty-state">
                    <FaComment size={48} style={{ color: '#ddd', marginBottom: '16px' }} />
                    <h3>No testimonials found</h3>
                    <p>
                        {activeFilter === 'pending'
                            ? 'No pending testimonials for review'
                            : activeFilter === 'approved'
                                ? 'No approved testimonials yet'
                                : 'No testimonials found'}
                    </p>
                </div>
            ) : (
                <div className="testimonials-grid">
                    {filteredTestimonials.map(testimonial => (
                        <div key={testimonial.id} className={`testimonial-card ${testimonial.isApproved ? 'approved' : 'pending'}`}>
                            <div className="testimonial-header">
                                <div className="student-info">
                                    <div className="student-avatar">
                                        {testimonial.studentName?.charAt(0) || 'S'}
                                    </div>
                                    <div>
                                        <h4>
                                            {testimonial.studentName}
                                            {testimonial.studentName === 'Anonymous Student' && (
                                                <FaUserSecret style={{ marginLeft: '8px', color: '#666', fontSize: '12px' }} />
                                            )}
                                        </h4>
                                        <div className="meta-info">
                                            {testimonial.university && (
                                                <span className="university">{testimonial.university}</span>
                                            )}
                                            <span className="date">{formatDate(testimonial.createdAt)}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="rating">
                                    {renderStars(testimonial.rating || 5)}
                                </div>
                            </div>

                            <div className="testimonial-body">
                                <p className="comment">"{testimonial.comment}"</p>
                            </div>

                            <div className="testimonial-footer">
                                <div className="status-badge">
                                    {testimonial.isApproved ? (
                                        <>
                                            <FaCheckCircle style={{ color: '#27ae60', marginRight: '6px' }} />
                                            <span style={{ color: '#27ae60' }}>Approved</span>
                                            {testimonial.isFeatured && (
                                                <span className="featured-badge">
                                                    <FaStar /> Featured
                                                </span>
                                            )}
                                        </>
                                    ) : (
                                        <>
                                            <FaEye style={{ color: '#f39c12', marginRight: '6px' }} />
                                            <span style={{ color: '#f39c12' }}>Pending Review</span>
                                        </>
                                    )}
                                </div>

                                <div className="action-buttons">
                                    {!testimonial.isApproved ? (
                                        <>
                                            <button
                                                className="btn-approve"
                                                onClick={() => handleApprove(testimonial.id, false)}
                                                disabled={actionLoading[testimonial.id]}
                                            >
                                                {actionLoading[testimonial.id] ? <FaSpinner className="spinning" /> : <FaCheckCircle />}
                                                Approve
                                            </button>
                                            <button
                                                className="btn-approve-featured"
                                                onClick={() => handleApprove(testimonial.id, true)}
                                                disabled={actionLoading[testimonial.id]}
                                            >
                                                {actionLoading[testimonial.id] ? <FaSpinner className="spinning" /> : <FaStar />}
                                                Approve & Feature
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <button
                                                className={`btn-feature ${testimonial.isFeatured ? 'featured' : ''}`}
                                                onClick={() => handleFeature(testimonial.id, !testimonial.isFeatured)}
                                                disabled={actionLoading[testimonial.id]}
                                            >
                                                {actionLoading[testimonial.id] ? <FaSpinner className="spinning" /> : <FaStar />}
                                                {testimonial.isFeatured ? 'Unfeature' : 'Feature'}
                                            </button>
                                        </>
                                    )}
                                    <button
                                        className="btn-delete"
                                        onClick={() => handleDelete(testimonial.id)}
                                        disabled={actionLoading[testimonial.id]}
                                    >
                                        {actionLoading[testimonial.id] ? <FaSpinner className="spinning" /> : <FaTrash />}
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <style>{`
                .testimonials-tab {
                    padding: 24px;
                    background: #f8fafc;
                    min-height: 100vh;
                }
                
                .tab-header {
                    margin-bottom: 30px;
                }
                
                .tab-header h2 {
                    margin: 0 0 8px 0;
                    color: #1e293b;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                
                .tab-header p {
                    margin: 0;
                    color: #64748b;
                    font-size: 14px;
                }
                
                .filters-section {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 24px;
                    flex-wrap: wrap;
                    gap: 16px;
                }
                
                .filter-buttons {
                    display: flex;
                    gap: 10px;
                    flex-wrap: wrap;
                }
                
                .filter-btn {
                    padding: 8px 16px;
                    border: 2px solid #e2e8f0;
                    background: white;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 13px;
                    font-weight: 500;
                    transition: all 0.3s;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    color: #64748b;
                }
                
                .filter-btn:hover {
                    border-color: #cbd5e1;
                    transform: translateY(-1px);
                }
                
                .filter-btn.active {
                    background: #27ae60;
                    border-color: #27ae60;
                    color: white;
                }
                
                .search-box {
                    position: relative;
                    min-width: 250px;
                }
                
                .search-box input {
                    width: 100%;
                    padding: 10px 12px 10px 36px;
                    border: 1px solid #cbd5e1;
                    border-radius: 8px;
                    font-size: 13px;
                }
                
                .search-box input:focus {
                    outline: none;
                    border-color: #27ae60;
                    box-shadow: 0 0 0 3px rgba(39, 174, 96, 0.1);
                }
                
                .search-icon {
                    position: absolute;
                    left: 12px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: #94a3b8;
                    font-size: 14px;
                }
                
                .loading-container {
                    text-align: center;
                    padding: 60px;
                }
                
                .spinning {
                    animation: spin 1s linear infinite;
                    font-size: 24px;
                    color: #27ae60;
                }
                
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                
                .empty-state {
                    text-align: center;
                    padding: 60px 20px;
                    background: white;
                    border-radius: 16px;
                    border: 2px dashed #e2e8f0;
                }
                
                .empty-state h3 {
                    margin: 0 0 8px 0;
                    color: #1e293b;
                }
                
                .empty-state p {
                    margin: 0;
                    color: #64748b;
                    font-size: 14px;
                }
                
                .testimonials-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
                    gap: 20px;
                }
                
                .testimonial-card {
                    background: white;
                    border-radius: 16px;
                    padding: 20px;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
                    border-left: 4px solid;
                    transition: all 0.3s;
                }
                
                .testimonial-card.pending {
                    border-left-color: #f39c12;
                }
                
                .testimonial-card.approved {
                    border-left-color: #27ae60;
                }
                
                .testimonial-card:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 8px 24px rgba(0,0,0,0.1);
                }
                
                .testimonial-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    margin-bottom: 16px;
                }
                
                .student-info {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }
                
                .student-avatar {
                    width: 40px;
                    height: 40px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-weight: bold;
                    font-size: 16px;
                }
                
                .student-info h4 {
                    margin: 0 0 4px 0;
                    color: #1e293b;
                    font-size: 15px;
                    display: flex;
                    align-items: center;
                }
                
                .meta-info {
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                }
                
                .university {
                    font-size: 12px;
                    color: #64748b;
                    font-weight: 500;
                }
                
                .date {
                    font-size: 11px;
                    color: #94a3b8;
                }
                
                .rating {
                    display: flex;
                    gap: 2px;
                }
                
                .testimonial-body {
                    margin-bottom: 20px;
                }
                
                .comment {
                    margin: 0;
                    color: #334155;
                    font-size: 14px;
                    line-height: 1.6;
                    font-style: italic;
                }
                
                .testimonial-footer {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding-top: 16px;
                    border-top: 1px solid #e2e8f0;
                }
                
                .status-badge {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 12px;
                    font-weight: 500;
                }
                
                .featured-badge {
                    background: #fff8e8;
                    color: #e67e22;
                    padding: 2px 8px;
                    border-radius: 12px;
                    font-size: 10px;
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                    margin-left: 8px;
                }
                
                .action-buttons {
                    display: flex;
                    gap: 8px;
                }
                
                .action-buttons button {
                    padding: 6px 12px;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 12px;
                    font-weight: 500;
                    display: flex;
                    align-items: center;
                    gap: 5px;
                    transition: all 0.2s;
                }
                
                .action-buttons button:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }
                
                .btn-approve {
                    background: #27ae60;
                    color: white;
                }
                
                .btn-approve:hover:not(:disabled) {
                    background: #1e8449;
                }
                
                .btn-approve-featured {
                    background: #f39c12;
                    color: white;
                }
                
                .btn-approve-featured:hover:not(:disabled) {
                    background: #d68910;
                }
                
                .btn-feature {
                    background: #e2e8f0;
                    color: #64748b;
                }
                
                .btn-feature.featured {
                    background: #f39c12;
                    color: white;
                }
                
                .btn-feature:hover:not(:disabled) {
                    background: #cbd5e1;
                }
                
                .btn-feature.featured:hover:not(:disabled) {
                    background: #d68910;
                }
                
                .btn-delete {
                    background: #fee2e2;
                    color: #dc2626;
                }
                
                .btn-delete:hover:not(:disabled) {
                    background: #fecaca;
                }
                
                @media (max-width: 768px) {
                    .testimonials-tab {
                        padding: 16px;
                    }
                    
                    .filters-section {
                        flex-direction: column;
                        align-items: stretch;
                    }
                    
                    .search-box {
                        min-width: auto;
                    }
                    
                    .testimonials-grid {
                        grid-template-columns: 1fr;
                    }
                    
                    .testimonial-footer {
                        flex-direction: column;
                        align-items: stretch;
                        gap: 12px;
                    }
                    
                    .action-buttons {
                        justify-content: flex-end;
                    }
                }
            `}</style>
        </div>
    );
};

export default TestimonialsTab;