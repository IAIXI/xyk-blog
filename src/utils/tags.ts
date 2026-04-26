export function normalizeTags(tags: string[] = []) {
  return tags.filter((tag) => {
    const value = tag.trim();

    if (!value) {
      return false;
    }

    if (value === '未分类') {
      return false;
    }

    if (/^tag-[a-z0-9]+$/i.test(value)) {
      return false;
    }

    return true;
  });
}
