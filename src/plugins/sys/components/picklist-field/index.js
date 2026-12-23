import React from 'react';
import { Loading, SelectField } from '@tmz-apps/cms-js/components/index.js';
import useNode from '@tmz-apps/cms-js/plugins/ncr/components/useNode.js';

const defaults = new Map;
const picklists = new Map;

export default function PicklistField({ picklist, isMulti, ...rest }) {
  const nodeRef = `${APP_VENDOR}:picklist:${picklist}`;
  const { node, pbjxError } = useNode(nodeRef);

  if (!node) {
    const error = `${pbjxError}`.startsWith('NodeNotFound') ? `${nodeRef} not found.` : pbjxError;
    return <Loading inline size="sm" error={error}>Loading picklist {picklist}...</Loading>;
  }

  const allowOther = node.get('allow_other');

  if (!picklists.has(picklist)) {
    const options = node.get('options', []);
    const defaultValue = node.get('default_value') || undefined;
    // reuse the same array, a new one each render would restore a cleared default.
    defaults.set(picklist, isMulti && defaultValue ? [defaultValue] : defaultValue);

    if (node.has('default_value') && !options.includes(defaultValue)) {
      options.unshift(defaultValue);
    }

    if (node.get('alpha_sort')) {
      options.sort();
    }

    picklists.set(picklist, options.map(o => ({ value: o, label: o })));
  }

  return <SelectField
    {...rest}
    isMulti={isMulti}
    options={picklists.get(picklist)}
    // todo: when the picklist is already loaded, withForm's reset on mount wipes this
    // default unless the form skips it. initialValue would overwrite saved values.
    defaultValue={defaults.get(picklist)}
    allowOther={allowOther}
    ignoreUnknownOptions={!allowOther}
  />;
}
