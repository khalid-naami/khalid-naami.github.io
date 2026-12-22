import React from 'react';
import { Link as RouterLink } from 'react-router-dom';

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to?: string;
  href?: string;
  children?: React.ReactNode;
}

export default function Link({ to, href, children, ...rest }: LinkProps) {
  const target = to ?? href ?? '#';
  const isExternal =
    target.startsWith('http://') ||
    target.startsWith('https://') ||
    target.startsWith('mailto:') ||
    target.startsWith('#') ||
    target.endsWith('.xml') ||
    target.endsWith('.txt') ||
    target.endsWith('.json');

  if (isExternal) {
    return (
      <a href={target} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <RouterLink to={target} {...rest}>
      {children}
    </RouterLink>
  );
}
