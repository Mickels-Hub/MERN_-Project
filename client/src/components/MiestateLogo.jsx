import React from 'react';

export default function MiestateLogo({ className = 'h-8 sm:h-9 w-auto' }) {
  return (
    <img
      src="/logo(1).svg"
      alt="MiEstate Logo"
      className={`${className} object-contain select-none shrink-0`}
    />
  );
}