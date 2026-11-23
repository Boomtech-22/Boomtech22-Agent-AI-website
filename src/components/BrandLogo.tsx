import React from 'react';

interface BrandLogoProps {
  inverted?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ inverted = false }) => {
  const logoSrc = inverted
    ? '/assets/aistudio/WhatsApp_Image_2026-04-30_at_5.02.200_PM_30a4eabd.jpeg'
    : '/assets/aistudio/WhatsApp_Image_2026-04-30_at_5.02.20_PM_10ff763a.jpeg';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <img
        src={logoSrc}
        alt="Boomtech22 Agency logo"
        referrerPolicy="no-referrer"
        className="h-9 w-auto rounded-md object-contain shrink-0"
      />
      <span
        className={`font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0 ${
          inverted ? 'text-white' : 'text-slate-900'
        }`}
      >
        Boomtech22 Agency
      </span>
    </span>
  );
};
