import React, { useState } from 'react';

const ImageWithFallback = ({ src, fallbackPath, alt, className, loading = 'lazy' }) => {
  const [error, setError] = useState(false);

  return (
    <img
      src={error || !src ? fallbackPath : src}
      alt={alt || "Image"}
      className={className}
      loading={loading}
      onError={() => setError(true)}
    />
  );
};

export default ImageWithFallback;
