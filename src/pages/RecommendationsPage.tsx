import React from 'react';
import { RecommendationsSection } from '../components/storefront/RecommendationsSection';

export const RecommendationsPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <RecommendationsSection />
    </div>
  );
};
