import * as Handlebars from 'handlebars';
import StringUtils from './string-utils';

export function hasAssetReference(source: string, assetKeys: string[]): boolean {
  if (!source.includes('{{')) return false;

  const isAssetPath = (parts: string[]) =>
    parts.length === assetKeys.length && parts.every((part, index) => part === assetKeys[index]);

  const assetPath = (expression?: hbs.AST.Expression): string[] | undefined => {
    if (expression?.type === 'PathExpression') {
      const path = expression as hbs.AST.PathExpression;
      const parts = path.data && path.parts[0] === 'root' ? path.parts.slice(1) : path.parts;
      if ((!path.data || path.parts[0] === 'root') && parts[0] === 'assets') {
        return parts.slice(1);
      }
    }
    return undefined;
  };

  let found = false;
  const visitor = new class extends Handlebars.Visitor {
    override PathExpression(path: hbs.AST.PathExpression): void {
      const parts = assetPath(path);
      found ||= !!parts && isAssetPath(parts);
    }

    override accept(node: hbs.AST.Node): void {
      if (found || !node) return;

      if (node.type === 'MustacheStatement' || node.type === 'SubExpression' || node.type === 'BlockStatement') {
        const expression = node as hbs.AST.MustacheStatement | hbs.AST.SubExpression | hbs.AST.BlockStatement;
        const helper = expression.path as hbs.AST.PathExpression;
        const [collection, key] = expression.params;
        const parts = assetPath(collection);
        if (parts && key?.type === 'StringLiteral') {
          const value = (key as hbs.AST.StringLiteral).value;
          if (helper.original === 'index') {
            found = isAssetPath([...parts, ...value.split('.').map(StringUtils.toKebabCase)]);
          } else if (helper.original === 'lookup') {
            found = isAssetPath([...parts, value]);
          }
        }
      }
      super.accept(node);
    }
  };

  try {
    visitor.accept(Handlebars.parse(source));
  } catch {
    // A template being edited can contain invalid Handlebars.
    return false;
  }
  return found;
}
