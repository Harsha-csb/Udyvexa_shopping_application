import { useState } from 'react';

const FALLBACK_IMAGE = '/product-placeholder.svg';

function StoreImage({ src, alt = '', ...imageProps }) {
  const [failedSrc, setFailedSrc] = useState('');
  const requestedSrc = typeof src === 'string' ? src.trim() : '';
  const hasUnencodedUrlCharacters = /[^\x20-\x7e]/.test(requestedSrc);
  const imageSrc = requestedSrc && requestedSrc !== failedSrc && !hasUnencodedUrlCharacters
    ? requestedSrc
    : FALLBACK_IMAGE;

  return (
    <img
      {...imageProps}
      src={imageSrc}
      alt={alt}
      onError={() => {
        if (imageSrc !== FALLBACK_IMAGE) setFailedSrc(requestedSrc);
      }}
    />
  );
}

export default StoreImage;
