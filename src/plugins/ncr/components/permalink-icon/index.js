import React from 'react';
import { Button } from 'reactstrap';
import Icon from '@tmz-apps/cms-js/components/icon/index.js';
import getPermalink from '@tmz-apps/cms-js/plugins/ncr/getPermalink.js';

export default function PermalinkIcon({ node, className, onMouseDown, compact = false, label = false }) {
  const href = getPermalink(node);
  if (!href) {
    return null;
  }

  const icon = <Icon imgSrc="external" aria-hidden="true" size={compact ? 'sm' : undefined} className={label ? 'me-1' : undefined} />;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="View permalink in a new tab"
      className={className}
      onMouseDown={onMouseDown}
    >
      {compact ? icon : (
        <Button tag="span" color={label ? 'primary' : 'hover'}>
          {icon}
          {label && <span>View Permalink</span>}
        </Button>
      )}
    </a>
  );
}
