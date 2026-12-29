// Makes the Dioxus components, and the types for plain pages, from the React components, so that each is written once. It knows only the plain
// React that AGENTS.md allows, and stops with the file and line at anything else.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { parseSync } from 'oxc-parser';

const STRING = { kind: 'String' };
const LITERAL = { kind: 'literal' };
const BOOL = { kind: 'bool' };
const NUMBER = { kind: 'u32' };
const COUNT = { kind: 'usize' };
const NONE = { kind: 'none' };
const ELEMENT = { kind: 'Element' };
const UNIT = { kind: 'unit' };
const MOUSE_EVENT = { kind: 'event', name: 'MouseEvent' };
const FORM_EVENT = { kind: 'event', name: 'FormEvent' };
const ICON_NAME = { kind: 'enum', name: 'IconName' };
const option = (of) => ({ kind: 'option', of });

const ATTRIBUTES = {
  className: 'class',
  htmlFor: 'r#for',
  type: 'r#type',
  tabIndex: 'tabindex',
  autoComplete: 'autocomplete',
  inputMode: 'inputmode',
  popover: '"popover"',
  popoverTarget: '"popovertarget"',
  defaultValue: '"value"',
};
const PLAIN_ATTRIBUTES = ['id', 'role', 'value', 'checked', 'disabled', 'placeholder'];

/** In an env: this markup is in a loop or an if, where Dioxus cannot use hooks. */
const NESTED = Symbol('nested');

const toSnake = (name) => name.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
const toPascal = (name) => name.replace(/(^|-)(\w)/g, (_, _dash, letter) => letter.toUpperCase());
/** Dioxus spells the two that match a native event as one word. */
const toProp = (name) => (['onClick', 'onChange'].includes(name) ? name.toLowerCase() : toSnake(name));
const quote = (text) => JSON.stringify(text);
const quoteForFormat = (text) => quote(text).replace(/[{}]/g, '$&$&');
const indent = (text) => text.replace(/^(?=.)/gm, '    ');

// Reading the files

let file;
const signatures = new Map();
const helpers = new Map();
const parse = (path) => {
  const source = readFileSync(path, 'utf8');
  const { program, comments, errors } = parseSync(path, source, { preserveParens: false });
  if (errors.length > 0) throw new Error(`${path}: ${errors[0].message}`);
  return { path, source, program, comments };
};

function fail(node, message) {
  const line = file.source.slice(0, node.start).split('\n').length;
  throw new Error(`${file.path}:${line}\n  ${message}\n  AGENTS.md says what a component can be written with.`);
}

const tsFiles = (folder) =>
  readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.ts'))
    .map((entry) => `${entry.parentPath}/${entry.name}`.replaceAll('\\', '/'))
    .toSorted();

const components = ['primitives', 'components', 'blocks']
  .map((tier) => `react/${tier}`)
  .filter(existsSync)
  .flatMap((folder) => readdirSync(folder).map((name) => parse(`${folder}/${name}`)));
const scripts = tsFiles('src').map(parse);
const elements = parse('react/elements.ts');
const icons = Object.keys(JSON.parse(readFileSync('icons.json', 'utf8')));
const index = parse('react/index.ts');

const exported = new Set(
  index.program.body.flatMap((node) => (node.specifiers ?? []).map((specifier) => specifier.exported.name)),
);
const visibility = (name) => (exported.has(name) ? 'pub' : 'pub(crate)');

/** The doc comment just above `node`, as Rust doc lines. */
function toDocs(node, names = []) {
  const comment = file.comments.find(
    ({ type, value, end, start }) =>
      type === 'Block' && value.startsWith('*') && start < node.start && file.source.slice(end, node.start).trim() === '',
  );
  if (comment === undefined) return '';
  const lines = comment.value
    .slice(1)
    .split('\n')
    .map((line) => line.replace(/^\s*\* ?/, '').trim())
    .filter((line, at, all) => line !== '' || (at !== 0 && at !== all.length - 1));
  return lines
    .map((line) =>
      line.replace(/`(\w+)`/g, (whole, name) => (names.includes(name) || helpers.has(name) ? `\`${toProp(name)}\`` : whole)),
    )
    .map((line) => `/// ${line}`.trimEnd())
    .join('\n')
    .concat('\n');
}

const declarations = ({ program }) =>
  program.body.map((node) => ({ node, declaration: node.declaration ?? node }));

const aliases = new Map();
for (const source of [...scripts, ...components])
  for (const { node, declaration } of declarations(source))
    if (declaration.type === 'TSTypeAliasDeclaration')
      aliases.set(declaration.id.name, { source, node, declaration });

const details = new Map();
walk(elements.program, (node) => {
  if (node.type !== 'TSPropertySignature' || !String(node.key.value).startsWith('oncw-')) return;
  const parameter = node.typeAnnotation.typeAnnotation.params[0];
  details.set(node.key.value, parameter?.typeAnnotation.typeAnnotation.typeArguments.params[0]);
});

function walk(node, visit) {
  if (node === null || typeof node !== 'object') return;
  if (Array.isArray(node)) return node.forEach((each) => walk(each, visit));
  if (typeof node.type === 'string') visit(node);
  for (const value of Object.values(node)) walk(value, visit);
}

// Types

/** Every enum and struct that a component needs, in the order they were met. */
const types = new Map();

