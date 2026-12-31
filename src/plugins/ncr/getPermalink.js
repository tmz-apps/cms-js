import pbjUrl from '@gdbots/pbjx/pbjUrl.js';
import NodeStatus from '@gdbots/schemas/gdbots/ncr/enums/NodeStatus.js';

export default function getPermalink(node) {
  if (!node) {
    return null;
  }

  // The front end can't find deleted nodes by slug.
  if (node.get('status') === NodeStatus.DELETED) {
    return null;
  }

  const schema = node.schema();
  if (schema.hasMixin('triniti:curator:mixin:teaser')) {
    return null;
  }

  const vars = node.getUriTemplateVars();
  if (!vars._id?.trim()) {
    return null;
  }

  if (schema.hasMixin('gdbots:ncr:mixin:sluggable') && !vars.slug?.trim()) {
    return null;
  }

  const href = pbjUrl(node, 'canonical');
  if (!href || !URL.canParse(href)) {
    return null;
  }

  const { protocol } = new URL(href);
  if (protocol !== 'https:' && protocol !== 'http:') {
    return null;
  }

  return href;
}
