export interface NavItem {
  labelKey: string;
  href: string;
}

export const navItems: NavItem[] = [
  { labelKey: 'home', href: '/' },
  { labelKey: 'blog', href: '/blog' },
  { labelKey: 'docs', href: '/docs' },
];