function toType(node, generics = new Map()) {
  switch (node.type) {
    case 'TSStringKeyword':
      return STRING;
    case 'TSBooleanKeyword':
      return BOOL;
    case 'TSNumberKeyword':
      return NUMBER;
    case 'TSVoidKeyword':
      return UNIT;
    case 'TSTypeOperator':
      return toType(node.typeAnnotation, generics);
    case 'TSArrayType':
      return { kind: 'list', of: toType(node.elementType, generics) };
    case 'TSFunctionType': {
      const [parameter] = node.params;
      return { kind: 'handler', of: parameter ? toType(parameter.typeAnnotation.typeAnnotation, generics) : UNIT };
    }
    case 'TSUnionType': {
      const others = node.types.filter((each) => !['TSNullKeyword', 'TSUndefinedKeyword'].includes(each.type));
      if (others.length === 1 && others.length < node.types.length) return option(toType(others[0], generics));
      return fail(node, 'Give this set of choices a name: export type Size = ...');
    }
    case 'TSTypeReference': {
      const { name } = node.typeName;
      if (generics.has(name)) return generics.get(name);
      if (name === 'ReactNode') return ELEMENT;
      if (name === 'MouseEvent') return MOUSE_EVENT;
      if (name === 'IconName') return ICON_NAME;
      return toNamedType(node, name);
    }
    default:
      return fail(node, `There is no Rust type for this (${node.type}).`);
  }
}

/** Rust has no use for `Value extends string`, so each becomes what it extends. */
function toGenerics(typeParameters) {
  return new Map((typeParameters?.params ?? []).map(({ name, constraint }) => [name.name, toType(constraint)]));
}

function toNamedType(node, name) {
  const known = types.get(name);
  if (known !== undefined) return known;
  const alias = aliases.get(name);
  if (alias === undefined) return fail(node, `"${name}" is not a type from this repo.`);
  const before = file;
  file = alias.source;
  const { typeAnnotation: definition, typeParameters } = alias.declaration;
  const generics = toGenerics(typeParameters);
  let type;
  if (definition.type === 'TSUnionType' && definition.types.every((each) => typeof each.literal?.value === 'string')) {
    type = { kind: 'enum', name, values: definition.types.map((each) => each.literal.value) };
  } else if (definition.type === 'TSTypeLiteral') {
    const fields = definition.members.map((member) => ({
      name: member.key.name,
      optional: member.optional,
      docs: toDocs(member),
      type: toMemberType(member, generics),
    }));
    type = { kind: 'struct', name, fields };
  } else fail(definition, `"${name}" has to be a set of words or an object.`);
  type.docs = toDocs(alias.node);
  types.set(name, type);
  file = before;
  return type;
}

function toMemberType(member, generics) {
  const type = toType(member.typeAnnotation.typeAnnotation, generics);
  return member.optional && type.kind !== 'option' ? option(type) : type;
}

function toRust(type) {
  switch (type.kind) {
    case 'option':
      return `Option<${toRust(type.of)}>`;
    case 'list':
      return `Vec<${toRust(type.of)}>`;
    case 'handler':
      return `EventHandler<${toRust(type.of)}>`;
    case 'unit':
      return '()';
    case 'enum':
    case 'struct':
    case 'event':
      return type.name;
    default:
      return type.kind;
  }
}

const isCopy = (type) =>
  type.kind === 'option'
    ? isCopy(type.of)
    : ['bool', 'u32', 'usize', 'enum', 'handler', 'literal', 'none', 'unit'].includes(type.kind);
const isSame = (one, other) => toRust(one) === toRust(other);

// Expressions. Each gives { code, type }, and `place` when it names something that already exists.

const owned = ({ code, type, place }) => (place && !isCopy(type) ? `${code}.clone()` : code);
const toKey = (node) => file.source.slice(node.start, node.end);
const isMissing = (node) => (node.type === 'Literal' && node.value === null) || node.name === 'undefined';

/** What `node` is compared with null or undefined, or null when it is some other test. */
function toMissingTest(node) {
  if (node.type !== 'BinaryExpression' || !isMissing(node.right) || !/^[!=]==?$/.test(node.operator)) return null;
  return { subject: node.left, isPresent: node.operator.startsWith('!') };
}

function toExpression(node, env, wanted) {
  const narrowed = env.get(toKey(node));
  if (narrowed !== undefined) return { ...narrowed, place: true };
  if (isMissing(node)) return { code: 'None', type: NONE };
  switch (node.type) {
    case 'TSAsExpression':
      return toExpression(node.expression, env, wanted);
    case 'ChainExpression':
      return toFound(node.expression, env);
    case 'Literal':
      return toLiteral(node, wanted);
    case 'Identifier':
      return fail(node, `"${node.name}" is not a prop or a const of this component.`);
    case 'TemplateLiteral':
      return toFormat(node, env);
    case 'MemberExpression':
      return toMember(node, env);
    case 'UnaryExpression': {
      const { code, type } = toExpression(node.argument, env, wanted);
      if (node.operator === '!' && type.kind === 'bool') return { code: `!${code}`, type };
      if (node.operator === '-' && node.argument.type === 'Literal') return { code: `-${code}`, type };
      return fail(node, `"${node.operator}" only works on a boolean, or - on a number.`);
    }
    case 'LogicalExpression':
      return toLogical(node, env);
    case 'BinaryExpression':
      return toComparison(node, env);
    case 'ConditionalExpression':
      return toChoice(node, env, wanted);
    case 'CallExpression':
      return node.callee.type === 'MemberExpression' ? toListCall(node, env) : toHelperCall(node, env);
    case 'ArrayExpression':
      return toList(node, env);
    case 'JSXElement':
    case 'JSXFragment':
      return { code: `rsx! {\n${indent(toMarkup(node, env))}\n}`, type: ELEMENT };
    default:
      return fail(node, `This cannot be turned into Rust (${node.type}). Move the logic into the component's script.`);
  }
}

