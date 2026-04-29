
import React from 'react';

interface SectionTitleProps {
  title: string;
  subtitle: string;
}

const SectionTitle: React.FC<SectionTitleProps> = ({ title, subtitle }) => {
  return (
    <div className="text-center mb-12">
      <h2 className="text-3xl md:text-4xl font-bold text-brand-dark">
        {title}
      </h2>
      <p className="text-md text-brand-gray mt-2">{subtitle}</p>
      <div className="mt-4 w-24 h-1 bg-brand-yellow mx-auto rounded"></div>
    </div>
  );
};

export default SectionTitle;
