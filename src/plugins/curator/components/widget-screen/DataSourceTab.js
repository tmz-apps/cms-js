import React, { lazy, Suspense, useEffect, useState } from 'react';
import { Card, CardBody, CardHeader, Col, Row } from 'reactstrap';
import { ErrorBoundary, Loading, SelectField, SwitchField } from '@tmz-apps/cms-js/components/index.js';
import useCuries from '@tmz-apps/cms-js/plugins/pbjx/components/useCuries.js';
import startCase from 'lodash-es/startCase.js';

// sort the curies by message, e.g. consider these curies:
// triniti:curator:request:search-teasers-request
// triniti:news:request:search-articles-request
const sort = (a, b) => {
  const aa = a.split(':').pop();
  const bb = b.split(':').pop();
  return (aa > bb) - (aa < bb);
};

const components = {};
const resolveComponent = (id) => {
  if (components[id]) {
    return components[id];
  }

  const parts = id.split(':');
  parts.pop();
  const message = parts.pop();
  const file = startCase(message).replace(/\s/g, '');
  components[id] = lazy(() => import(`@tmz-apps/cms-js/plugins/curator/components/widget-screen/${file}Fields.js`));
  return components[id];
};

export default function DataSourceTab(props) {
  const { formState, form } = props;
  const datasource = formState.values?.search_request?._schema;
  const curies = useCuries('triniti:curator:mixin:widget-search-request:v1');
  const [options, setOptions] = useState();

  // Monitor the schema field and handle clearing properly
  useEffect(() => {
    // Check if search_request exists but _schema is undefined (user cleared the field)
    if ( formState.values.search_request?._schema === undefined) {
      // Clear the entire search_request to avoid schema validation errors
      form.change('search_request', null);
    }
  }, [formState.values?.search_request?._schema]);

  useEffect(() => {
    if (!curies) {
      return;
    }

    setOptions(curies
      .filter(str => str.startsWith('triniti'))
      .sort(sort)
      .map(curie => {
        return {
          label: curie.split(':').pop().replace('search-', '').replace('-request', ''),
          value: `pbj:${curie}:1-0-0`.replace('triniti:', `${APP_VENDOR}:`),
        };
      })
    );
  }, [curies]);

  if (!options) {
    return null;
  }

  const FieldsComponent = datasource && resolveComponent(datasource);

  return (
    <>
      <Card>
        <CardHeader>Data Source</CardHeader>
        <CardBody>
          <SelectField
            name="search_request._schema"
            label="Content Type"
            options={options}
            // options are always 1-0-0 but a saved request has its schema's real version,
            // so zero out minor/patch to find the matching option. the form value is unchanged.
            // search-videos-request:1-0-0   -> 1-0-0, already matches "videos"
            // search-articles-request:1-0-1 -> 1-0-0, now matches "articles"
            format={value => (value ? value.replace(/-\d+-\d+$/, '-0-0') : '')}
          />
          {datasource && (
            <Suspense fallback={<Loading />}>
              <ErrorBoundary>
                <FieldsComponent {...props} />
              </ErrorBoundary>
            </Suspense>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader>Display Options</CardHeader>
        <CardBody>
          <Row>
            <Col sm={6} xl={4}>
              <SwitchField name="show_pagination" label="Show Pagination" />
              <SwitchField name="show_item_cta_text" label="Show Item Call To Action" />
              <SwitchField name="show_item_date" label="Show Item Date" />
              <SwitchField name="show_item_duration" label="Show Item Duration" />
            </Col>
            <Col sm={6} xl={4}>
              <SwitchField name="show_item_excerpt" label="Show Item Excerpt" />
              <SwitchField name="show_item_icon" label="Show Item Icon" />
              <SwitchField name="show_item_media_count" label="Show Item Media Count" />
            </Col>
          </Row>
        </CardBody>
      </Card>
    </>
  );
}
