
import React from 'react';
import { MOCK_BLOGS } from '../constants';
import { BlogPost } from '../types';
import SectionTitle from '../components/SectionTitle';

const BlogCard: React.FC<{ post: BlogPost }> = ({ post }) => (
  <div className="bg-white rounded-lg shadow-lg overflow-hidden transform hover:-translate-y-1 transition-transform duration-300 flex flex-col">
    <img src={post.imageUrl} alt={post.title} className="w-full h-48 object-cover" />
    <div className="p-6 flex flex-col flex-grow">
      <h3 className="font-bold text-xl text-brand-dark">{post.title}</h3>
      <p className="text-brand-gray text-sm mt-2 flex-grow">{post.summary}</p>
      <div className="mt-4 pt-4 border-t border-gray-200 text-xs text-gray-500">
        Por {post.author}
      </div>
    </div>
  </div>
);

const BlogPage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SectionTitle title="Blog da Comunidade" subtitle="Histórias, dicas e receitas compartilhadas pelos moradores" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {MOCK_BLOGS.map((post) => (
          <BlogCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
};

export default BlogPage;
