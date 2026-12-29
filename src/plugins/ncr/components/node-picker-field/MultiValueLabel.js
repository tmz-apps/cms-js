import React from 'react';
import { components } from 'react-select';
import { Badge, Media } from 'reactstrap';
import PermalinkIcon from '@tmz-apps/cms-js/plugins/ncr/components/permalink-icon/index.js';
import { Loading } from '@tmz-apps/cms-js/components/index.js';
import nodeUrl from '@tmz-apps/cms-js/plugins/ncr/nodeUrl.js'
import useNode from '@tmz-apps/cms-js/plugins/ncr/components/useNode.js';
import damUrl from '@tmz-apps/cms-js/plugins/dam/damUrl.js';
import brokenImage from '@tmz-apps/cms-js/assets/img/broken-image--xxs.jpg';

const noop = (event) => {
  event.stopPropagation();
};

export default function MultiValueLabel(props) {
  const {
    labelField = 'title',
    showImage = true,
    showLink = true,
    showType = false
  } = props.selectProps;
  const nodeRef = props.data.value;
  const { node, pbjxError } = useNode(nodeRef);

  if (!node) {
    const error = `${pbjxError}`.startsWith('NodeNotFound') ? `${nodeRef} not found.` : pbjxError;
    return (
      <components.MultiValueLabel {...props}>
        <Loading inline size="sm" error={error}>Loading {nodeRef}...</Loading>
      </components.MultiValueLabel>
    );
  }

  const status = `${node.get('status')}`;
  const schema = node.schema();
  const isPublishable = schema.hasMixin('gdbots:ncr:mixin:publishable');
  const internalUrl = nodeUrl(node, 'view');
  const label = node.get('tags')?.picker_label;

  return (
    <components.MultiValueLabel {...props}>
      {showImage && (
        <Media
          src={node.has('image_ref') ? damUrl(node.get('image_ref'), '1by1', 'xs') : brokenImage}
          alt=""
          width="32"
          height="32"
          object
          className="rounded-2"
        />
      )}
      <a href={internalUrl} rel="noopener noreferrer" target="_blank" onMouseDown={noop} className="enable-pointer-events">
        <span>{node.get(labelField)}</span>
      </a>
      {label && (
        <Badge pill className={`label-${label}`}>{label}</Badge>
      )}
      {showType && (
        <Badge pill color="light">{schema.getQName().getMessage()}</Badge>
      )}
      {(isPublishable || status === 'deleted') && (
        <Badge pill className={`status-${status}`}>{status}</Badge>
      )}
      {showLink && <PermalinkIcon node={node} compact onMouseDown={noop} className="m-1 ms-2 me-2 enable-pointer-events" />}
    </components.MultiValueLabel>
  );
}
