import React from 'react';
import { Card, CardImgOverlay, CardTitle, Col, Container, Media, Modal, ModalBody, ModalFooter, ModalHeader, Row } from 'reactstrap';
import NodeStatus from '@gdbots/schemas/gdbots/ncr/enums/NodeStatus.js';
import SearchVideosSort from '@triniti/schemas/triniti/ovp/enums/SearchVideosSort.js';
import TranscodingStatus from '@triniti/schemas/triniti/ovp/enums/TranscodingStatus.js';
import { ActionButton, ErrorBoundary, Loading, Pager, withForm } from '@tmz-apps/cms-js/components/index.js';
import damUrl from '@tmz-apps/cms-js/plugins/dam/damUrl.js';
import useNode from '@tmz-apps/cms-js/plugins/ncr/components/useNode.js';
import SearchForm from '@tmz-apps/cms-js/plugins/ovp/components/search-videos-screen/SearchForm.js';
import useRequest from '@tmz-apps/cms-js/plugins/pbjx/components/useRequest.js';
import withRequest from '@tmz-apps/cms-js/plugins/pbjx/components/with-request/index.js';

function VideoCard(props) {
  const { video, onSelect } = props;
  const mezzanineRef = video.get('mezzanine_ref');
  // consistent read because a cached asset would keep showing as processing after transcoding completes
  const { node: mezzanine, pbjxError } = useNode(mezzanineRef, true);
  const isProcessing = mezzanine?.get('transcoding_status') === TranscodingStatus.PROCESSING;
  const isCheckingStatus = !!mezzanineRef && !mezzanine && !pbjxError;
  const disabled = isProcessing || isCheckingStatus;
  const imageRef = video.get('poster_image_ref', video.get('image_ref'));

  return (
    <Col xs={12} sm={6} md={4} lg={3} xl="2p">
      <Card
        inverse
        tag="button"
        type="button"
        disabled={disabled}
        className={`p-1 mb-0 w-100 image-grid-card ${disabled ? 'opacity-50' : 'cursor-pointer'}`}
        onClick={() => onSelect(video.generateNodeRef())}
      >
        <Media
          className="ratio ratio-1x1 mt-0 mb-0 border border-4 bg-dark"
          style={{ '--bs-border-color': 'var(--bs-body-bg)' }}
        >
          {imageRef && <img src={damUrl(imageRef, 'o', 'sm')} alt="" className="w-100 h-100 object-fit-contain" />}
          {isProcessing && (
            <div className="d-flex flex-column align-items-center justify-content-center h-100 bg-black bg-opacity-75">
              <strong>Processing video</strong>
              <small>Selectable when ready</small>
            </div>
          )}
          <CardImgOverlay>
            <CardTitle tag="h3" className="h5 mb-0 text-start">{video.get('title')}</CardTitle>
          </CardImgOverlay>
        </Media>
      </Card>
    </Col>
  );
}

function VideoPickerModal(props) {
  const { delegate, header = 'Select Video', onSelect, request, toggle } = props;
  const { response, pbjxError, isRunning, run } = useRequest(request);

  const handleSelect = (videoRef) => {
    onSelect(videoRef);
    toggle();
  };

  return (
    <Modal isOpen size="xxl" toggle={toggle} centered>
      <ModalHeader toggle={toggle}>{header}</ModalHeader>
      <ModalBody className="p-0">
        <div className="scrollable-container bg-gray-400 modal-scrollable--tabs">
          <ErrorBoundary>
            <SearchForm {...props} isRunning={isRunning} run={run} />
          </ErrorBoundary>
          {(!response || pbjxError) && <Loading error={pbjxError} />}
          {response && (
            <>
              {!response.has('nodes') && <p className="p-5">No videos found.</p>}
              {response.has('nodes') && (
                <Container fluid className="gallery-grid-container">
                  <Row className="m-0 g-2">
                    {response.get('nodes').map((video) => (
                      <VideoCard key={`${video.get('_id')}`} video={video} onSelect={handleSelect} />
                    ))}
                  </Row>
                </Container>
              )}
              <Pager
                disabled={isRunning}
                hasMore={response.get('has_more')}
                page={request.get('page')}
                perPage={request.get('count')}
                total={response.get('total')}
                onChangePage={delegate.handleChangePage}
              />
            </>
          )}
        </div>
      </ModalBody>
      <ModalFooter>
        <ActionButton text="Cancel" onClick={toggle} icon="close-sm" color="light" />
      </ModalFooter>
    </Modal>
  );
}

export default withRequest(withForm(VideoPickerModal), 'triniti:ovp:request:search-videos-request', {
  channel: 'modal',
  initialData: {
    count: 30,
    sort: SearchVideosSort.ORDER_DATE_DESC.getValue(),
    statuses: [NodeStatus.PENDING, NodeStatus.PUBLISHED, NodeStatus.SCHEDULED],
    track_total_hits: true,
  },
});
