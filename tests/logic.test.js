const test = require('node:test');
const assert = require('node:assert/strict');
const Logic = require('../src/core/logic.js');

test('cleanInstagramHandle strips @, URLs, query params, and trailing slashes', () => {
  assert.equal(Logic.cleanInstagramHandle('@DyuArtCafe'), 'dyuartcafe');
  assert.equal(Logic.cleanInstagramHandle('https://www.instagram.com/thekind.india/'), 'thekind.india');
  assert.equal(Logic.cleanInstagramHandle('https://instagram.com/saahiboutique?igsh=abc123'), 'saahiboutique');
  assert.equal(Logic.cleanInstagramHandle('https://ig.me/m/mikhu_online'), 'mikhu_online');
  assert.equal(Logic.cleanInstagramHandle(''), '');
});

test('parseInstagramContactsText handles commas in names, handles, URLs, and headers', () => {
  const input = [
    'Name, Instagram Handle',
    'Dyu Art Cafe, @dyuartcafe',
    'Bounce Unisex Salon, Lavelle road, https://www.instagram.com/bouncesalons/',
    'Saahi Boutique\t@saahiboutique',
    '@solo_account'
  ].join('\n');

  const { contacts, skipped } = Logic.parseInstagramContactsText(input);
  assert.equal(skipped.length, 0);
  assert.deepEqual(
    contacts.map((c) => ({ name: c.name, handle: c.handle })),
    [
      { name: 'Dyu Art Cafe', handle: 'dyuartcafe' },
      { name: 'Bounce Unisex Salon, Lavelle road', handle: 'bouncesalons' },
      { name: 'Saahi Boutique', handle: 'saahiboutique' },
      { name: 'solo_account', handle: 'solo_account' }
    ]
  );
});

test('DEFAULT_TEMPLATES has 20 unique Instagram Hindi templates', () => {
  assert.equal(Logic.DEFAULT_TEMPLATES.length, 20);
  assert.equal(new Set(Logic.DEFAULT_TEMPLATES).size, 20);
  for (const tpl of Logic.DEFAULT_TEMPLATES) {
    assert.ok(tpl.includes('{name}'));
    assert.ok(tpl.includes('Instagram'));
    assert.ok(tpl.includes('Priyanshu Digital Services'));
  }
});

test('filterDuplicateHandles skips existing and intra-batch duplicate handles', () => {
  const existing = [{ name: 'A', handle: 'dyuartcafe' }];
  const incoming = [
    { name: 'A2', handle: '@DyuArtCafe' },
    { name: 'B', handle: 'bouncesalons' },
    { name: 'B2', handle: 'https://instagram.com/bouncesalons/' }
  ];
  const { unique, duplicateCount } = Logic.filterDuplicateHandles(existing, incoming);
  assert.equal(duplicateCount, 2);
  assert.deepEqual(unique.map((c) => c.handle), ['bouncesalons']);
});

test('buildInstagramDmUrl and buildInstagramProfileUrl build valid URLs', () => {
  assert.equal(Logic.buildInstagramDmUrl('@dyuartcafe'), 'https://ig.me/m/dyuartcafe');
  assert.equal(Logic.buildInstagramProfileUrl('@dyuartcafe'), 'https://www.instagram.com/dyuartcafe/');
});
