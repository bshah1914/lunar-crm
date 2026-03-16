import React from 'react';

const LoadingSpinner = ({ message }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      {message && (
        <p className="mt-3 text-sm text-secondary-500">{message}</p>
      )}
    </div>
  );
};

export default LoadingSpinner;
