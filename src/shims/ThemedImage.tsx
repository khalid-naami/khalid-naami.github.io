import React from 'react';
import { useColorMode } from './themeCommon';

interface ThemedImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  sources: {
    light: string;
    dark: string;
  };
  alt: string;
}

export default function ThemedImage({ sources, alt, ...rest }: ThemedImageProps) {
  const { colorMode } = useColorMode();
  const src = colorMode === 'dark' ? sources.dark : sources.light;
  return <img src={src} alt={alt} {...rest} />;
}