function toLiteral(node, wanted) {
  const target = wanted?.kind === 'option' ? wanted.of : wanted;
  if (typeof node.value === 'boolean') return { code: String(node.value), type: BOOL };
  if (typeof node.value === 'number') return { code: String(node.value), type: NUMBER };
  if (target?.kind !== 'enum') return { code: quote(node.value), type: LITERAL };
  if (target.values !== undefined && !target.values.includes(node.value))
    fail(node, `"${node.value}" is not a ${target.name}.`);
  return { code: `${target.name}::${toPascal(node.value)}`, type: target };
}

const isName = (code) => /^\w+$/.test(code);

function toFormat(node, env) {
  const values = node.expressions.map((each) => {
    const { code, type } = toExpression(each, env);
    if (!['String', 'u32', 'usize'].includes(type.kind)) fail(each, 'Only text and numbers can go inside text.');
    return code;
  });
  const text = node.quasis
    .map(({ value }, at) => quoteForFormat(value.cooked).slice(1, -1) + (at < values.length ? `{${isName(values[at]) ? values[at] : ''}}` : ''))
    .join('');
  return { code: `format!(${[`"${text}"`, ...values.filter((code) => !isName(code))].join(', ')})`, type: STRING };
}

function toMember(node, env) {
  if (node.computed) fail(node, 'Use .map() or .find() instead of an index.');
  const property = node.property.name;
  if (node.object.type === 'MemberExpression' && node.object.property.name === 'target') {
    const { code, type } = toExpression(node.object.object, env);
    if (type === FORM_EVENT && property === 'value') return { code: `${code}.value()`, type: STRING };
    if (type === FORM_EVENT && property === 'checked') return { code: `${code}.checked()`, type: BOOL };
  }
  const { code, type } = toExpression(node.object, env);
  if (type.kind === 'custom-event' && property === 'detail') return { code, type: type.of, place: true };
  if (type.kind === 'list' && property === 'length') return { code: `${code}.len()`, type: COUNT };
  const field = type.kind === 'struct' ? type.fields.find((each) => each.name === property) : undefined;
  if (field === undefined) return fail(node, `There is no "${property}" to read here.`);
  return { code: `${code}.${toSnake(property)}`, type: field.type, place: true };
}

/** `list.find((each) => test)?.field` */
function toFound(node, env) {
  const call = node.object;
  if (node.type !== 'MemberExpression' || call?.callee?.property?.name !== 'find')
    return fail(node, 'The only use of ?. here is list.find(...)?.field.');
  const list = toExpression(call.callee.object, env);
  const [test] = call.arguments;
  const [{ name }] = test.params;
  const inner = new Map(env).set(name, { code: toSnake(name), type: list.type.of });
  const field = toMember({ ...node, object: test.params[0] }, inner);
  const code = `${list.code}.iter().find(|${toSnake(name)}| ${toExpression(test.body, inner).code}).map(|${toSnake(name)}| ${owned(field)})`;
  return { code, type: option(field.type) };
}

function toLogical(node, env) {
  const left = toExpression(node.left, env);
  const right = toExpression(node.right, env);
  if (node.operator === '??') {
    if (left.type.kind !== 'option' || !isSame(left.type, right.type)) fail(node, 'Both sides of ?? must be the same optional type.');
    return { code: `${owned(left)}.or(${owned(right)})`, type: left.type };
  }
  if (left.type.kind !== 'bool' || right.type.kind !== 'bool') fail(node, `Both sides of ${node.operator} must be true or false.`);
  return { code: `(${left.code} ${node.operator} ${right.code})`, type: BOOL };
}

function toComparison(node, env) {
  const missing = toMissingTest(node);
  if (missing !== null) {
    const { code, type } = toExpression(missing.subject, env);
    if (type.kind !== 'option') fail(node, 'This is never missing.');
    return { code: `${code}.${missing.isPresent ? 'is_some' : 'is_none'}()`, type: BOOL };
  }
  const left = toExpression(node.left, env);
  const right = toExpression(node.right, env, left.type);
  if (['-', '+'].includes(node.operator) && ['u32', 'usize'].includes(left.type.kind))
    return { code: `${left.code} ${node.operator} ${right.code}`, type: left.type };
  const operator = { '===': '==', '!==': '!=' }[node.operator] ?? node.operator;
  if (!['==', '!=', '<', '>', '<=', '>='].includes(operator)) fail(node, `"${node.operator}" is not supported.`);
  if (left.type.kind !== 'option' && right.type.kind === 'option')
    return { code: `Some(&${left.code}) ${operator} ${right.code}.as_ref()`, type: BOOL };
  return { code: `${left.code} ${operator} ${right.code}`, type: BOOL };
}

function toChoice(node, env, wanted) {
  const test = toExpression(node.test, env);
  if (test.type.kind !== 'bool') fail(node.test, 'Compare this with something, so that it is true or false.');
  const yes = toExpression(node.consequent, env, wanted);
  const no = toExpression(node.alternate, env, wanted);
  if (yes.type === NONE || no.type === NONE) {
    const present = yes.type === NONE ? no : yes;
    const condition = yes.type === NONE ? `(!${isName(test.code) ? test.code : `(${test.code})`})` : `(${test.code})`;
    const code = present.type === LITERAL ? `then_some(${present.code})` : `then(|| ${owned(present)})`;
    return { code: `${condition}.${code}`, type: option(present.type) };
  }
  if (!isSame(yes.type, no.type)) fail(node, 'Both answers must be the same type.');
  return { code: `if ${test.code} { ${owned(yes)} } else { ${owned(no)} }`, type: yes.type };
}

