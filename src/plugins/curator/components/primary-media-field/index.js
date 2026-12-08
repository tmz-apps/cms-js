import React, { lazy } from 'react';
import { Badge, Button, FormText, Label, Media } from 'reactstrap';
import NodeRef from '@gdbots/pbj/well-known/NodeRef.js';
import { expand } from '@gdbots/pbjx/pbjUrl.js';
import { ActionButton, CreateModalButton, Icon, useField, useFormContext } from '@tmz-apps/cms-js/components/index.js';
import damUrl from '@tmz-apps/cms-js/plugins/dam/damUrl.js';
import useNode from '@tmz-apps/cms-js/plugins/ncr/components/useNode.js';

const PrimaryMediaModal = lazy(() => import('@tmz-apps/cms-js/plugins/curator/components/primary-media-field/PrimaryMediaModal.js'));

function ImagePreview(props) {
  const { imageRef } = props;
  return (
    <div className="d-block mb-3">
      <a href={damUrl(imageRef)} target="_blank" rel="noopener noreferrer" className="hover-box-shadow d-inline-block rounded-3 overflow-hidden">
        <Media src={damUrl(imageRef, '1by1', 'sm')} alt="" width={200} height={200} object className="rounded-3" />
      </a>
    </div>
  );
}

function VideoPreview(props) {
  const { videoRef, url } = props;
  const { node: video } = useNode(videoRef);
  const imageRef = video?.get('poster_image_ref', video.get('image_ref'));

  return (
    <div className="mb-3">
      <a href={url} target="_blank" rel="noopener noreferrer" className="d-inline-block">
        {imageRef && <Media src={damUrl(imageRef, '16by9', 'sm')} alt="" width={250} className="d-block mb-1 border rounded-3" />}
        {video ? video.get('title') : videoRef}
      </a>
    </div>
  );
}

export default function PrimaryMediaField() {
  const formContext = useFormContext();
  const { editMode, nodeRef } = formContext;
  const image = useField({ name: 'image_ref' }, formContext);
  const video = useField({ name: 'video_ref' }, formContext);

  const change = (field, value) => {
    field.input.onChange(value);
    field.input.onBlur();
  };

  // the video wins when both are set, so picking a photo must drop the video
  const handleSelectImage = (ref) => {
    change(image, `${ref}`);
    change(video, undefined);
  };
  const handleSelectVideo = (ref) => change(video, `${ref}`);
  const handleClear = () => {
    change(image, undefined);
    change(video, undefined);
  };
  const handleRevert = () => {
    change(image, image.meta.initial);
    change(video, video.meta.initial);
  };

  const videoRef = video.input.value;
  const mediaRef = videoRef || image.input.value;
  const mediaNodeRef = mediaRef && NodeRef.fromString(mediaRef);
  const url = mediaNodeRef && expand('node.view', { label: mediaNodeRef.getLabel(), _id: mediaNodeRef.getId() });
  const error = video.meta.error || image.meta.error;

  return (
    <div className="form-group" id="form-group-primary-media">
      <Label className="d-inline-block w-auto">Primary Media</Label>
      {mediaRef && (
        <>
          <a className="d-inline-block" href={url} target="_blank" rel="noopener noreferrer">
            <Button color="hover" tag="span" size="sm" className="mb-1">
              <Icon imgSrc="external" alt="view" />
            </Button>
          </a>
          <Badge color="light" className="text-uppercase">{videoRef ? 'Video' : 'Image'}</Badge>
        </>
      )}

      {videoRef && <VideoPreview videoRef={videoRef} url={url} />}
      {!videoRef && mediaRef && <ImagePreview imageRef={mediaNodeRef} />}
      {!mediaRef && !editMode && <input className="form-control" readOnly value="No Primary Media selected" />}

      {editMode && (
        <div>
          <CreateModalButton
            text="Select Primary Media"
            icon="photo"
            color="light"
            outline
            modal={PrimaryMediaModal}
            modalProps={{ linkedRef: nodeRef, onSelectImage: handleSelectImage, onSelectVideo: handleSelectVideo }}
          />
          {mediaRef && <ActionButton text="Clear Primary Media" icon="delete" color="light" outline onClick={handleClear} />}
          {(image.meta.dirty || video.meta.dirty) && (
            <ActionButton text="Revert Primary Media" icon="revert" color="light" outline onClick={handleRevert} />
          )}
        </div>
      )}
      {error && <FormText color="danger">{error}</FormText>}
    </div>
  );
}
