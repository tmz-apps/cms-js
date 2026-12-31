import test from 'tape';
import Message from '@gdbots/pbj/Message.js';
import { registerTemplate } from '@gdbots/pbjx/pbjUrl.js';
import NodeStatus from '@gdbots/schemas/gdbots/ncr/enums/NodeStatus.js';
import getPermalink from '@tmz-apps/cms-js/plugins/ncr/getPermalink.js';

function node({
  type = 'article',
  status = NodeStatus.PUBLISHED,
  vars = { _id: '123', slug: 'news/story' },
} = {}) {
  const mixins = [];
  if (type === 'article') {
    mixins.push('gdbots:ncr:mixin:sluggable');
  }
  if (type === 'teaser') {
    mixins.push('triniti:curator:mixin:teaser');
  }

  // Use the real PBJ URL registry without requiring a vendor's schema package.
  return Object.assign(Object.create(Message.prototype), {
    get: (field) => field === 'status' ? status : vars[field],
    schema: () => ({
      getQName: () => `example:${type}`,
      hasMixin: (name) => mixins.includes(name),
    }),
    getUriTemplateVars: () => vars,
  });
}

test('getPermalink only returns working canonical URLs', (t) => {
  registerTemplate('example:article.canonical', 'https://example.org/{+slug}/');
  registerTemplate('example:image.canonical', 'https://example.org/photos/{_id}/');
  registerTemplate('example:teaser.canonical', 'https://example.org/t/{_id}/');
  registerTemplate('example:unsafe.canonical', 'javascript:alert(1)');

  t.equal(getPermalink(node()), 'https://example.org/news/story/', 'published article');
  t.equal(getPermalink(node({ type: 'image', vars: { _id: '123' } })), 'https://example.org/photos/123/', 'ID-only template');
  t.equal(getPermalink(null), null, 'missing node');
  t.equal(getPermalink(node({ type: 'widget' })), null, 'missing template');
  t.equal(getPermalink(node({ type: 'teaser' })), null, 'teaser with a canonical template');
  t.equal(getPermalink(node({ type: 'unsafe' })), null, 'non-web scheme');
  t.equal(getPermalink(node({ vars: { _id: '123', slug: ' ' } })), null, 'blank slug');
  t.equal(getPermalink(node({ vars: { _id: '123', slug: null } })), null, 'missing slug');
  t.equal(getPermalink(node({ type: 'image', vars: { _id: '' } })), null, 'empty ID');

  for (const status of ['SCHEDULED', 'PENDING', 'DRAFT', 'EXPIRED', 'ARCHIVED']) {
    t.equal(getPermalink(node({ status: NodeStatus[status] })), 'https://example.org/news/story/', status);
  }
  t.equal(getPermalink(node({ status: NodeStatus.DELETED })), null, 'DELETED');
  t.end();
});
