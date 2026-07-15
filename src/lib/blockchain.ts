import CryptoJS from 'crypto-js';
import { Block, ProductData } from '../types';

export function calculateHash(index: number, prevHash: string, timestamp: string, data: ProductData): string {
  return CryptoJS.SHA256(
    index.toString() + prevHash + timestamp + JSON.stringify(data)
  ).toString();
}

export function createBlock(
  index: number,
  prevHash: string,
  data: ProductData,
  manufacturerId: string
): Block {
  const timestamp = new Date().toISOString();
  const hash = calculateHash(index, prevHash, timestamp, data);
  
  return {
    index,
    timestamp,
    prevHash,
    hash,
    data,
    manufacturerId
  };
}

export function validateChain(blocks: Block[]): boolean {
  for (let i = 1; i < blocks.length; i++) {
    const currentBlock = blocks[i];
    const prevBlock = blocks[i - 1];

    if (currentBlock.hash !== calculateHash(currentBlock.index, currentBlock.prevHash, currentBlock.timestamp, currentBlock.data)) {
      return false;
    }

    if (currentBlock.prevHash !== prevBlock.hash) {
      return false;
    }
  }
  return true;
}
