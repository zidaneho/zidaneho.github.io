// Auto-fixable rule: reflows long text in `description` (configurable) object
// properties into a chain of string pieces joined with `+`, so no line in the
// source goes past `maxLength`. The rendered string is unchanged.
//
//   description:
//     "First part of the text, wrapped at a word boundary " +
//     "and continued on the next line.",
//
// Edit the text however you like (even re-joining it into one long string);
// `eslint --fix` / fix-on-save reflows it again.

/** Collect the pieces of a `"a" + "b" + ...` chain, or null if it isn't one. */
function stringPieces(node) {
  if (node.type === "Literal" && typeof node.value === "string") {
    return [node.value];
  }
  if (
    node.type === "TemplateLiteral" &&
    node.expressions.length === 0 &&
    node.quasis.length === 1
  ) {
    return [node.quasis[0].value.cooked];
  }
  if (node.type === "BinaryExpression" && node.operator === "+") {
    const left = stringPieces(node.left);
    const right = stringPieces(node.right);
    return left && right ? [...left, ...right] : null;
  }
  return null;
}

function quote(text) {
  // Prefer double quotes; switch to single quotes to avoid escaping `"`.
  if (text.includes('"') && !text.includes("'")) {
    return "'" + text.replace(/\\/g, "\\\\").replace(/\n/g, "\\n") + "'";
  }
  return JSON.stringify(text);
}

/** Split text into chunks whose quoted form fits in `width` columns. */
function wrap(text, width) {
  const words = text.match(/\S+\s*|\s+/g) ?? [""];
  const chunks = [];
  let current = "";
  for (const word of words) {
    if (current && quote(current + word).length > width) {
      chunks.push(current);
      current = word;
    } else {
      current += word;
    }
  }
  chunks.push(current);
  return chunks;
}

export default {
  meta: {
    type: "layout",
    fixable: "code",
    docs: {
      description: "Wrap long description text across multiple lines",
    },
    schema: [
      {
        type: "object",
        properties: {
          maxLength: { type: "integer", minimum: 20 },
          properties: { type: "array", items: { type: "string" } },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      wrap: "Long text should be wrapped to {{maxLength}} columns.",
    },
  },

  create(context) {
    const options = context.options[0] ?? {};
    const maxLength = options.maxLength ?? 80;
    const names = new Set(options.properties ?? ["description"]);
    const sourceCode = context.sourceCode;

    return {
      Property(node) {
        const keyName =
          node.key.type === "Identifier" ? node.key.name : node.key.value;
        if (node.computed || !names.has(keyName)) return;

        const pieces = stringPieces(node.value);
        if (!pieces) return;
        const text = pieces.join("");

        const colon = sourceCode.getTokenAfter(
          node.key,
          (t) => t.value === ":",
        );
        const current = sourceCode.text.slice(colon.range[1], node.range[1]);

        // Short enough to sit on one line next to the key: leave it alone.
        const oneLine = " " + quote(text);
        const sameLineWidth =
          node.loc.start.column + sourceCode.getText(node.key).length + 1;
        if (pieces.length === 1 && sameLineWidth + oneLine.length + 1 <= maxLength) {
          return;
        }

        const indent = " ".repeat(node.loc.start.column + 2);
        // Room for the quoted chunk plus the trailing " +".
        const width = Math.max(20, maxLength - indent.length - 2);
        const expected =
          "\n" +
          indent +
          wrap(text, width).map(quote).join(" +\n" + indent);

        if (current === expected) return;

        context.report({
          node: node.value,
          messageId: "wrap",
          data: { maxLength },
          fix: (fixer) =>
            fixer.replaceTextRange([colon.range[1], node.range[1]], expected),
        });
      },
    };
  },
};
