import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { StarIcon, ChatBubbleBottomCenterTextIcon } from '@heroicons/react/24/solid';

const ReviewsList = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReviews = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/feedback/all');
                setReviews(response.data);
                setLoading(false);
            } catch (error) {
                console.error("Error fetching reviews:", error);
                setLoading(false);
            }
        };
        fetchReviews();
    }, []);

    const [searchTerm, setSearchTerm] = useState('');

    const filteredReviews = reviews.filter(review =>
        review.user_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        review.comment?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        review.category?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div className="p-6 text-center">Loading reviews...</div>;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden"
        >
            <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                    <StarIcon className="w-6 h-6 text-yellow-500" />
                    Website Reviews
                </h2>
                <input
                    type="text"
                    placeholder="Search reviews..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-yellow-500 outline-none text-sm w-full sm:w-64"
                />
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-[600px]">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">User</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Rating</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Category</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Comment</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {filteredReviews.map((review, index) => (
                            <tr key={review.feedback_id || index}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-medium">
                                    {review.user_email}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center text-yellow-500">
                                        {[...Array(5)].map((_, i) => (
                                            <StarIcon
                                                key={i}
                                                className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400' : 'text-slate-200'}`}
                                            />
                                        ))}
                                        <span className="ml-2 text-sm text-slate-600 font-semibold">{review.rating}/5</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-50 text-blue-600 border border-blue-100">
                                        {review.category}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-slate-600 max-w-xs truncate" title={review.comment}>
                                    {review.comment}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                    {new Date(review.created_at).toLocaleDateString()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {filteredReviews.length === 0 && <div className="p-6 text-center text-slate-500">No reviews match your search.</div>}
        </motion.div>
    );
};

export default ReviewsList;
