import { useState } from 'react';
import { petByKey, unsplash } from '../data/pets.js';

// Product photo; falls back to a photo of the pet type if the product has no image or it fails to load.
export default function ProductImage({ src, petType, alt, size = 'md' }) {
  const [failed, setFailed] = useState(false);
  const pet = petByKey[petType];
  const fallback = pet ? unsplash(pet.photo, 600) : '';
  const url = src && !failed ? src : fallback;
  return (
    <div className={`pimg pimg-${size}`} style={{ background: pet?.soft || '#eef' }}>
      {url && (
        <img
          src={url}
          alt={alt}
          loading="lazy"
          onError={() => (src && !failed ? setFailed(true) : null)}
        />
      )}
    </div>
  );
}