function toListCall(node, env) {
  const list = toExpression(node.callee.object, env);
  const method = node.callee.property.name;
  const [test] = node.arguments;
  if (list.type.kind !== 'list' || test?.type !== 'ArrowFunctionExpression')
    return fail(node, 'Here, a value can only be a list, with .filter(), .some() or .flatMap().');
  const name = toSnake(test.params[0].name);
  const inner = new Map(env).set(test.params[0].name, { code: name, type: list.type.of });
  const body = toExpression(test.body, inner);
  const each = `|${name}| { ${body.code} }`;
  if (method === 'some') return { code: `${list.code}.iter().any(${each})`, type: BOOL };
  if (method === 'filter') return { code: `${list.code}.iter().filter(${each}).cloned().collect::<Vec<_>>()`, type: list.type };
  if (method === 'flatMap') return { code: `${list.code}.iter().flat_map(${each}).collect::<Vec<_>>()`, type: body.type };
  return fail(node, `.${method}() is not supported. Use .filter(), .some() or .flatMap().`);
}

function toList(node, env) {
  const parts = node.elements.map((each) => {
    const value = toExpression(each.type === 'SpreadElement' ? each.argument : each, env);
    return each.type === 'SpreadElement'
      ? { code: owned(value), type: value.type }
      : { code: `vec![${owned(value)}]`, type: { kind: 'list', of: value.type } };
  });
  if (parts.length === 0) fail(node, 'A list needs something in it.');
  const code = parts.length === 1 ? parts[0].code : `[${parts.map((part) => part.code).join(', ')}].concat()`;
  return { code, type: parts[0].type };
}

function toHelperCall(node, env) {
  const helper = helpers.get(node.callee.name);
  if (helper === undefined) return fail(node, 'Only a function from this repo can be called here.');
  const values = helper.parameters.map(({ type }, at) =>
    node.arguments[at] === undefined ? 'None' : convert(node.arguments[at], env, type),
  );
  return { code: `${toSnake(node.callee.name)}(${values.join(', ')})`, type: helper.type };
}

/** `node` as a value of `type`, to give to a prop or a function. */
function convert(node, env, type) {
  const target = type.kind === 'option' ? type.of : type;
  if (target.kind === 'handler') return toHandler(node, env, target);
  const value = toExpression(node, env, type);
  if (isSame(value.type, type) || isSame(value.type, target) || value.type === NONE) return owned(value);
  if (value.type === LITERAL && target.kind === 'String') return `${value.code}.to_string()`;
  if (value.type.kind === 'enum' && target.kind === 'enum') {
    const arms = value.type.values.map((each) => `${value.type.name}::${toPascal(each)} => ${target.name}::${toPascal(each)}`);
    return `match ${value.code} { ${arms.join(', ')} }`;
  }
  return fail(node, `This is ${toRust(value.type)}, and ${toRust(type)} is needed.`);
}

// Event handlers

function toHandler(node, env, { of: argument }) {
  if (node.type === 'ArrowFunctionExpression') return toClosure(node, env, argument);
  const { code, type } = toExpression(node, env);
  const handler = type.kind === 'option' ? type.of : type;
  if (handler.kind !== 'handler' || !isSame(handler.of, argument))
    fail(node, 'This handler is given something else. Write it as (event) => ... or () => ...');
  return code;
}

function toClosure(node, env, argument) {
  const [parameter] = node.params;
  const inner = new Map(env);
  if (parameter !== undefined) inner.set(parameter.name, { code: toSnake(parameter.name), type: argument });
  const statements = node.body.type === 'BlockStatement' ? node.body.body : [node.body];
  const body = statements.map((each) => toCall(each.expression ?? each, inner)).join(' ');
  const type = argument.kind === 'custom-event' ? argument.of : argument;
  const closure = `move |${parameter === undefined ? '_' : toSnake(parameter.name)}: ${toRust(type)}| { ${body} }`;
  // A handler outlives the render that made it, so it gets its own copy of what it uses.
  const copies = [...toNames(node.body)]
    .filter((name) => name !== parameter?.name && env.has(name) && !isCopy(env.get(name).type))
    .map((name) => `let ${env.get(name).code} = ${env.get(name).code}.clone(); `);
  return copies.length === 0 ? closure : `{ ${copies.join('')}${closure} }`;
}

function toNames(root) {
  const names = new Set();
  const properties = new Set();
  walk(root, (node) => {
    if (node.type === 'MemberExpression' && !node.computed) properties.add(node.property);
    if (node.type === 'Identifier' && !properties.has(node)) names.add(node.name);
  });
  return names;
}

function toCall(node, env) {
  const call = node.type === 'ChainExpression' ? node.expression : node;
  if (call.type !== 'CallExpression') return fail(node, 'A handler can only call the props it was given.');
  const method = call.callee.property?.name;
  if (method === 'preventDefault' || method === 'stopPropagation')
    return `${toExpression(call.callee.object, env).code}.${toSnake(method)}();`;
  const { code, type } = toExpression(call.callee, env);
  const handler = type.kind === 'option' ? type.of : type;
  if (handler.kind !== 'handler') fail(call, 'A handler can only call the props it was given.');
  const [argument] = call.arguments;
  const value = handler.of === UNIT ? '()' : convert(argument, env, handler.of);
  return type.kind === 'option' ? `if let Some(handler) = ${code} { handler.call(${value}); }` : `${code}.call(${value});`;
}

// Markup

