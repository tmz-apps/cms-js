import * as babel from '@babel/core';

// Shared by the library and app checks. Never import Babel into the UI.
// Collect possible values without executing application code. Keep unknowns
// visible for review, even if another branch resolves to a known value.
function values(path, mode, bindings = new Set()) {
  if (!path?.node) {
    return ['?'];
  }
  const visit = (child, next = mode) => values(child, next, bindings);
  if (path.isIdentifier()) {
    const binding = path.scope.getBinding(path.node.name);
    if (!binding?.path.isVariableDeclarator() || bindings.has(binding)) {
      return ['?'];
    }
    const sources = [binding.path.get('init')];
    for (const write of binding.constantViolations) {
      if (!write.isAssignmentExpression({ operator: '=' })) {
        return ['?'];
      }
      sources.push(write.get('right'));
    }
    // Only references on the current path are cyclic. Sibling branches may reuse the same binding.
    bindings.add(binding);
    const result = [];
    for (const source of sources) {
      if (source.node && !source.isNullLiteral()) {
        result.push(...visit(source));
      }
    }
    bindings.delete(binding);
    return result;
  }
  if (path.isConditionalExpression()) {
    return [...visit(path.get('consequent')), ...visit(path.get('alternate'))];
  }
  if (path.isLogicalExpression()) {
    const left = path.node.operator === '&&' ? [] : visit(path.get('left'));
    return [...left, ...visit(path.get('right'))];
  }
  if (path.isStringLiteral()) {
    const raw = path.node.value;
    if (mode !== 'url') {
      return [raw];
    }
    if (/^\/ncr\/[^/]+\/[^/]+\/edit$/.test(raw)) {
      return ['edit'];
    }
    if (/^\/ncr\/[^/]+\/[^/]+$/.test(raw)) {
      return ['view'];
    }
    return ['other-url'];
  }
  if (mode === 'url' && path.isCallExpression()) {
    const [first, second] = path.get('arguments');
    switch (path.node.callee.name) {
      case 'getPermalink': return ['canonical'];
      case 'nodeUrl':
      case 'pbjUrl': return visit(second, 'template');
      case 'expand': return visit(first, 'template').map(name => name.replace(/^node\./, ''));
      case 'damUrl': return ['asset'];
    }
  }
  return ['?'];
}

function hasText(node) {
  switch (node.type) {
    case 'JSXText': return !!node.value.trim();
    case 'JSXExpressionContainer': return hasText(node.expression);
    case 'JSXFragment':
    case 'JSXElement': return node.children.some(hasText);
    case 'ConditionalExpression': return hasText(node.consequent) || hasText(node.alternate);
    case 'LogicalExpression': return hasText(node.right);
    case 'JSXEmptyExpression':
    case 'BooleanLiteral':
    case 'NullLiteral': return false;
    default: return true;
  }
}


const destinations = {
  edit: 'edit mode',
  asset: 'an asset file',
  'other-url': 'an outside URL',
};

function inspect(row, { control }) {
  const { icons, actions, target, kind, text } = row;
  const errors = [];
  const canonical = actions.includes('canonical');
  if (kind === 'link') {
    if (canonical && target !== '_blank') {
      errors.push('Permalinks must open in a new tab. Set target="_blank" on the permalink anchor.');
    }
    if (text && (actions.includes('edit') || (canonical && !control))) {
      const destination = actions.includes('edit') ? 'edit mode' : 'a permalink';
      errors.push(`Invalid text link to ${destination}. Link the title to the CMS view with nodeUrl(node, "view").`);
    }
  }

  for (const icon of icons) {
    if (icon === '?') {
      continue;
    }
    const invalid = `Invalid icon "${icon}"`;
    if (icon !== 'eye' && actions.includes('view')) {
      errors.push(`${invalid} for CMS view. Use "eye".`);
    }
    if (icon !== 'external' && canonical) {
      errors.push(`${invalid} for a permalink. Use <PermalinkIcon node={node} />.`);
    }
    if (icon === 'external' || icon === 'eye') {
      const wrong = row.link && actions.find(action => !['view', 'canonical', '?'].includes(action));
      if (wrong) {
        const fix = wrong === 'edit' ? 'Use "pencil" for editing.' : 'Remove the icon.';
        errors.push(`${invalid} for ${destinations[wrong] || wrong}. ${fix}`);
      } else if (icon === 'external' && !control && !actions.includes('view')) {
        errors.push(`${invalid} outside PermalinkIcon. Use <PermalinkIcon node={node} /> for a permalink or remove the icon.`);
      }
    }
  }
  return { ...row, errors };
}

export function audit(source, options = {}) {
  const ast = babel.parseSync(source, {
    filename: options.filename,
    babelrc: false,
    configFile: false,
    sourceType: 'unambiguous',
    parserOpts: { plugins: ['exportDefaultFrom', 'jsx'] },
  });
  const rows = [];
  const contexts = new Map();

  function read(path, mode) {
    const result = [...new Set(values(path, mode))];
    return result.length ? result : ['?'];
  }

  babel.traverse(ast, {
    JSXElement(path) {
      const opening = path.get('openingElement');
      const element = opening.node.name.name;
      const line = path.node.loc.start.line;
      const attrs = Object.create(null);
      let spread = false;
      for (const attr of opening.get('attributes')) {
        if (attr.isJSXSpreadAttribute()) {
          spread = true;
          continue;
        }
        const value = attr.get('value');
        attrs[attr.node.name.name] = value.isJSXExpressionContainer() ? value.get('expression') : value;
      }
      const url = attrs.href || attrs.to;
      const link = !!url || ['a', 'Link', 'NavLink', 'RouterLink'].includes(element);
      const handler = attrs.onClick || attrs.modal || attrs.onSelect || attrs.onSubmit || attrs.type;
      const ancestor = path.findParent(p => p.isJSXElement());
      const parent = contexts.get(ancestor?.node);
      const context = {
        link: link || !!parent?.link,
        spread: spread || !!parent?.spread,
        actions: parent?.actions || ['standalone'],
      };
      if (link) {
        context.actions = read(url, 'url');
        rows.push({
          ...context,
          kind: 'link',
          line,
          icons: [],
          target: attrs.target ? read(attrs.target, 'target').join('|') : null,
          text: hasText(path.node),
        });
      } else if (handler && !parent?.link) {
        context.actions = ['handler'];
      }
      contexts.set(path.node, context);
      const icon = attrs.icon || attrs.iconUrl || (element === 'Icon' && (attrs.imgSrc || attrs.src));
      if (icon || element === 'Icon') {
        rows.push({ ...context, kind: 'icon', element, line, icons: read(icon, 'icon') });
      }
    }
  });
  return rows.map(row => inspect(row, options));
}

// Report each correction once per source line.
export function diagnostics(rows) {
  const locations = new Map();
  for (const { path, line, errors } of rows) {
    if (!errors.length) {
      continue;
    }
    const key = `${path}:${line}`;
    const previous = locations.get(key);
    if (previous) {
      previous.errors = [...new Set([...previous.errors, ...errors])];
    } else {
      locations.set(key, { path, line, errors });
    }
  }
  return [...locations.values()];
}

export function formatDiagnostic({ path, line, errors }) {
  return [`${path}:${line}`, ...errors, 'See ICONS.md in @tmz-apps/cms-js.'].join('\n  ');
}
