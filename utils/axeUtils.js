const { AxeBuilder } = require('@axe-core/playwright');
const { expect, test } = require('@playwright/test');
const { formatViolations } = require('./axeDemoHelpers');

function describeViolation(violation, limit = violation.nodes.length) {
  const lines = [
    `${violation.help} (${violation.id})`,
    `Severity: ${violation.impact || 'not specified'}`,
    `Affected elements: ${violation.nodes.length}`,
  ];

  violation.nodes.slice(0, limit).forEach((node, index) => {
    lines.push(
      '',
      `Element ${index + 1}: ${node.target.join(' > ')}`,
      `HTML: ${node.html}`,
      node.failureSummary || 'See the rule guidance for details.',
    );
  });

  if (violation.nodes.length > limit) {
    lines.push(
      '',
      `${violation.nodes.length - limit} more affected elements in accessibility-details.txt.`,
    );
  }

  lines.push('', `How to fix: ${violation.helpUrl}`);
  return lines.join('\n');
}

class AxeUtils {
  constructor(page) {
    this.page = page;

    this.DEFAULT_TAGS = [
      'wcag2a',
      'wcag2aa',
      'wcag21a',
      'wcag21aa',
      'wcag22a',
      'wcag22aa',
    ];
  }

  async audit(options = {}) {
    const builder = new AxeBuilder({ page: this.page });

    const toArray = (value) =>
      !value ? [] : Array.isArray(value) ? value : [value];

    const rules = toArray(options.rules);

    if (rules.length > 0) {
      builder.withRules(rules);
    } else {
      builder.withTags(this.DEFAULT_TAGS);
    }

    toArray(options.include).forEach((selector) => builder.include(selector));
    toArray(options.exclude).forEach((selector) => builder.exclude(selector));

    const results = await builder.analyze();

    console.log(`\nAccessibility audit: ${this.page.url()}`);
    if (results.violations.length > 0) {
      formatViolations(results.violations);
    } else {
      console.log('No axe-core violations found.');
    }

    if (results.violations.length > 0) {
      const summary = [
        `Accessibility audit: ${this.page.url()}`,
        `${results.violations.length} failing rules. Element counts are per rule; an element can fail multiple rules.`,
        '',
        ...results.violations.map((violation) => describeViolation(violation)),
      ].join('\n\n');

      await test.info().attach('accessibility-details.txt', {
        body: summary,
        contentType: 'text/plain',
      });
      await test.info().attach('axe-results.json', {
        body: JSON.stringify(results, null, 2),
        contentType: 'application/json',
      });
    }

    // One readable error per rule, with a few examples instead of a JSON diff.
    for (const violation of results.violations) {
      expect
        .soft(violation.nodes.length, describeViolation(violation, 3))
        .toBe(0);
    }

    return results;
  }
}

module.exports = { AxeUtils };
