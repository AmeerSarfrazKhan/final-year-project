import React from 'react';
import { Link } from 'react-router-dom';

const BlogPage = () => {
    // Dummy blog data
    const blogPosts = [
        {
            id: 1,
            title: "Resume Mistakes to Avoid in 2026",
            excerpt: "Discover the common pitfalls that candidates make on their resumes and how to fix them to stand out to recruiters.",
            category: "Career Advice",
            date: "Jan 28, 2026",
            readTime: "5 min read",
            image: "https://placehold.co/600x400/1e293b/ffffff?text=Resume+Tips" // Placeholder image
        },
        {
            id: 2,
            title: "How AI is Revolutionizing the Hiring Process",
            excerpt: "Learn how Resume Xtract uses artificial intelligence to fairly and efficiently rank candidates based on skills.",
            category: "Technology",
            date: "Jan 25, 2026",
            readTime: "4 min read",
            image: "https://placehold.co/600x400/2563eb/ffffff?text=AI+Hiring"
        },
    ];

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="text-center mb-16">
                    <h1 className="text-4xl font-bold text-slate-900 mb-4">Resume Xtract Blog</h1>
                    <p className="text-xl text-slate-600 max-w-2xl mx-auto">
                        Insights, advice, and news to help you navigate your career and the hiring landscape.
                    </p>
                </div>

                {/* Blog Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {blogPosts.map((post) => (
                        <article key={post.id} className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col">
                            <div className="h-48 overflow-hidden">
                                <img
                                    src={post.image}
                                    alt={post.title}
                                    className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-300"
                                />
                            </div>
                            <div className="p-6 flex-1 flex flex-col">
                                <div className="flex items-center gap-2 text-sm text-blue-600 font-medium mb-3">
                                    <span>{post.category}</span>
                                    <span className="text-slate-300">•</span>
                                    <span className="text-slate-500 font-normal">{post.readTime}</span>
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 mb-2 leading-tight">
                                    {post.title}
                                </h3>
                                <p className="text-slate-600 mb-4 flex-1">
                                    {post.excerpt}
                                </p>
                                <div className="flex items-center justify-between text-sm text-slate-500 mt-auto pt-4 border-t border-slate-100">
                                    <span>{post.date}</span>
                                    <Link to={`/blog/${post.id}`} className="text-blue-600 font-medium hover:underline">Read more</Link>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default BlogPage;
