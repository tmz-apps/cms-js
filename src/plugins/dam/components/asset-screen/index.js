import React from 'react';
import { Badge, DropdownMenu, DropdownToggle, Form, TabContent, TabPane, UncontrolledDropdown } from 'reactstrap';
import damUrl from '@tmz-apps/cms-js/plugins/dam/damUrl.js';
import withNodeScreen, { useDelegate } from '@tmz-apps/cms-js/plugins/ncr/components/with-node-screen/index.js';
import NodeStatusCard from '@tmz-apps/cms-js/plugins/ncr/components/node-status-card/index.js';
import { ActionButton, FormErrors, Icon, Screen, ViewModeWarning } from '@tmz-apps/cms-js/components/index.js';
import Collaborators from '@tmz-apps/cms-js/plugins/raven/components/collaborators/index.js';
import DetailsTab from '@tmz-apps/cms-js/plugins/dam/components/asset-screen/DetailsTab.js';
import TaxonomyTab from '@tmz-apps/cms-js/plugins/taxonomy/components/taxonomy-tab/index.js';
import VariantsTab from '@tmz-apps/cms-js/plugins/dam/components/asset-screen/VariantsTab.js';
import HistoryTab from '@tmz-apps/cms-js/plugins/ncr/components/history-tab/index.js';
import RawTab from '@tmz-apps/cms-js/plugins/ncr/components/raw-tab/index.js';
import SaveNodeButton from '@tmz-apps/cms-js/plugins/ncr/components/save-node-button/index.js';
import ProcessingErrorAlert from '@tmz-apps/cms-js/plugins/dam/components/asset-screen/ProcessingErrorAlert.js';

function AssetScreen(props) {
  const {
    formState,
    handleSubmit,
    editMode,
    node,
    isRefreshing,
    qname,
    nodeRef,
    policy,
    tab,
    urls
  } = props;

  const delegate = useDelegate(props);

  const { dirty, errors, hasSubmitErrors, hasValidationErrors, submitting, valid } = formState;
  const submitDisabled = submitting || isRefreshing || !dirty || (!valid && !hasSubmitErrors);

  const canDelete = policy.isGranted(`${qname}:delete`);
  const canUpdate = policy.isGranted(`${qname}:update`);
  const schema = node.schema();
  const showVariants = schema.hasMixin('triniti:dam:mixin:image-asset');

  delegate.handleDownload = () => {
    const originalUrl = damUrl(node);
    window.open(originalUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <Screen
      header={node.get('title')}
      activeNav="Assets"
      badge={schema.getCurie().getMessage()}
      breadcrumbs={[
        { text: 'Assets', to: '/dam/assets' },
        { text: node.get('title') },
      ]}
      activeTab={tab}
      tabs={[
        { text: 'Details', to: urls.tab('details') },
        showVariants && { text: 'Variants', to: urls.tab('variants') },
        { text: 'Taxonomy', to: urls.tab('taxonomy') },
        { text: 'History', to: urls.tab('history') },
        { text: 'Raw', to: urls.tab('raw') },
      ]}
      primaryActions={
        <>
          <Collaborators nodeRef={nodeRef} editMode={editMode} viewModeUrl={urls.viewMode} onPermalink />
          {isRefreshing && <Badge color="light" pill><span className="badge-animated">Refreshing Node</span></Badge>}
          {!isRefreshing && dirty && hasValidationErrors && <Badge color="danger" pill>Form Has Errors</Badge>}
          <ActionButton
            text="Close"
            onClick={delegate.handleClose}
            disabled={submitting || isRefreshing}
            icon="back"
            color="light"
            outline
          />
          <ActionButton
            text="Download"
            onClick={delegate.handleDownload}
            disabled={submitting || isRefreshing}
            icon="download"
            color="light"
            outline
          />
          <SaveNodeButton 
            onClick={delegate.handleSave}
            disabled={submitDisabled}
            nodeRef={nodeRef}
          />
          {canUpdate && (
            <ActionButton
              text={editMode ? 'Enter View Mode' : 'Enter Edit Mode'}
              onClick={delegate.handleSwitchMode}
              disabled={submitting || isRefreshing}
              icon={editMode ? 'eye' : 'pencil'}
              color="light"
              outline
            />
          )}
          {canDelete && (
            <UncontrolledDropdown>
              <DropdownToggle className="px-1 me-0 mb-0" color="light" outline>
                <Icon imgSrc="more-vertical" alt="More Actions" size="md" />
              </DropdownToggle>
              <DropdownMenu end className="px-2 dropdown-menu-arrow-right">
                <ActionButton
                  text="Delete"
                  onClick={delegate.handleDelete}
                  icon="trash"
                  color="danger"
                  outline
                />
              </DropdownMenu>
            </UncontrolledDropdown>
          )}
        </>
      }
      sidebar={
        <>
          <NodeStatusCard nodeRef={nodeRef} onStatusUpdated={delegate.handleStatusUpdated} />
        </>
      }
    >
      {!editMode && <ViewModeWarning />}
      {dirty && hasValidationErrors && <FormErrors errors={errors} />}
      {(schema.hasMixin('triniti:ovp:mixin:transcodeable') || schema.hasMixin('triniti:ovp:mixin:transcribable')) && <ProcessingErrorAlert node={node} />}
      <Form onSubmit={handleSubmit} autoComplete="off">
        <TabContent activeTab={tab}>
          <TabPane tabId="details">
            <DetailsTab {...props} />
          </TabPane>
          {showVariants && (
            <TabPane tabId="variants">
              <VariantsTab {...props} />
            </TabPane>
          )}
          <TabPane tabId="taxonomy">
            <TaxonomyTab {...props} />
          </TabPane>
          <TabPane tabId="history">
            <HistoryTab {...props} />
          </TabPane>
          <TabPane tabId="raw">
            <RawTab {...props} />
          </TabPane>
        </TabContent>
      </Form>
    </Screen>
  );
}

export default withNodeScreen(AssetScreen, {
  leaveUrl: '/dam/assets',
});