/** `select` is the select that `node` is in: Dioxus marks the chosen option instead of setting its value. */
function toMarkup(node, env, select) {
  switch (node.type) {
    case 'JSXFragment':
      return node.children.map((child) => toMarkup(child, env, select)).filter(Boolean).join('\n');
    case 'JSXElement':
      return toTag(node, env, select);
    case 'JSXText': {
      if (node.value.includes('&')) fail(node, 'Write the character itself, and not its & code.');
      const lines = node.value.split('\n');
      const text = lines
        .map((line, at) => (at === 0 ? line : line.trimStart()))
        .map((line, at) => (at === lines.length - 1 ? line : line.trimEnd()))
        .filter((line) => line !== '')
        .join(' ');
      return text === '' ? '' : quoteForFormat(text);
    }
    case 'JSXExpressionContainer':
      return node.expression.type === 'JSXEmptyExpression' ? '' : toContent(node.expression, env, select);
    default:
      return fail(node, `This cannot be turned into Dioxus markup (${node.type}).`);
  }
}

function toContent(node, env, select) {
  if (node.type === 'JSXElement' || node.type === 'JSXFragment') return toMarkup(node, env, select);
  if (node.type === 'LogicalExpression' && node.operator === '&&') return toShownIf(node, env, select);
  if (node.type === 'CallExpression' && node.callee.property?.name === 'map') {
    const list = toExpression(node.callee.object, env);
    const [{ params, body }] = node.arguments;
    const [item, position] = params.map(({ name }) => name);
    const inner = new Map(env).set(NESTED, {}).set(item, { code: toSnake(item), type: list.type.of });
    if (position !== undefined) inner.set(position, { code: toSnake(position), type: COUNT });
    const each =
      position === undefined
        ? `${toSnake(item)} in ${owned(list)}`
        : `(${toSnake(position)}, ${toSnake(item)}) in ${owned(list)}.into_iter().enumerate()`;
    return `for ${each} {\n${indent(toMarkup(body, inner, select))}\n}`;
  }
  const value = toExpression(node, env);
  if (value.type.kind === 'Element' || value.type.of?.kind === 'Element') return `{${owned(value)}}`;
  if (['String', 'u32', 'usize'].includes(value.type.kind)) return value.place ? `"{${value.code}}"` : `{${value.code}}`;
  return fail(node, `${toRust(value.type)} cannot be shown. Check that it is there first: x !== undefined && ...`);
}

function toShownIf(node, env, select) {
  const missing = toMissingTest(node.left);
  if (missing?.isPresent) {
    const { code, type } = toExpression(missing.subject, env);
    const name = code.replaceAll('.', '_');
    const inner = new Map(env).set(NESTED, {}).set(toKey(missing.subject), { code: name, type: type.of });
    const content = toContent(node.right, inner, select);
    if (new RegExp(`\\b${name}\\b`).test(content))
      return `if let Some(${name}) = ${code}.clone() {\n${indent(content)}\n}`;
  }
  const test = toExpression(node.left, env);
  if (test.type.kind !== 'bool') fail(node.left, 'Compare this with something, so that it is true or false.');
  return `if ${test.code} {\n${indent(toContent(node.right, new Map(env).set(NESTED, {}), select))}\n}`;
}

function toTag(node, env, select) {
  const { name, attributes } = node.openingElement;
  const component = signatures.get(name.name);
  if (component === undefined && /^[A-Z]/.test(name.name)) fail(node, `"${name.name}" is not a component from this repo.`);
  const isSelect = name.name === 'select';
  const write = component === undefined ? toNativeAttribute : toComponentProp;
  const written = attributes
    .filter((each) => each.type === 'JSXAttribute' && !toName(each).startsWith('oncw-'))
    .filter((each) => !(isSelect && toName(each) === 'value'))
    .map((each) => write(each, env, { node, component }));
  // Dioxus reads these in the order React does, but wants them last.
  if (attributes.some((each) => each.type === 'JSXSpreadAttribute')) written.push('..attributes');
  if (name.name === 'option' && select !== undefined) {
    const value = toExpression(toAttribute(node, 'value').value.expression, env);
    const chosen = toExpression(toAttribute(select, 'value').value.expression, env);
    written.push(`selected: ${value.code} == ${chosen.code}`);
  }
  const children = node.children.map((child) => toMarkup(child, env, isSelect ? node : select)).filter(Boolean);
  const lines = [...written.map((line) => `${line},`), ...children];
  return lines.length === 0 ? `${name.name} {}` : `${name.name} {\n${indent(lines.join('\n'))}\n}`;
}

const toName = ({ name }) => (name.type === 'JSXNamespacedName' ? `${name.namespace.name}:${name.name.name}` : name.name);
const toAttribute = (node, name) =>
  node.openingElement.attributes.find((each) => each.type === 'JSXAttribute' && toName(each) === name);
const toValue = ({ value }) => (value?.type === 'JSXExpressionContainer' ? value.expression : value);

function toComponentProp(attribute, env, { node, component }) {
  const name = toName(attribute);
  const value = toValue(attribute);
  if (name === 'key') return toElementKey(value, env);
  const prop = component.props.find((each) => each.name === name);
  if (prop === undefined) {
    if (component.extends === undefined || !name.includes('-')) fail(node, `This component has no "${name}".`);
    return `${quote(name)}: ${toText(value, env)}`;
  }
  return `${prop.rust}: ${value === null ? 'true' : convert(value, env, prop.type)}`;
}

