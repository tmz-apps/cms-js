import React, { useEffect } from 'react';
import { Field } from 'react-final-form';
import { Card, CardBody, CardHeader } from 'reactstrap';
import { DatePickerField, SwitchField, TextareaField, TextField } from '@tmz-apps/cms-js/components/index.js';
import AdvertisingFields from '@tmz-apps/cms-js/plugins/common/components/advertising-fields/index.js';
import SeoTitleField from '@tmz-apps/cms-js/plugins/common/components/seo-title-field/index.js';
import ImageAssetPickerField from '@tmz-apps/cms-js/plugins/dam/components/image-asset-picker-field/index.js';
import PicklistField from '@tmz-apps/cms-js/plugins/sys/components/picklist-field/index.js';
import SlugField from '@tmz-apps/cms-js/plugins/ncr/components/slug-field/index.js';
import SponsorPickerField from '@tmz-apps/cms-js/plugins/boost/components/sponsor-picker-field/index.js';
import TaggableFields from '@tmz-apps/cms-js/plugins/common/components/taggable-fields/index.js';
import TimelinePickerField from '@tmz-apps/cms-js/plugins/curator/components/timeline-picker-field/index.js';
import PrimaryMediaField from '@tmz-apps/cms-js/plugins/curator/components/primary-media-field/index.js';

export default function DetailsTab(props) {
  const { node, form, formState } = props;
  const schema = node.schema();
  const hasVideoRef = schema.hasField('video_ref');
  const isLiveBlog = !!formState.values.is_live_blog;

  // video primary media is only allowed on live blogs
  useEffect(() => {
    if (hasVideoRef && !isLiveBlog) {
      form.change('video_ref', undefined);
    }
  }, [isLiveBlog]);

  return (
    <>
      <Card>
        <CardHeader>Details</CardHeader>
        <CardBody>
          <SeoTitleField />
          <TextField name="display_title" label="Display Title" />
          <SlugField />

          {schema.hasMixin('triniti:curator:mixin:teaserable') && (
            <DatePickerField name="order_date" label="Order Date" />
          )}

          {schema.hasMixin('gdbots:ncr:mixin:expirable') && (
            <DatePickerField name="expires_at" label="Expires At" />
          )}

          {hasVideoRef && isLiveBlog ? (
            <PrimaryMediaField />
          ) : (
            <>
              <ImageAssetPickerField name="image_ref" label="Primary Image" />
              {/* keeps video_ref registered so clearing it is saved */}
              {hasVideoRef && <Field name="video_ref" type="hidden" component="input" />}
            </>
          )}
          <TextareaField name="description" label="Description" rows={5} />

          {schema.hasMixin('triniti:boost:mixin:sponsorable') && (
            <SponsorPickerField name="sponsor_ref" label="Sponsor" />
          )}

          {schema.hasMixin('triniti:common:mixin:themeable') && (
            <PicklistField picklist="timeline-themes" name="theme" label="Theme" />
          )}

          <TimelinePickerField name="related_timeline_refs" label="Related Timelines" isMulti />
          {schema.hasField('is_live_blog') && (
            <SwitchField name="is_live_blog" label="Live Blog" />
          )}
          <SwitchField name="allow_comments" label="Allow Comments" />
        </CardBody>
      </Card>

      <AdvertisingFields />
      <TaggableFields />
    </>
  );
}
