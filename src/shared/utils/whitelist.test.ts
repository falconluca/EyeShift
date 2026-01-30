import { describe, it, expect } from 'vitest';
import { patternToRegex, matchRule, checkWhitelist } from './whitelist';
import type { WhitelistRule } from '../types';

describe('whitelist', () => {
  describe('patternToRegex', () => {
    it('应正确转换 *.google.com 模式（域名语义）', () => {
      const regex = patternToRegex('*.google.com');
      // 纯域名模式会自动匹配任意路径
      expect(regex.test('www.google.com')).toBe(true);
      expect(regex.test('www.google.com/search')).toBe(true);
      // 纯域名模式返回的 object 具有 test 方法
      expect(typeof regex.test).toBe('function');
    });

    it('*.google.com 应匹配子域名', () => {
      const regex = patternToRegex('*.google.com');
      expect(regex.test('www.google.com')).toBe(true);
      expect(regex.test('mail.google.com')).toBe(true);
      expect(regex.test('google.com')).toBe(false);
    });

    it('应支持 ** 通配符匹配任意字符包括 /', () => {
      const regex = patternToRegex('google.com**');
      expect(regex.test('google.com/path')).toBe(true);
      expect(regex.test('google.com/deep/path')).toBe(true);
    });

    it('应支持 ? 通配符匹配单个字符', () => {
      const regex = patternToRegex('?.google.com');
      expect(regex.test('a.google.com')).toBe(true);
      expect(regex.test('ab.google.com')).toBe(false);
    });

    it('应支持完整路径模式', () => {
      const regex = patternToRegex('github.com/*');
      expect(regex.test('github.com/repo')).toBe(true);
      expect(regex.test('github.com/repo/issues')).toBe(false);
    });

    it('应支持组合通配符 *.zhihu.com/*', () => {
      const regex = patternToRegex('*.zhihu.com/*');
      expect(regex.test('www.zhihu.com/question')).toBe(true);
      expect(regex.test('zhuanlan.zhihu.com/post')).toBe(true);
    });
  });

  describe('matchRule', () => {
    it('*.google.com 应匹配 https://www.google.com/', () => {
      const rule: WhitelistRule = { id: '1', pattern: '*.google.com' };
      expect(matchRule('https://www.google.com/', rule)).toBe(true);
    });

    it('*.google.com 应匹配带路径的 URL（域名语义）', () => {
      const rule: WhitelistRule = { id: '1', pattern: '*.google.com' };
      // 纯域名模式自动匹配任意路径
      expect(matchRule('https://www.google.com/search?q=test', rule)).toBe(true);
      expect(matchRule('https://www.google.com/search', rule)).toBe(true);
    });

    it('google.com** 显式匹配带任意路径的 URL', () => {
      const rule: WhitelistRule = { id: '1', pattern: '*.google.com**' };
      expect(matchRule('https://www.google.com/search?q=test', rule)).toBe(true);
      expect(matchRule('https://www.google.com/', rule)).toBe(true);
    });

    it('*.google.com 应匹配 https://mail.google.com/', () => {
      const rule: WhitelistRule = { id: '1', pattern: '*.google.com' };
      expect(matchRule('https://mail.google.com/', rule)).toBe(true);
    });

    it('*.google.com 不应匹配 https://google.com/', () => {
      const rule: WhitelistRule = { id: '1', pattern: '*.google.com' };
      expect(matchRule('https://google.com/', rule)).toBe(false);
    });

    it('github.com/* 应匹配 https://github.com/repo (单层路径)', () => {
      const rule: WhitelistRule = { id: '1', pattern: 'github.com/*' };
      expect(matchRule('https://github.com/repo', rule)).toBe(true);
    });

    it('github.com/** 应匹配 https://github.com/user/repo (多层路径)', () => {
      const rule: WhitelistRule = { id: '1', pattern: 'github.com/**' };
      expect(matchRule('https://github.com/user/repo', rule)).toBe(true);
      expect(matchRule('https://github.com/user/repo/issues/1', rule)).toBe(true);
    });

    it('带协议的模式会被忽略（当前实现会移除协议前缀）', () => {
      // 注意：当前 patternToRegex 会移除协议前缀，所以 https://*.google.com 等同于 *.google.com
      const rule: WhitelistRule = { id: '1', pattern: 'https://*.google.com' };
      expect(matchRule('https://www.google.com/', rule)).toBe(true);
      // 因为协议被移除，http 和 https 都会匹配
      expect(matchRule('http://www.google.com/', rule)).toBe(true);
    });

    it('*.google.com 应匹配 URL 编码后的路径参数', () => {
      const rule: WhitelistRule = { id: '1', pattern: '*.google.com' };
      // URL 编码的中文参数
      expect(matchRule('https://www.google.com/search?q=%E4%B8%89%E9%80%9A%E4%B8%80%E8%BE%BE&oq=%E4%B8%89', rule)).toBe(true);
      // URL 编码的特殊字符
      expect(matchRule('https://www.google.com/search?q=test%20%26%20hello', rule)).toBe(true);
    });

    it('*.zhihu.com/* 应匹配带 URL 编码参数的路径', () => {
      const rule: WhitelistRule = { id: '1', pattern: '*.zhihu.com/*' };
      expect(matchRule('https://www.zhihu.com/question?id=%E9%97%AE%E9%A2%98', rule)).toBe(true);
    });
  });

  describe('checkWhitelist', () => {
    it('应返回第一个匹配的规则', () => {
      const rules: WhitelistRule[] = [
        { id: '1', pattern: '*.google.com' },
        { id: '2', pattern: 'google.com' },
      ];
      const result = checkWhitelist('https://www.google.com/', rules);
      expect(result.matched).toBe(true);
      expect(result.rule?.id).toBe('1');
    });

    it('无匹配时应返回 matched: false', () => {
      const rules: WhitelistRule[] = [
        { id: '1', pattern: '*.google.com' },
      ];
      const result = checkWhitelist('https://github.com/', rules);
      expect(result.matched).toBe(false);
      expect(result.rule).toBeUndefined();
    });

    it('空规则列表应返回不匹配', () => {
      const result = checkWhitelist('https://www.google.com/', []);
      expect(result.matched).toBe(false);
    });
  });
});