function toNativeAttribute(attribute, env, { node }) {
  const name = toName(attribute);
  const value = toValue(attribute);
  if (name === 'key') return toElementKey(value, env);
  if (/^on[A-Z]/.test(name)) return toNativeEvent(name, value, env, node);
  const isCustom = node.openingElement.name.name.includes('-');
  if (!name.includes('-') && ATTRIBUTES[name] === undefined && !PLAIN_ATTRIBUTES.includes(name))
    fail(attribute, `Add "${name}" to the attributes that build-dioxus.mjs knows.`);
  const rustName = name.includes('-') || isCustom ? quote(name) : (ATTRIBUTES[name] ?? name);
  if (name === 'defaultValue') {
    if (env.has(NESTED)) fail(attribute, 'A field that is not always there cannot have a defaultValue.');
    // Unquoted, Dioxus writes `value` again on every render. Its server gets `initial_value` wrong.
    return `${rustName}: use_hook(|| ${toText(value, env)})`;
  }
  if (['checked', 'disabled'].includes(name)) return `${rustName}: ${toExpression(value, env).code}`;
  return `${rustName}: ${toText(value, env)}`;
}

/** An attribute's value as text, or as `None` to leave the attribute out. */
function toText(node, env) {
  const value = toExpression(node, env);
  const { code, type } = value;
  if (type === LITERAL) return quoteForFormat(node.value ?? '').length > 2 && node.type === 'Literal' ? quoteForFormat(node.value) : code;
  if (type.kind === 'String' || type.of === LITERAL || type.of?.kind === 'String') return owned(value);
  if (type.kind === 'enum') return `${code}.name()`;
  if (type.kind === 'option' && isCopy(type.of)) return `${code}.map(|value| value.to_string())`;
  if (['bool', 'u32', 'usize'].includes(type.kind))
    return /^[\w.]+$/.test(code) ? `${code}.to_string()` : node.type === 'UnaryExpression' ? quote(code) : `(${code}).to_string()`;
  return fail(node, `${toRust(type)} cannot be an attribute.`);
}

function toElementKey(node, env) {
  const { code, place } = toExpression(node, env);
  if (!place) fail(node, 'A key has to be a field, such as item.id.');
  return `key: "{${code}}"`;
}

function toNativeEvent(name, value, env, node) {
  const tag = node.openingElement.name.name;
  const isTyped = tag === 'textarea' || (tag === 'input' && toAttribute(node, 'type')?.value.value !== 'checkbox');
  const event = { onClick: MOUSE_EVENT, onChange: FORM_EVENT, onSubmit: FORM_EVENT }[name];
  if (event === undefined) fail(value, `Handle "${name}" in the component's script.`);
  // React's onChange on a field is the browser's input event.
  const rustName = name === 'onChange' && isTyped ? 'oninput' : name.toLowerCase();
  if (value.type === 'ArrowFunctionExpression') return `${rustName}: ${toClosure(value, env, event)}`;
  const { code, type } = toExpression(value, env);
  toHandler(value, env, { of: event });
  const run = type.kind === 'option' ? `if let Some(handler) = ${code} { handler.call(event); }` : `${code}.call(event);`;
  return `${rustName}: move |event: ${event.name}| { ${run} }`;
}

// Components, and the functions they share


function toSignature(declaration) {
  const generics = toGenerics(declaration.typeParameters);
  const [parameter] = declaration.params;
  if (parameter === undefined) return { props: [] };
  if (parameter.type !== 'ObjectPattern') fail(parameter, 'Name each prop here: ({ label, value }: Props).');
  const defaults = new Map(
    parameter.properties
      .filter((each) => each.value?.type === 'AssignmentPattern')
      .map((each) => [each.key.name, each.value.right]),
  );
  const annotation = parameter.typeAnnotation.typeAnnotation;
  const definition = aliases.get(annotation.typeName?.name)?.declaration.typeAnnotation ?? annotation;
  const parts = definition.type === 'TSIntersectionType' ? definition.types : [definition];
  const omitted = parts.find((part) => part.typeName?.name === 'Omit');
  const members = parts.filter((part) => part.type === 'TSTypeLiteral').flatMap((part) => part.members);
  const names = members.map((member) => member.key.name);
  const props = members.map((member) => {
    const fallback = defaults.get(member.key.name);
    const type = fallback === undefined ? toMemberType(member, generics) : toType(member.typeAnnotation.typeAnnotation, generics);
    return {
      name: member.key.name,
      rust: toProp(member.key.name),
      type,
      docs: toDocs(member, names),
      default: fallback === undefined ? (member.optional ? '' : null) : ` = ${toExpression(fallback, new Map(), type).code}`,
    };
  });
  return { props, extends: omitted?.typeArguments.params[0].typeArguments.params[0].literal.value };
}

function toComponent({ node, declaration }) {
  const { props, extends: tag } = signatures.get(declaration.id.name);
  const env = new Map(props.map((prop) => [prop.name, { code: prop.rust, type: prop.type }]));
  const parameters = props.map(
    (prop) => `${prop.docs}${prop.default === null ? '' : `#[props(default${prop.default})] `}${prop.rust}: ${toRust(prop.type)},`,
  );
  if (tag !== undefined)
    parameters.push(`#[props(extends = GlobalAttributes, extends = ${tag})] attributes: Vec<Attribute>,`);
  const docs = toDocs(node, props.map(({ name }) => name));
  return `${docs}#[component]
${visibility(declaration.id.name)} fn ${declaration.id.name}(${parameters.length === 0 ? '' : `\n${indent(parameters.join('\n'))}\n`}) -> Element {
${indent(toBody(declaration.body, env, ELEMENT))}
}
`;
}

