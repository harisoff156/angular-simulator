const prettierPlugin = require('eslint-plugin-prettier');

const prettierRule = prettierPlugin.rules.prettier;

function removeSpaces(text) {
  return text.replace(/\s/g, '');
}

function removeLineBreaks(text) {
  return text.replace(/[\r\n]/g, '');
}

function isClassPadding(sourceCode, start, end, insertedText) {
  const node = sourceCode.getNodeByRangeIndex(start);

  if (!node || node.type !== 'ClassBody') {
    return false;
  }

  const removedText = sourceCode.text.slice(start, end);

  if (removeLineBreaks(removedText) !== removeLineBreaks(insertedText)) {
    return false;
  }

  const beforeText = sourceCode.text.slice(node.range[0] + 1, start);
  const afterText = sourceCode.text.slice(end, node.range[1] - 1);

  return beforeText.trim() === '' || afterText.trim() === '';
}

function isTemplateSpacing(sourceCode, start, end, insertedText) {
  const node = sourceCode.getNodeByRangeIndex(start);

  if (!node || node.type !== 'TemplateLiteral') {
    return false;
  }

  const removedText = sourceCode.text.slice(start, end);

  return removeSpaces(removedText) === removeSpaces(insertedText);
}

module.exports = {
  rules: {
    prettier: {
      ...prettierRule,
      create(context) {
        const sourceCode = context.sourceCode;
        const wrappedContext = Object.create(context, {
          report: {
            value(descriptor) {
              const start = sourceCode.getIndexFromLoc(descriptor.loc.start);
              const end = sourceCode.getIndexFromLoc(descriptor.loc.end);
              const insertedText = descriptor.fix({ replaceTextRange: (range, text) => text });

              if (
                isClassPadding(sourceCode, start, end, insertedText) ||
                isTemplateSpacing(sourceCode, start, end, insertedText)
              ) {
                return;
              }

              context.report(descriptor);
            },
          },
        });

        return prettierRule.create(wrappedContext);
      },
    },
  },
};
