// separate file so vendors can override it to match their image-asset-picker-field preview
import React from 'react';
import { Media } from 'reactstrap';
import damUrl from '@tmz-apps/cms-js/plugins/dam/damUrl.js';

export default function ImagePreview(props) {
  const { assetRef } = props;
  return (
    <div className="d-block mb-3">
      <a href={damUrl(assetRef)} target="_blank" rel="noopener noreferrer" className="hover-box-shadow d-inline-block rounded-3 overflow-hidden">
        <Media src={damUrl(assetRef, '1by1', 'sm')} alt="" width={200} height={200} object className="rounded-3" />
      </a>
    </div>
  );
}