function toBody({ body }, env, type) {
  const lines = [];
  for (const statement of body) {
    if (statement.type === 'VariableDeclaration') lines.push(...toConst(statement, env, body));
    else if (statement.type === 'IfStatement' && statement.alternate === null) {
      const result = statement.consequent.type === 'BlockStatement' ? statement.consequent.body[0] : statement.consequent;
      if (result.type !== 'ReturnStatement') fail(result, 'An if can only return early.');
      lines.push(`if ${toExpression(statement.test, env).code} {\n${indent(`return ${convert(result.argument, env, type)};`)}\n}`);
    } else if (statement.type === 'ReturnStatement') lines.push(convert(statement.argument, env, type));
    else fail(statement, 'Use only const, an early return and a return. Other logic goes in the script.');
  }
  return lines.join('\n');
}

function toConst(statement, env, body) {
  const [{ id, init }] = statement.declarations;
  const hook = init.type === 'CallExpression' ? init.callee.name : undefined;
  if (/^use[A-Z]/.test(hook ?? '') && !['useId', 'useReady'].includes(hook))
    fail(init, 'Keep what changes in the script, so that every app shares it.');
  if (id.type !== 'Identifier') fail(id, 'Give each value its own const.');
  const name = toSnake(id.name);
  if (hook === 'useId') {
    env.set(id.name, { code: name, type: STRING });
    return [`let ${name} = use_element_id();`, ...toListeners(body, env)];
  }
  if (hook === 'useReady') {
    env.set(id.name, { code: name, type: BOOL });
    return [`let ${name} = listening();`];
  }
  const value = toExpression(init, env);
  env.set(id.name, { code: name, type: value.type });
  return [`let ${name} = ${owned(value)};`];
}

/** Dioxus cannot hear custom events from markup, so each is listened for by the element's id. */
function toListeners(body, env) {
  const lines = [];
  const isReadyUsed = toNames(body).has('useReady');
  walk(body, (node) => {
    if (node.type !== 'JSXElement') return;
    for (const attribute of node.openingElement.attributes) {
      if (attribute.type !== 'JSXAttribute' || !toName(attribute).startsWith('oncw-')) continue;
      const id = toAttribute(node, 'id');
      if (id === undefined) fail(node, 'An element with an oncw- event needs an id.');
      const event = toName(attribute);
      if (!details.has(event)) fail(attribute, `Add "${event}" to react/elements.ts.`);
      const detail = details.get(event);
      const type = detail === undefined ? option(UNIT) : toType(detail);
      if (type.kind === 'struct') type.isDetail = true;
      const handler = toClosure(toValue(attribute), env, { kind: 'custom-event', of: type });
      const { code } = toExpression(toValue(id), env);
      const call = `use_element_event(&${code}, ${quote(event.slice(2))}, use_callback(${handler}));`;
      lines.push(isReadyUsed ? `let listening = ${call}` : call);
    }
  });
  return lines;
}

function toHelperSignature(declaration) {
  const generics = toGenerics(declaration.typeParameters);
  const returned = declaration.returnType.typeAnnotation;
  const isAsync = returned.typeName?.name === 'Promise';
  return {
    isAsync,
    type: toType(isAsync ? returned.typeArguments.params[0] : returned, generics),
    parameters: declaration.params.map((parameter) => {
      const type = toMemberType(parameter, generics);
      return { name: parameter.name ?? type.name.toLowerCase(), type };
    }),
  };
}

/** Rust cannot wait for this without stopping when its component goes, so it is told the answer instead. */
function toScriptCall({ node, declaration }, { parameters, type }) {
  if (parameters.length !== 1) fail(declaration, 'A function that returns a promise takes one object.');
  const [parameter] = parameters;
  parameter.type.isArgument = true;
  for (const field of parameter.type.fields) (field.type.of ?? field.type).isArgument = true;
  const name = declaration.id.name;
  return `${toDocs(node)}///
/// Here \`then\` is given the answer. It can outlive the component that asked, so the signals it uses must too.
pub fn ${toSnake(name)}(${parameter.name}: ${toRust(parameter.type)}, then: impl FnOnce(${toRust(type)}) + 'static) {
    call_script(${quote(name)}, ${parameter.name}, then);
}
`;
}

function toHelper({ node, declaration }) {
  const signature = helpers.get(declaration.id.name);
  if (signature.isAsync) return toScriptCall({ node, declaration }, signature);
  const { parameters, type } = signature;
  const env = new Map(parameters.map((each) => [each.name, { code: toSnake(each.name), type: each.type }]));
  const list = parameters.map((each) => `${toSnake(each.name)}: ${toRust(each.type)}`).join(', ');
  return `${toDocs(node)}${visibility(declaration.id.name)} fn ${toSnake(declaration.id.name)}(${list}) -> ${toRust(type)} {
${indent(toBody(declaration.body, env, type))}
}
`;
}

function toTypeDeclaration(type) {
  const { name, docs } = type;
  if (type.kind === 'enum')
    return `${docs}#[derive(Clone, Copy, PartialEq, Debug${type.isArgument ? ', Serialize' : ''})]
${type.isArgument ? '#[serde(rename_all = "kebab-case")]\n' : ''}${visibility(name)} enum ${name} {
${type.values.map((value) => `    ${toPascal(value)},`).join('\n')}
}

impl ${name} {
    #[allow(dead_code)]
    pub(crate) fn name(self) -> &'static str {
        match self {
${type.values.map((value) => `            ${name}::${toPascal(value)} => ${quote(value)},`).join('\n')}
        }
    }
}
`;
  const skip = (field) => (type.isArgument && field.optional ? '#[serde(skip_serializing_if = "Option::is_none")]\n' : '');
  const fields = type.fields.map((field) => `${field.docs}${skip(field)}pub ${toSnake(field.name)}: ${toRust(field.type)},`).join('\n');
  const derives = `Clone, PartialEq, Debug${type.isDetail ? ', Deserialize' : ''}${type.isArgument ? ', Serialize' : ''}`;
  const attributes = `#[derive(${derives})]\n${type.isDetail || type.isArgument ? '#[serde(rename_all = "camelCase")]\n' : ''}`;
  const struct = `${docs}${attributes}${visibility(name)} struct ${name} {\n${indent(fields)}\n}\n`;
  return type.isDetail ? struct : `${struct}\n${toBuilder(type)}`;
}

