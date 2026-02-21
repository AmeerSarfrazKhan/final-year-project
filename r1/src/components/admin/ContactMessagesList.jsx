import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { InboxIcon, EnvelopeIcon } from '@heroicons/react/24/solid';

const ContactMessagesList = () => {
    const [inquiries, setInquiries] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchInquiries = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/contact/all');
                setInquiries(response.data);
                setLoading(false);
            } catch (error) {
                console.error("Error fetching inquiries:", error);
                setLoading(false);
            }
        };
        fetchInquiries();
    }, []);

    const [searchTerm, setSearchTerm] = useState('');

    const filteredInquiries = inquiries.filter(inquiry =>
        inquiry.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inquiry.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inquiry.message?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div className="p-6 text-center">Loading inquiries...</div>;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden"
        >
            <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                    <InboxIcon className="w-6 h-6 text-blue-600" />
                    Contact Inquiries
                </h2>
                <input
                    type="text"
                    placeholder="Search inquiries..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 outline-none text-sm w-full sm:w-64"
                />
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-[600px]">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Sender</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Email</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Inquiry</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {filteredInquiries.map((inquiry, index) => (
                            <tr key={inquiry.id || index}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-bold">
                                    {inquiry.name}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                    <a href={`mailto:${inquiry.email}`} className="hover:text-blue-600 flex items-center gap-1">
                                        <EnvelopeIcon className="w-4 h-4" />
                                        {inquiry.email}
                                    </a>
                                </td>
                                <td className="px-6 py-4 text-sm text-slate-600 max-w-md" title={inquiry.message}>
                                    <div className="line-clamp-2">{inquiry.message}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                    {new Date(inquiry.created_at).toLocaleDateString()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {filteredInquiries.length === 0 && <div className="p-6 text-center text-slate-500">No inquiries match your search.</div>}
        </motion.div>
    );
};

export default ContactMessagesList;
