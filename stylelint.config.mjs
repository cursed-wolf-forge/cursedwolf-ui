const useToken = 'Use a --cw- token from src/tokens.css. If none fits, add one there.';

/** @type {import('stylelint').Config} */
export default {
  reportNeedlessDisables: true,
  reportInvalidScopeDisables: true,
  reportDescriptionlessDisables: true,
  rules: {
    'no-duplicate-selectors': true,
    'no-invalid-position-at-import-rule': true,
    'declaration-block-no-duplicate-properties': true,
    'declaration-no-important': true,
    'property-no-unknown': true,
    'selector-max-id': 0,
    'selector-class-pattern': [
      '^cw-[a-z]+(-[a-z]+)*$',
      { message: 'Class names start with cw- and use kebab-case. For a variant or state, use a data attribute.' },
    ],
    'custom-property-pattern': ['^cw-', { message: 'Custom properties start with --cw-.' }],
    'keyframes-name-pattern': ['^cw-', { message: 'Animation names start with cw-.' }],
    'color-no-hex': [true, { message: useToken }],
    'color-named': ['never', { message: useToken }],
    'function-disallowed-list': [
      ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch'],
      { message: useToken },
    ],
    'property-disallowed-list': [
      ['font-family', 'font-size', 'line-height'],
      { message: 'Set all three with font: var(--cw-font-...).' },
    ],
    'declaration-property-value-allowed-list': [
      {
        font: ['/^var\\(--cw-font-/'],
        'border-radius': ['0', '50%', '/^var\\(--cw-radius/'],
        'box-shadow': ['none', '/^var\\(--cw-shadow-/'],
        opacity: ['0', '1', '/^var\\(--cw-opacity-/'],
        gap: ['0', '2px', '/^var\\(--cw-space-/'],
      },
      { message: useToken },
    ],
  },
  overrides: [
    {
      files: ['src/tokens.css', 'src/palettes/*.css'],
      rules: {
        'color-no-hex': null,
        'color-named': null,
        'function-disallowed-list': null,
        'declaration-no-important': null,
      },
    },
    {
      files: ['src/blocks/**/*.css'],
      rules: {
        'property-allowed-list': [
          [
            'display',
            'position',
            'box-sizing',
            'order',
            'gap',
            'list-style',
            '/^(row|column)-gap$/',
            '/^(grid|flex|align|justify|place|inset|margin|padding|overflow|container)/',
            '/^(min-|max-)?(width|height|inline-size|block-size)$/',
          ],
          {
            message:
              'A block only lays out what is inside it. Put a new look in a primitive or component, and use that here.',
          },
        ],
      },
    },
  ],
};
