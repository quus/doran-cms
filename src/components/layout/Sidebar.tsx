'use client';

import { useState, useEffect } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { TreeNode } from '@/lib/docs/build-tree';

interface SidebarProps {
  tree: TreeNode[];
  currentSlug: string;
}

export default function Sidebar({ tree, currentSlug }: SidebarProps) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const [mobileOpen, setMobileOpen] = useState(false);
  const locale = useLocale();
  const t = useTranslations('Sidebar');

  useEffect(() => {
    const initialExpanded = new Set<string>();
    tree.forEach(node => {
      if (node.children.length > 0) {
        const hasActivChild = node.children.some(child => child.slug === currentSlug);
        if (hasActivChild || node.slug === currentSlug) {
          initialExpanded.add(node.slug);
        }
      }
    });
    setExpandedSections(initialExpanded);
  }, [tree, currentSlug]);

  const toggleSection = (slug: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(slug)) {
        next.delete(slug);
      } else {
        next.add(slug);
      }
      return next;
    });
  };

  const closeMobileSidebar = () => setMobileOpen(false);

  const localePath = (path: string) => `/${locale}${path}`;

  const renderNode = (node: TreeNode, depth: number = 0) => {
    const isActive = node.slug === currentSlug;
    const isExpanded = expandedSections.has(node.slug);
    const hasChildren = node.children.length > 0;

    return (
      <li key={node.slug} className="mb-1">
        <div className="flex items-center">
          {hasChildren && (
            <button
              onClick={() => toggleSection(node.slug)}
              className="p-1 hover:bg-[#FFF8F0] rounded transition-colors"
              aria-label={isExpanded ? 'Collapse section' : 'Expand section'}
            >
              <svg
                className={`w-4 h-4 text-[#8B6914] transition-transform ${
                  isExpanded ? 'rotate-90' : ''
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          )}
          <Link
            href={localePath(node.path)}
            onClick={closeMobileSidebar}
            className={`flex-1 px-3 py-2 rounded text-sm transition-colors ${
              isActive
                ? 'bg-[#D4A574] text-white font-medium'
                : 'text-gray-700 hover:bg-[#FFF8F0] hover:text-[#8B6914]'
            } ${node.isSection ? 'font-semibold' : ''}`}
            style={{ paddingLeft: `${depth * 0.75 + 0.75}rem` }}
          >
            {node.title}
          </Link>
        </div>
        {hasChildren && isExpanded && (
          <ul className="mt-1">
            {node.children.map(child => renderNode(child, depth + 1))}
          </ul>
        )}
      </li>
    );
  };

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="lg:hidden fixed top-20 left-4 z-50 p-2 bg-white rounded-lg shadow-md border border-[#D4A574] hover:bg-[#FFF8F0] transition-colors"
        aria-label="Toggle sidebar"
      >
        <svg
          className="w-6 h-6 text-[#8B6914]"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          {mobileOpen ? (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          ) : (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          )}
        </svg>
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={closeMobileSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:sticky top-20 left-0 h-[calc(100vh-5rem)] w-64 bg-white
          border-r border-gray-200 overflow-y-auto z-40 transition-transform
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <nav className="p-4">
          <h2 className="text-lg font-bold text-[#8B6914] mb-4">{t('documentation')}</h2>
          <ul className="space-y-1">
            {tree.map(node => renderNode(node))}
          </ul>
        </nav>
      </aside>
    </>
  );
}
