import test from 'node:test';
import assert from 'node:assert/strict';
import Ajv2020 from 'ajv/dist/2020.js';
import designSystem from '../designSystem.json' with { type: 'json' };
import schema from '../schemas/designSystem.schema.json' with { type: 'json' };

const validate = new Ajv2020({ allErrors: true, strict: false }).compile(schema);

test('designSystem.json satisfies its Draft 2020-12 JSON Schema', () => {
  assert.equal(validate(designSystem), true, JSON.stringify(validate.errors));
});

test('layout and viewport remain on the approved 100% height contract', () => {
  assert.equal(designSystem.viewport.height, '100%');
  assert.equal(designSystem.layout.root.height, '100%');
  assert.equal(designSystem.layout.body.height, '100%');
  assert.equal(designSystem.layout.app.height, '100%');
  assert.equal(designSystem.layout.mainContent.overflowY, 'auto');
});

test('product grid stays two columns at every breakpoint', () => {
  assert.deepEqual(designSystem.components.ProductGrid.columns, { mobile: 2, tablet: 2, desktop: 2 });
});

test('cart, overlay, and accessibility contracts remain intact', () => {
  assert.deepEqual(designSystem.cart.itemIdentity, ['product_id', 'selected_color', 'selected_size']);
  assert.equal(designSystem.overlay.concurrency, 'exclusive');
  assert.equal(designSystem.overlay.portalTarget, 'document.body');
  assert.equal(designSystem.accessibility.minimumTouchTarget, '44px');
  assert.equal(designSystem.components.Button.primaryColor, designSystem.theme.color.foreground);
});
