import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

const BlogPostPage = () => {
    const { id } = useParams();

    // In a real app, you would fetch the post by ID from an API.
    // For now, we'll use static data or just display a generic template based on ID.

    // Replicating the data from BlogPage for simplicity (or moving it to a shared file would be better, but this is quicker)
    const blogPosts = [
        {
            id: 1,
            title: "Resume Mistakes to Avoid  in 2026",
            content: `
                <p>Creating a resume can be daunting, but avoiding common pitfalls is the first step to success. Here are the  some mistakes candidates make:</p>
                <h3>1. Typos and Grammatical Errors</h3>
                <p>A resume with errors screams lack of attention to detail. Always proofread multiple times.</p>
                <h3>2. One Size Fits All</h3>
                <p>Tailoring your resume to the job description is crucial. AI parsers look for specific keywords.</p>
                <h3>3. Unprofessional Email Addresses</h3>
                <p>Use a clean format like firstname.lastname@email.com.</p>
                <h3>4. Incomplete Contact information</h3>
                <p> Include your phone number and LinkedIn profile.</p>
                <h3>Conclusion</h3>
                <p>By avoiding these mistakes, you increase your chances of landing an interview significantly.</p>
            `,
            category: "Career Advice",
            date: "Jan 28, 2026",
            image: "https://placehold.co/600x400/1e293b/ffffff?text=Resume+Tips"
        },
        {
            id: 2,
            title: "How AI is Revolutionizing the Hiring Process",
            content: `<p>Artificial Intelligence is changing how companies find talent. Resume Xtract relies on advanced algorithms to match candidates with jobs. AI can analyze resumes and identify the most qualified candidates. This saves time and reduces the number of resumes that need to be reviewed. AI can also help companies find the best candidates for their jobs.</p>`,
            category: "Technology",
            date: "Jan 25, 2026",
            image: "https://placehold.co/600x400/2563eb/ffffff?text=AI+Hiring"
        },
        
    ];

    const post = blogPosts.find(p => p.id === parseInt(id));

    if (!post) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
                <h1 className="text-3xl font-bold text-slate-900 mb-4">Post Not Found</h1>
                <Link to="/blog" className="text-blue-600 hover:underline">Back to Blog</Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
            <article className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm overflow-hidden">
                <div className="h-64 sm:h-96 overflow-hidden relative">
                    <img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent flex items-end">
                        <div className="p-8 text-white">
                            <div className="text-sm font-medium mb-2 opacity-90">{post.category} • {post.date}</div>
                            <h1 className="text-3xl sm:text-4xl font-bold">{post.title}</h1>
                        </div>
                    </div>
                </div>

                <div className="p-8 sm:p-12">
                    <Link to="/blog" className="inline-flex items-center text-slate-500 hover:text-blue-600 mb-8 transition-colors">
                        <ArrowLeftIcon className="w-4 h-4 mr-2" />
                        Back to Articles
                    </Link>

                    <div
                        className="prose prose-slate max-w-none prose-headings:text-slate-900 prose-a:text-blue-600"
                        dangerouslySetInnerHTML={{ __html: post.content }} // Using simple HTML content
                    />
                    {/* Fallback content if post.content is short/missing in this demo */}
                    {!post.content && (
                        <div className="space-y-4 text-slate-700 leading-relaxed">
                            <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>
                            <p>Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.</p>
                        </div>
                    )}
                </div>
            </article>
        </div>
    );
};

export default BlogPostPage;