/** Text can be given to `new` as a &str or a String. */
const toAccepted = (type) => (type.kind === 'String' ? 'impl Into<String>' : toRust(type));
const toGiven = (field, type) => (type.kind === 'String' ? `${toSnake(field.name)}.into()` : toSnake(field.name));

function toBuilder({ name, fields }) {
  const required = fields.filter((field) => !field.optional);
  const values = fields.map((field) => `${toSnake(field.name)}: ${field.optional ? 'None' : toGiven(field, field.type)},`);
  const setters = fields
    .filter((field) => field.optional)
    .map(
      (field) => `
pub fn ${toSnake(field.name)}(mut self, ${toSnake(field.name)}: ${toAccepted(field.type.of)}) -> Self {
    self.${toSnake(field.name)} = Some(${toGiven(field, field.type.of)});
    self
}
`,
    );
  return `impl ${name} {
    pub fn new(${required.map((field) => `${toSnake(field.name)}: ${toAccepted(field.type)}`).join(', ')}) -> Self {
        Self {
${indent(indent(indent(values.join('\n'))))}
        }
    }
${indent(setters.join(''))}}
`;
}

const isFunction = ({ declaration }) => declaration.type === 'FunctionDeclaration';
const functions = [
  // Of the scripts, only the functions that react/index.ts passes on to apps.
  ...scripts.flatMap((source) =>
    declarations(source)
      .filter((each) => isFunction(each) && exported.has(each.declaration.id.name))
      .map((each) => ({ ...each, source, isComponent: false })),
  ),
  ...components.flatMap((source) =>
    declarations(source)
      .filter(isFunction)
      .map((each) => ({ ...each, source, isComponent: /^[A-Z]/.test(each.declaration.id.name) })),
  ),
];
for (const { source, declaration, isComponent } of functions) {
  file = source;
  if (isComponent) signatures.set(declaration.id.name, toSignature(declaration));
  else helpers.set(declaration.id.name, toHelperSignature(declaration));
}
const written = functions.map((each) => {
  file = each.source;
  try {
    return each.isComponent ? toComponent(each) : toHelper(each);
  } catch (error) {
    // Something this file never expected. Say where, since the message alone would not.
    if (error instanceof TypeError) error.message = `${file.path}, in ${each.declaration.id.name}: ${error.message}`;
    throw error;
  }
});

/** The Rust file. build.mjs writes it. */
export const rust = `// Generated from react/ by build-dioxus.mjs.
use crate::bridge::{call_script, use_element_event, use_element_id};
use crate::IconName;
use dioxus::prelude::*;
use serde::{Deserialize, Serialize};

${[...[...types.values()].map(toTypeDeclaration), ...written].join('\n')}`;

// The same components, typed for a page that has only cw.js

const toPlainType = (text) =>
  text
    .replaceAll('export ', '')
    .replace(/Omit<\s*ComponentProps<'\w+'>,[^>]*>/g, 'Attributes')
    .replace(/MouseEvent<\w+>/g, 'MouseEvent')
    .replace(/\bReactNode\b/g, 'Child');

const slice = (source, node) => source.source.slice(node.start, node.end);
const plainTypes = [...scripts, ...components].flatMap((source) =>
  declarations(source)
    .filter(({ declaration }) => declaration.type === 'TSTypeAliasDeclaration')
    .map(({ declaration }) => slice(source, declaration)),
);
const plainFunctions = functions
  .filter(({ declaration }) => exported.has(declaration.id.name))
  .map((each) => {
    file = each.source;
    const { id, params, typeParameters, returnType } = each.declaration;
    const generics = typeParameters ? slice(file, typeParameters) : '';
    const list = params.map((parameter) => `${parameter.name ?? 'props'}${slice(file, parameter.typeAnnotation)}`).join(', ');
    const comment = file.comments.findLast(
      ({ value, start, end }) => value.startsWith('*') && start < each.node.start && file.source.slice(end, each.node.start).trim() === '',
    );
    const docs = comment === undefined ? '' : `/*${comment.value}*/\n`;
    return `${docs}function ${id.name}${generics}(${list})${each.isComponent ? ': Node' : slice(file, returnType)};`;
  });

/** Types for the `CursedWolf` that cw.js adds to a page. */
export const plainDeclarations = `// Generated by build-dioxus.mjs.
declare namespace CursedWolf {
  /** What a component gives you, for \`render\` or to put inside another. */
  type Node = { readonly type: unknown; readonly props: unknown };
  type Child = Node | string | number | boolean | null | undefined | Child[];
  type Attributes = { [name: string]: unknown };
  type IconName = ${icons.map((name) => `'${name}'`).join(' | ')};

  /** Makes a component, or an element by its tag name: h(Button, { onClick: save }, 'Save'). */
  function h<Props>(component: (props: Props) => Node, props: Omit<Props, 'children'>, ...children: Child[]): Node;
  function h(tag: string, props: Attributes | null, ...children: Child[]): Node;
  /** Shows \`node\` inside \`container\`. Call it again after a change, or with null to clear it. */
  function render(node: Node | null, container: Element): void;
  function openDialog(dialog: HTMLDialogElement): void;

${indent(toPlainType([...plainTypes, ...plainFunctions].join('\n\n'))).replace(/^ {4}/gm, '  ')}
}
`;
