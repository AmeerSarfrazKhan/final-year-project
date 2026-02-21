import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { StarIcon } from '@heroicons/react/24/solid';
import { StarIcon as StarIconOutline } from '@heroicons/react/24/outline';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { format } from 'date-fns';

const MyReviewsPage = () => {
    const { user } = useSelector((state) => state.auth);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState(null);

    // Form State
    const [rating, setRating] = useState(5);
    const [category, setCategory] = useState('General');
    const [comment, setComment] = useState('');

    useEffect(() => {
        if (user?.userId) {
            fetchReviews();
        }
    }, [user]);

    const fetchReviews = async () => {
        try {
            const response = await axios.get(`http://localhost:5000/api/feedback/my/${user.userId}`);
            setReviews(response.data);
        } catch (error) {
            console.error("Error fetching reviews:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(null);
        if (!comment.trim()) {
            setMessage({ type: 'error', text: 'Please enter a comment.' });
            return;
        }

        setSubmitting(true);
        try {
            await axios.post('http://localhost:5000/api/feedback', {
                user_id: user.userId,
                rating,
                category,
                comment
            });

            setMessage({ type: 'success', text: 'Review submitted successfully!' });
            setComment('');
            setRating(5);
            fetchReviews(); // Refresh list
        } catch (error) {
            console.error("Error submitting review:", error);
            setMessage({ type: 'error', text: 'Failed to submit review.' });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-800">My Reviews & Feedback</h1>
                    <p className="text-slate-600 mt-2">Share your experience to help us improve Resume Xtract.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* --- Submit Form --- */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="lg:col-span-1"
                    >
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 sticky top-24">
                            <h2 className="text-xl font-bold text-slate-800 mb-4">Write a Review</h2>
                            <form onSubmit={handleSubmit} className="space-y-4">

                                {/* Rating */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Rating</label>
                                    <div className="flex gap-1">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                onClick={() => setRating(star)}
                                                className="focus:outline-none transition-transform hover:scale-110"
                                            >
                                                {star <= rating ? (
                                                    <StarIcon className="w-8 h-8 text-yellow-400" />
                                                ) : (
                                                    <StarIconOutline className="w-8 h-8 text-slate-300" />
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Category */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                                    <select
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value)}
                                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    >
                                        <option value="General">General Feedback</option>
                                        <option value="Feature Request">Feature Request</option>
                                        <option value="Bug Report">Bug Report</option>
                                        <option value="Appreciation">Appreciation</option>
                                    </select>
                                </div>

                                {/* Comment */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Your Feedback</label>
                                    <textarea
                                        rows="4"
                                        value={comment}
                                        onChange={(e) => setComment(e.target.value)}
                                        placeholder="Tell us what you think..."
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                                    ></textarea>
                                </div>

                                {/* Messages */}
                                <AnimatePresence>
                                    {message && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className={`p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
                                        >
                                            {message.text}
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors disabled:bg-slate-400"
                                >
                                    {submitting ? 'Submitting...' : 'Submit Review'}
                                </button>
                            </form>
                        </div>
                    </motion.div>

                    {/* --- Reviews List --- */}
                    <div className="lg:col-span-2 space-y-4">
                        <h2 className="text-xl font-bold text-slate-800">Your Past Reviews</h2>

                        {loading ? (
                            <p className="text-slate-500">Loading...</p>
                        ) : reviews.length === 0 ? (
                            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center">
                                <p className="text-slate-500">You haven't submitted any reviews yet.</p>
                            </div>
                        ) : (
                            reviews.map((review) => (
                                <motion.div
                                    key={review.feedback_id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-2">
                                            <span className={`px-2 py-1 rounded text-xs font-semibold 
                                                ${review.category === 'Bug Report' ? 'bg-red-100 text-red-700' :
                                                    review.category === 'Feature Request' ? 'bg-purple-100 text-purple-700' :
                                                        'bg-blue-100 text-blue-700'}`}>
                                                {review.category}
                                            </span>
                                            <span className="text-slate-400 text-sm">{format(new Date(review.created_at), 'MMM dd, yyyy')}</span>
                                        </div>
                                        <div className="flex">
                                            {[...Array(5)].map((_, i) => (
                                                <StarIcon
                                                    key={i}
                                                    className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400' : 'text-slate-200'}`}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                    <p className="text-slate-700 whitespace-pre-wrap">{review.comment}</p>
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MyReviewsPage;
