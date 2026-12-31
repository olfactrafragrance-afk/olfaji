import React from 'react';
import { BlendBuilder } from '../components/storefront/BlendBuilder';

export const BlendsPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <BlendBuilder />
    </div>
  );
};
