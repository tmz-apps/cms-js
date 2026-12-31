import React from 'react';
import { Badge, Col, Media, Row, Table } from 'reactstrap';
import PermalinkIcon from '@tmz-apps/cms-js/plugins/ncr/components/permalink-icon/index.js';
import damUrl from '@tmz-apps/cms-js/plugins/dam/damUrl.js';
import nodeUrl from '@tmz-apps/cms-js/plugins/ncr/nodeUrl.js';
import withBlockPreview from '@tmz-apps/cms-js/blocksmith/components/with-block-preview/index.js';

function VideoBlockPreview(props) {
  const { block, node } = props;
  const imageUrl = damUrl(block.get('poster_image_ref', node.get('poster_image_ref', node.get('image_ref'))), '16by9', 'sm');
  const status = node.get('status').getValue();
  const internalUrl = nodeUrl(node, 'view');
  const launchText = block.get('launch_text', node.get('launch_text'));

  return (
    <Row className="gx-2">
      {imageUrl && (
        <Col xs={2}>
          <a href={internalUrl} className="hover-box-shadow d-inline-block rounded-2" target="_blank">
            <Media src={imageUrl} className="rounded-2 ratio-16x9" alt="" width="100%" height="auto" object />
          </a>
        </Col>
      )}
      <Col>
        <Table borderless size="sm">
          <tbody>
          <tr>
            <th className="nowrap ps-2 pt-0" scope="row">Title:</th>
            <td className="w-100 text-break pt-0">
              <a href={internalUrl} target="_blank">
                {block.get('title', node.get('title'))}
              </a>
            </td>
          </tr>
          {launchText && (
            <tr>
              <th className="nowrap ps-2" scope="row">Launch Text:</th>
              <td className="w-100 text-break">{launchText}</td>
            </tr>
          )}
          <tr>
            <th colSpan={2} className="nowrap ps-2 fs-5" scope="row">
              <Badge color="dark" className={`rounded-pill status-${status}`}>{status}</Badge>
              <PermalinkIcon node={node} compact className="ms-2" />
            </th>
          </tr>
          </tbody>
        </Table>
      </Col>
    </Row>
  );
}

export default withBlockPreview(VideoBlockPreview);
