import express from 'express';
import multer from 'multer';
import { 
  getProducts, 
  updateProductStock, 
  createProduct,
  updateByName,
  getBusinessSnapshot,
  getCategoryStats, 
  directSale,
  updateProduct,
  deleteProduct, getProductById // ✅ Naya controller import kiya
} from '../controllers/productController.js';
import { scanInvoice } from '../controllers/imageController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Multer setup for handling memory uploads
const upload = multer({ storage: multer.memoryStorage() });

/**
 * BASIC CRUD & INVENTORY MANAGEMENT
 */
router.get('/', getProducts);
router.post('/', protect, createProduct);

// 1. STOCK ADJUSTMENT (Sirf Quantity ke liye)
router.put('/:id/stock', protect, updateProductStock);

// 2. FULL PRODUCT EDIT (Name, Prices, HSN, etc.)
router.put('/:id', protect, updateProduct); 

// 3. DELETE PRODUCT (Permanent removal)
// Frontend se Trash2 icon click karne par isi route par request aayegi
router.delete('/:id', protect, deleteProduct); 

/**
 * BUSINESS INTELLIGENCE & SNAPSHOTS
 */
router.get('/snapshot', protect, getBusinessSnapshot);
router.get('/category-stats', protect, getCategoryStats);

/**
 * AI, OCR & QUICK POS ACTIONS
 */
router.post('/scan-bill', protect, upload.single('image'), scanInvoice);
router.put('/update-by-name', protect, updateByName);
router.post("/direct-sale", protect, directSale);
router.get('/:id', getProductById);
export default router;