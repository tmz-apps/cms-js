import { register } from 'node:module';
import test from 'tape';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Message from '@gdbots/pbj/Message.js';
import { registerTemplate } from '@gdbots/pbjx/pbjUrl.js';
import NodeStatus from '@gdbots/schemas/gdbots/ncr/enums/NodeStatus.js';

register('./svgLoader.js', import.meta.url);

const { default: PermalinkIcon } = await import('@tmz-apps/cms-js/plugins/ncr/components/permalink-icon/index.js');

function node({
  status = NodeStatus.PUBLISHED,
  vars = { _id: '123', slug: 'news/story' },
  teaser = false,
} = {}) {
  return Object.assign(Object.create(Message.prototype), {
    get: (field) => field === 'status' ? status : vars[field],
    schema: () => ({
      getQName: () => 'example:linked',
      hasMixin: (name) => name === 'gdbots:ncr:mixin:sluggable' || (teaser && name === 'triniti:curator:mixin:teaser'),
    }),
    getUriTemplateVars: () => vars,
  });
}

const render = (props) => renderToStaticMarkup(<PermalinkIcon {...props} />);

test('PermalinkIcon opens a draft permalink in a new tab', (t) => {
  registerTemplate('example:linked.canonical', 'https://example.org/{+slug}/');

  const html = render({ node: node({ status: NodeStatus.DRAFT }) });
  t.match(html, /^<a [^>]*href="https:\/\/example\.org\/news\/story\/"/, 'href');
  t.match(html, /^<a [^>]*target="_blank"/, 'new tab');
  t.match(html, /^<a [^>]*rel="noopener noreferrer"/, 'rel');
  t.match(html, /^<a [^>]*aria-label="View permalink in a new tab"/, 'aria-label');
  t.match(html, />external\.svg</, 'external icon');
  t.doesNotMatch(html, /View Permalink</, 'no visible text by default');

  const compact = render({ node: node(), compact: true });
  t.match(compact, />external\.svg</, 'compact external icon');
  t.match(compact, /icon-sm/, 'compact uses a small icon');

  const labelled = render({ node: node(), label: true });
  t.match(labelled, />external\.svg</, 'label external icon');
  t.match(labelled, /View Permalink/, 'label text');
  t.end();
});

test('PermalinkIcon renders nothing without a working permalink', (t) => {
  registerTemplate('example:linked.canonical', 'https://example.org/{+slug}/');

  t.equal(render({ node: node({ teaser: true }) }), '', 'teaser');
  t.equal(render({ node: node({ vars: { _id: '123', slug: null } }) }), '', 'missing slug');
  t.end();
});
