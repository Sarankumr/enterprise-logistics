import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { DocumentsController } from './documents.controller';
import { authenticateJwt } from '../../common/middleware/auth.middleware';
import { requireRoles } from '../../common/middleware/roles.middleware';
import { config } from '../../config/environment';

const uploadDir = path.resolve(config.storage.uploadDir);
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: config.storage.maxFileSizeMb * 1024 * 1024 },
});

const router = Router();
router.use(authenticateJwt);

router.get('/', DocumentsController.list);
router.get('/:id', DocumentsController.getById);
router.post('/upload', upload.single('file') as any, DocumentsController.upload);
router.patch('/:id/review', requireRoles('SUPER_ADMIN', 'ADMIN', 'IMPORT_EXPORT_MANAGER', 'PROCUREMENT_MANAGER'), DocumentsController.review);

export default router;

