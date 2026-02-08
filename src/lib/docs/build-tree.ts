import { ProcessedContent } from '../content/types';

export interface TreeNode {
  title: string;
  slug: string;
  path: string;
  order: number;
  children: TreeNode[];
  isSection: boolean; // true for _index.md pages
}

export function buildDocTree(docs: ProcessedContent[]): TreeNode[] {
  // Build a tree from flat docs list based on slug paths
  // e.g., "recipes/pasta-sauce" → { title: "Recipes", children: [{ title: "Pasta Sauce" }] }
  // Sort by order field, then alphabetically
  // _index.md files become section nodes

  const root: TreeNode[] = [];
  const nodeMap = new Map<string, TreeNode>();

  // Sort docs: _index files first, then by order, then alphabetically
  const sorted = [...docs].sort((a, b) => {
    const aOrder = a.meta.order ?? 999;
    const bOrder = b.meta.order ?? 999;
    if (aOrder !== bOrder) return aOrder - bOrder;
    return a.meta.title.localeCompare(b.meta.title);
  });

  for (const doc of sorted) {
    const parts = doc.meta.slug.split('/');

    if (parts.length === 1) {
      // Top-level doc
      const node: TreeNode = {
        title: doc.meta.title,
        slug: doc.meta.slug,
        path: `/docs/${doc.meta.slug}`,
        order: doc.meta.order ?? 999,
        children: [],
        isSection: doc.meta.slug.endsWith('_index') || false,
      };
      root.push(node);
      nodeMap.set(doc.meta.slug, node);
    } else {
      // Nested doc - ensure parent section exists
      const sectionSlug = parts[0];
      let sectionNode = nodeMap.get(sectionSlug);
      if (!sectionNode) {
        sectionNode = {
          title: sectionSlug.charAt(0).toUpperCase() + sectionSlug.slice(1),
          slug: sectionSlug,
          path: `/docs/${sectionSlug}`,
          order: 999,
          children: [],
          isSection: true,
        };
        root.push(sectionNode);
        nodeMap.set(sectionSlug, sectionNode);
      }

      const childNode: TreeNode = {
        title: doc.meta.title,
        slug: doc.meta.slug,
        path: `/docs/${doc.meta.slug}`,
        order: doc.meta.order ?? 999,
        children: [],
        isSection: false,
      };
      sectionNode.children.push(childNode);
    }
  }

  // Sort children of each section
  root.forEach(node => {
    node.children.sort((a, b) => {
      if (a.order !== b.order) return a.order - b.order;
      return a.title.localeCompare(b.title);
    });
  });

  return root.sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return a.title.localeCompare(b.title);
  });
}

export function flattenTree(tree: TreeNode[]): TreeNode[] {
  const result: TreeNode[] = [];
  for (const node of tree) {
    result.push(node);
    if (node.children.length > 0) {
      result.push(...flattenTree(node.children));
    }
  }
  return result;
}
