import { ADJECTIVES, ANIMALS } from './constants';

/**
 * 生成随机房间码，格式：形容词-动物（如 AZURE-FOX）
 */
export function generateGameCode(): string {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const animal = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
  return `${adj}-${animal}`.toUpperCase();
}
