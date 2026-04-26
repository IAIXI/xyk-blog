const categoryRules = [
  {
    name: '图形学 / 3D',
    keywords: ['three', '3d', '渲染', '模型', 'mesh', 'outlinepass', '坐标', '场景', '图形', 'mc地图'],
  },
  {
    name: '前端 / Canvas',
    keywords: ['canvas', 'fabric', 'konva', 'pixi', '响应式'],
  },
  {
    name: '开源 / 架构',
    keywords: ['开源', 'editor', 'cad', '架构', 'jsketcher', 'pascal'],
  },
  {
    name: '工程 / 运维',
    keywords: ['docker', 'hyper-v', 'win10', '虚拟机'],
  },
  {
    name: '博客 / 站点',
    keywords: ['astro', '博客'],
  },
  {
    name: '阅读 / 随笔',
    keywords: ['书籍', '逐月', '哲学'],
  },
  {
    name: '其他',
    keywords: [],
  },
];

export function inferPostCategory({
  title = '',
  tags = [],
  category,
}: {
  title?: string;
  tags?: string[];
  category?: string;
}) {
  if (category?.trim()) {
    return category.trim();
  }

  const haystack = `${title} ${tags.join(' ')}`.toLowerCase();
  const matched = categoryRules.find((rule) => rule.keywords.some((keyword) => haystack.includes(keyword.toLowerCase())));

  return matched?.name ?? '其他';
}
