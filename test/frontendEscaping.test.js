global.localStorage = { getItem: jest.fn(() => null) };
global.document = {
  addEventListener: jest.fn(),
  querySelectorAll: jest.fn(() => []),
  getElementById: jest.fn(() => ({ addEventListener: jest.fn() }))
};
global.alert = jest.fn();
global.axios = { get: jest.fn() };

const { CareBridgeApp } = require('../src/views/js/main');

describe('frontend HTML rendering safety', () => {
  test('escapes health record fields before rendering cards', () => {
    const app = Object.create(CareBridgeApp.prototype);
    const html = app.renderHealthRecordCard({
      title: '<img src=x onerror=alert(1)>',
      recordType: '<script>alert(2)</script>',
      data: { healthStatus: 'normal & stable' },
      description: '<b>private note</b>',
      createdAt: '2026-05-20T00:00:00.000Z'
    });

    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(html).toContain('&lt;script&gt;alert(2)&lt;/script&gt;');
    expect(html).toContain('normal &amp; stable');
    expect(html).toContain('&lt;b&gt;private note&lt;/b&gt;');
    expect(html).not.toContain('<img src=x onerror=alert(1)>');
    expect(html).not.toContain('<script>alert(2)</script>');
  });

  test('escapes family member fields before rendering cards', () => {
    const app = Object.create(CareBridgeApp.prototype);
    const html = app.renderFamilyMemberCard({
      profile: {
        name: '<svg onload=alert(1)>',
        age: '42',
        cultural_background: 'Armenian & diaspora'
      },
      relationship: '<img src=x onerror=alert(2)>',
      role: '<script>alert(3)</script>'
    });

    expect(html).toContain('&lt;svg onload=alert(1)&gt;');
    expect(html).toContain('&lt;img src=x onerror=alert(2)&gt;');
    expect(html).toContain('&lt;script&gt;alert(3)&lt;/script&gt;');
    expect(html).toContain('Armenian &amp; diaspora');
    expect(html).not.toContain('<svg onload=alert(1)>');
    expect(html).not.toContain('<script>alert(3)</script>');
  });

  test('escapes recommendation fields before rendering items', () => {
    const app = Object.create(CareBridgeApp.prototype);
    const html = app.renderRecommendationItem({
      title: '<img src=x onerror=alert(1)>',
      type: '<script>alert(2)</script>',
      priority: 'high',
      content: { en: 'Take vitamins & rest <b>today</b>' },
      createdAt: '2026-05-20T00:00:00.000Z'
    });

    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(html).toContain('&lt;script&gt;alert(2)&lt;/script&gt;');
    expect(html).toContain('Take vitamins &amp; rest &lt;b&gt;today&lt;/b&gt;');
    expect(html).not.toContain('<img src=x onerror=alert(1)>');
    expect(html).not.toContain('<script>alert(2)</script>');
  });
});
