import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  orderBy, 
  runTransaction 
} from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { Block, ProductData, ChainState } from '../types';
import { createBlock as createNewBlock } from '../lib/blockchain';

const BLOCKS_COLLECTION = 'blocks';
const STATE_DOC = 'chainInfo/state';

export async function addProductToBlockchain(data: ProductData, manufacturerId: string): Promise<Block> {
  try {
    return await runTransaction(db, async (transaction) => {
      const stateRef = doc(db, STATE_DOC);
      const stateSnap = await transaction.get(stateRef);
      
      let index = 1;
      let lastHash = '0'; // Genesis previous hash
      
      if (stateSnap.exists()) {
        const state = stateSnap.data() as ChainState;
        index = state.blockCount + 1;
        lastHash = state.lastHash;
      }
      
      const newBlock = createNewBlock(index, lastHash, data, manufacturerId);
      const blockRef = doc(db, BLOCKS_COLLECTION, newBlock.hash);
      
      transaction.set(blockRef, newBlock);
      transaction.set(stateRef, {
        lastHash: newBlock.hash,
        blockCount: index
      });
      
      return newBlock;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, BLOCKS_COLLECTION);
    throw error;
  }
}

export async function getBlockByHash(hash: string): Promise<Block | null> {
  const path = `${BLOCKS_COLLECTION}/${hash}`;
  try {
    const blockSnap = await getDoc(doc(db, BLOCKS_COLLECTION, hash));
    return blockSnap.exists() ? (blockSnap.data() as Block) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    throw error;
  }
}

export async function getAllBlocks(): Promise<Block[]> {
  try {
    const q = query(collection(db, BLOCKS_COLLECTION), orderBy('index', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => doc.data() as Block);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, BLOCKS_COLLECTION);
    throw error;
  }
}

export async function getBlocksByProductId(productId: string): Promise<Block[]> {
  try {
    const q = query(
      collection(db, BLOCKS_COLLECTION), 
      orderBy('index', 'asc')
    );
    const querySnapshot = await getDocs(q);
    const all = querySnapshot.docs.map(doc => doc.data() as Block);
    return all.filter(b => b.data.productId === productId);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, BLOCKS_COLLECTION);
    throw error;
  }
}
