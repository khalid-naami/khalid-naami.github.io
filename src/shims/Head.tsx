import React, { useEffect } from 'react';

export default function Head({ children }: { children?: React.ReactNode }) {
  useEffect(() => {
    React.Children.forEach(children, (child) => {
      if (!React.isValidElement(child)) return;
      const props = child.props as Record<string, any>;
      if (child.type === 'title' && typeof props.children === 'string') {
        document.title = props.children;
      } else if (child.type === 'meta' && props.name === 'description' && props.content) {
        let el = document.querySelector('meta[name="description"]');
        if (!el) {
          el = document.createElement('meta');
          el.setAttribute('name', 'description');
          document.head.appendChild(el);
        }
        el.setAttribute('content', props.content);
      }
    });
  }, [children]);

  return null;
}
