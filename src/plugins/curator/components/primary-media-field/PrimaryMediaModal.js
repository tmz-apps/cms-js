import React, { useState } from 'react';
import { Button, ListGroup, ListGroupItem, Modal, ModalBody, ModalFooter, ModalHeader } from 'reactstrap';
import { ActionButton, Icon } from '@tmz-apps/cms-js/components/index.js';
import AssetPickerModal from '@tmz-apps/cms-js/plugins/dam/components/asset-picker-field/AssetPickerModal.js';
import VideoPickerModal from '@tmz-apps/cms-js/plugins/ovp/components/video-picker-modal/index.js';

function HeaderWithBack(props) {
  const { onGoBack, children } = props;
  return (
    <span className="d-flex align-items-center">
      <Button color="hover" size="sm" className="mb-0 me-2" onClick={onGoBack} aria-label="Back">
        <Icon imgSrc="arrow-left" />
      </Button>
      {children}
    </span>
  );
}

export default function PrimaryMediaModal(props) {
  const { linkedRef, onSelectImage, onSelectVideo, toggle } = props;
  const [mediaType, setMediaType] = useState(null);
  const handleGoBack = () => setMediaType(null);

  if (mediaType === 'image') {
    return (
      <AssetPickerModal
        header={<HeaderWithBack onGoBack={handleGoBack}>Select Primary Image</HeaderWithBack>}
        linkedRef={linkedRef}
        onSelectAsset={onSelectImage}
        toggle={toggle}
        type="image-asset"
        uploaderProps={{ accept: ['image/gif', 'image/jpeg', 'image/png'] }}
      />
    );
  }

  if (mediaType === 'video') {
    return (
      <VideoPickerModal
        header={<HeaderWithBack onGoBack={handleGoBack}>Select Primary Video</HeaderWithBack>}
        onSelect={onSelectVideo}
        toggle={toggle}
      />
    );
  }

  return (
    <Modal isOpen centered toggle={toggle}>
      <ModalHeader toggle={toggle}>Select Primary Media</ModalHeader>
      <ModalBody>
        <ListGroup>
          <ListGroupItem tag="button" type="button" action onClick={() => setMediaType('image')}>Photos</ListGroupItem>
          <ListGroupItem tag="button" type="button" action onClick={() => setMediaType('video')}>Videos</ListGroupItem>
        </ListGroup>
      </ModalBody>
      <ModalFooter>
        <ActionButton text="Cancel" onClick={toggle} icon="close-sm" color="light" />
      </ModalFooter>
    </Modal>
  );
}
