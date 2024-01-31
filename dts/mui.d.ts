import React from 'react';

declare module '@mui/material' {
  interface ButtonPropsSizeOverrides {
    extraSmall: true;
  }

  interface TypographyVariants {
    body2Bold: React.CSSProperties;
    body2Medium: React.CSSProperties;
    captionMedium: React.CSSProperties;
    captionLight: React.CSSProperties;
    caption2: React.CSSProperties;
    caption3: React.CSSProperties;
    metadataBold: React.CSSProperties;
    metadataMedium: React.CSSProperties;
  }

  interface TypographyVariantsOptions {
    body2Bold?: React.CSSProperties;
    body2Medium?: React.CSSProperties;
    captionMedium?: React.CSSProperties;
    captionLight?: React.CSSProperties;
    caption2?: React.CSSProperties;
    caption3?: React.CSSProperties;
    metadataBold?: React.CSSProperties;
    metadataMedium?: React.CSSProperties;
  }

  interface TypographyPropsVariantOverrides {
    body2Bold: true;
    body2Medium: true;
    captionMedium: true;
    captionLight: true;
    caption2: true;
    caption3: true;
    metadataBold: true;
    metadataMedium: true;
  }
}
