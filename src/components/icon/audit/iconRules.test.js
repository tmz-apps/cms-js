import test from 'tape';
import { audit, diagnostics, formatDiagnostic } from '@tmz-apps/cms-js/components/icon/audit/iconRules.js';

const issues = (source, options) => audit(source, options).flatMap(row => row.errors);

test('icon and link destinations', (t) => {
  for (const [name, jsx, expected] of [
    ['CMS title', '<Link to={nodeUrl(n,"view")}>{title}</Link>', null],
    ['nested eye', '<Link to={nodeUrl(n,"view")}><Button><Icon imgSrc="eye"/></Button></Link>', null],
    ['edit pencil', '<Link to={nodeUrl(n,"edit")}><Icon imgSrc="pencil"/></Link>', null],
    ['mode switch', '<ActionButton icon={editing ? "eye" : "edit"} onClick={switchMode}/>', null],
    ['authored URL', '<a href={block.get("url")}>{url}</a>', null],
    ['tool link', '<a href="https://tools.example.org">Help</a>', null],
    ['unresolved URL', '<Link to={url}><Icon imgSrc="eye"/></Link>', null],
    ['scope isolation', 'const url=nodeUrl(n,"edit"); function Row(){const url=nodeUrl(n,"view"); return <a href={url}>Title</a>}', null],
    ['raw canonical icon', '<a href={pbjUrl(n,"canonical")} target="_blank"><Icon imgSrc="external"/></a>', /outside PermalinkIcon/],
    ['action button', '<ActionButton icon="external"/>', /outside PermalinkIcon/],
    ['conditional icon', '<Icon imgSrc={editing ? "pencil" : "external"}/>', /outside PermalinkIcon/],
    ['fallback icon', 'const icon = custom || "external"; <Button {...props} icon={icon}/>', /outside PermalinkIcon/],
    ['CMS in new tab', 'const url=nodeUrl(n,"view"); <a href={url} target="_blank"><Icon imgSrc="external"/></a>', /Invalid icon "external".*CMS view.*Use "eye"/],
    ['picker assignment', 'let url; if(ref) url=expand("node.view", vars); <a href={url}><Icon imgSrc="external"/></a>', /Invalid icon "external".*CMS view.*Use "eye"/],
    ['preview', '<a href={pbjUrl(n,"preview")} target="_blank"><Icon imgSrc="external"/></a>', /Invalid icon "external".*preview.*Remove/],
    ['tool icon', '<a href="https://tools.example.org"><Icon imgSrc="external"/></a>', /Invalid icon "external".*outside URL.*Remove/],
    ['eye edits', '<RouterLink to={nodeUrl(n,"edit")}><Icon imgSrc="eye"/></RouterLink>', /Invalid icon "eye"/],
    ['eye outside CMS', '<a href="https://example.org"><Icon imgSrc="eye"/></a>', /Invalid icon "eye"/],
    ['unknown or edit', '<Link to={flag ? url : nodeUrl(n,"edit")}><Icon imgSrc="eye"/></Link>', /Invalid icon "eye"/],
    ['conditional action', '<Link to={nodeUrl(n, ok ? "view" : "edit")}><Icon imgSrc="eye"/></Link>', /Invalid icon "eye"/],
    ['conditional pencil', '<Link to={nodeUrl(n,"view")}><Icon imgSrc={editing && "pencil"}/></Link>', /Invalid icon "pencil".*Use "eye"/],
    ['reassigned icon', 'let icon="eye"; if(editing) icon="pencil"; <Link to={nodeUrl(n,"view")}><Icon imgSrc={icon}/></Link>', /Invalid icon "pencil".*Use "eye"/],
    ['wrong permalink icon', '<a href={pbjUrl(n,"canonical")} target="_blank"><Icon imgSrc="globe"/></a>', /Invalid icon "globe".*PermalinkIcon/],
    ['canonical title', '<a href={getPermalink(n)} target="_blank">{title}</a>', /Invalid text link/],
    ['nested edit title', '<Link to={nodeUrl(n,"edit")}><span>{title}</span></Link>', /Invalid text link/],
  ]) {
    const errors = issues(jsx);
    if (expected) {
      t.equal(errors.length, 1, name);
      t.match(errors[0], expected, name);
    } else {
      t.deepEqual(errors, [], name);
    }
  }
  t.end();
});

test('view aliases in separate branches resolve independently', (t) => {
  const [link] = audit(`
    const view = nodeUrl(n, "view");
    const titleUrl = view;
    <Link to={showTitle ? titleUrl : view}>{title}</Link>
  `);
  t.deepEqual(link.actions, ['view']);
  t.end();
});

test('self-referencing defaults terminate and background images are ignored', (t) => {
  const rows = audit('let icon = custom; icon = icon || "eye"; <><Icon imgSrc={icon}/><BackgroundImage imgSrc={url}/></>');
  t.deepEqual(rows.map(row => row.icons), [['?', 'eye']]);
  t.end();
});

test('reports separate lines and groups errors for a link and icon on the same line', (t) => {
  const source = `<>
    <a href={getPermalink(node)}><Icon imgSrc="pencil" /></a>
    <PermalinkIcon node={node} />
    <ActionButton icon="external" />
  </>`;
  const results = diagnostics(audit(source));
  t.deepEqual(results.map(row => row.line), [2, 4]);
  t.match(results[0].errors[0], /new tab/);
  t.match(results[0].errors[1], /Invalid icon "pencil".*PermalinkIcon/);
  t.match(results[1].errors[0], /Invalid icon "external"/);
  t.end();
});

test('only the shared control can label its permalink and must open a new tab', (t) => {
  const source = 'const url = getPermalink(n); <a href={url} target="_blank"><Button><Icon imgSrc="external"/><span>View Permalink</span></Button></a>';
  t.match(issues(source).join(' '), /Invalid text link.*Invalid icon "external"/);
  t.deepEqual(issues(source, { control: true }), []);
  t.match(issues(source.replace('_blank', '_self'), { control: true })[0], /new tab/);
  t.end();
});

test('diagnostics identify the mistake and suggest a fix', (t) => {
  const rows = audit('<Link to={nodeUrl(n,"edit")}><Icon imgSrc="eye"/></Link>');
  const [issue] = diagnostics(rows);
  const message = formatDiagnostic({ ...issue, path: 'src/example.js' });
  t.match(message, /src\/example\.js:1/);
  t.match(message, /Invalid icon "eye".*edit mode.*"pencil"/);
  t.match(message, /ICONS\.md/);
  t.end();
});
