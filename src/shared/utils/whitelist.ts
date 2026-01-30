import type { WhitelistRule, MatchResult } from '../types';

/**
 * 将通配符模式转换为正则表达式
 *
 * 支持的通配符语法：
 * - * 匹配任意字符（不包括 /）
 * - ** 匹配任意字符（包括 /）
 * - ? 匹配单个字符
 *
 * 域名语义：纯域名模式（不包含 /）会自动匹配该域名下的所有路径
 *
 * @example
 * - *.google.com -> 匹配所有 google.com 子域名及其所有路径
 * - https://github.com/* -> 匹配 github.com 的单层路径
 * - **.google.com -> 匹配所有 google.com 子域名（不含路径）
 */
export function patternToRegex(pattern: string): RegExp {
  // 移除协议前缀（如果有）
  let normalizedPattern = pattern.replace(/^https?:\/\//, '');

  // 检测是否为纯域名模式（不包含 / 且不包含 **）
  const isDomainOnlyPattern = !normalizedPattern.includes('/') && !normalizedPattern.includes('**');

  // 转义正则表达式特殊字符，除了通配符
  const escaped = normalizedPattern.replace(/[.+^${}()|[\]\\]/g, '\\$&');

  // 替换通配符
  let regexPattern = escaped
    // ** 匹配任意字符（包括 /）
    .replace(/\*\*/g, '.*')
    // * 匹配任意字符但不包括 /
    .replace(/(?<!\.)\*(?!\*)/g, '[^/]*')
    // ? 匹配单个字符
    .replace(/\?/g, '.');

  // 添加锚点
  regexPattern = `^${regexPattern}$`;

  const regex = new RegExp(regexPattern, 'i');

  // 纯域名模式：返回一个特殊的匹配函数，会自动匹配任意路径
  if (isDomainOnlyPattern) {
    return {
      test: (str: string) => {
        // str 格式可能是 "hostname" 或 "hostname/path"
        // 只提取 hostname 部分进行匹配
        const hostname = str.split('/')[0];
        return regex.test(hostname);
      },
      source: regex.source,
      flags: regex.flags,
    } as RegExp;
  }

  return regex;
}

/**
 * 检查 URL 是否匹配单个白名单规则
 */
export function matchRule(url: string, rule: WhitelistRule): boolean {
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname;
    const pathname = urlObj.pathname;

    // 如果是根路径，只匹配 hostname（避免末尾 / 导致匹配失败）
    const matchPath = pathname === '/' ? hostname : `${hostname}${pathname}`;

    const regex = patternToRegex(rule.pattern);
    return regex.test(matchPath);
  } catch {
    return false;
  }
}

/**
 * 检查 URL 是否在白名单中
 *
 * @param url - 要检查的 URL
 * @param rules - 白名单规则列表
 * @returns 匹配结果，包含是否匹配和匹配的规则
 */
export function checkWhitelist(url: string, rules: WhitelistRule[]): MatchResult {
  for (const rule of rules) {
    if (matchRule(url, rule)) {
      return { matched: true, rule };
    }
  }
  return { matched: false };
}

/**
 * 从 URL 中提取主机名
 */
export function extractHostname(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
}

/**
 * 创建 URL 的建议模式
 *
 * @param url - 要创建模式的 URL
 * @param type - 模式类型：'exact' 精确匹配， 'domain' 域名匹配， 'path' 路径匹配
 * @returns 建议的模式字符串
 */
export function suggestPattern(url: string, type: 'exact' | 'domain' | 'path' = 'domain'): string {
  try {
    const urlObj = new URL(url);

    switch (type) {
      case 'exact':
        return `${urlObj.hostname}${urlObj.pathname}`;
      case 'domain':
        return `*.${urlObj.hostname.split('.').slice(-2).join('.')}`;
      case 'path':
        return `${urlObj.hostname}${urlObj.pathname}/*`;
      default:
        return urlObj.hostname;
    }
  } catch {
    return url;
  }
}

/**
 * 验证白名单规则是否有效
 */
export function validateRule(pattern: string): { valid: boolean; error?: string } {
  if (!pattern || pattern.trim().length === 0) {
    return { valid: false, error: '模式不能为空' };
  }

  try {
    patternToRegex(pattern);
    return { valid: true };
  } catch (error) {
    return { valid: false, error: error instanceof Error ? error.message : '无效的模式' };
  }
}
