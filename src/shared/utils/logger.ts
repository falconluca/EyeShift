import { DEBUG, DEBUG_PREFIX } from '../constants';

/**
 * 调试日志工具
 */
export class Logger {
  private prefix: string;

  constructor(module: string) {
    this.prefix = `${DEBUG_PREFIX}[${module}]`;
  }

  /**
   * 输出日志
   */
  log(...args: any[]): void {
    if (DEBUG) {
      console.log(this.prefix, ...args);
    }
  }

  /**
   * 输出信息
   */
  info(...args: any[]): void {
    if (DEBUG) {
      console.info(this.prefix, ...args);
    }
  }

  /**
   * 输出警告
   */
  warn(...args: any[]): void {
    if (DEBUG) {
      console.warn(this.prefix, ...args);
    }
  }

  /**
   * 输出错误
   */
  error(...args: any[]): void {
    // 错误始终输出
    console.error(this.prefix, ...args);
  }

  /**
   * 输出表格
   */
  table(data: any): void {
    if (DEBUG) {
      console.table(data);
    }
  }

  /**
   * 分组
   */
  group(label: string): void {
    if (DEBUG) {
      console.group(`${this.prefix} ${label}`);
    }
  }

  /**
   * 结束分组
   */
  groupEnd(): void {
    if (DEBUG) {
      console.groupEnd();
    }
  }
}
