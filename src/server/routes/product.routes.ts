import { Router } from 'express';
import {
  createProduct,
  deleteProduct,
  getProductById,
  listCategories,
  listProducts,
  updateProduct,
} from '../controllers/product.controller.ts';
import { requireAdminAuth } from '../middleware/adminAuth.ts';

const productRouter = Router();

productRouter.get('/products', listProducts);
productRouter.get('/products/:id', getProductById);
productRouter.post('/products', requireAdminAuth, createProduct);
productRouter.patch('/products/:id', requireAdminAuth, updateProduct);
productRouter.delete('/products/:id', requireAdminAuth, deleteProduct);
productRouter.get('/categories', listCategories);

export default productRouter;
