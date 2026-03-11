import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// Get __dirname equivalent for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, file, cb) => {
    let uploadPath = uploadsDir;
    
    if (file.fieldname === 'coverImage') {
      uploadPath = path.join(uploadsDir, 'images');
    } else if (file.fieldname === 'pdfFile') {
      uploadPath = path.join(uploadsDir, 'pdfs');
    } else if (file.fieldname === 'galleryImage') {
      uploadPath = path.join(uploadsDir, 'gallery');
    } else if (file.fieldname === 'blogImage') {
      uploadPath = path.join(uploadsDir, 'blogs');
    }
    
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const filename = file.fieldname + '-' + uniqueSuffix + ext;
    cb(null, filename);
  }
});

const fileFilter = (_req, file, cb) => {
  if (file.fieldname === 'coverImage' || file.fieldname === 'galleryImage' || file.fieldname === 'blogImage') {
    // Accept image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  } else if (file.fieldname === 'pdfFile') {
    // Accept PDF files
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  } else {
    cb(null, true);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

export const uploadBookFiles = upload.fields([
  { name: 'coverImage', maxCount: 1 },
  { name: 'pdfFile', maxCount: 1 }
]);

export const uploadGalleryImage = upload.single('galleryImage');
export const uploadBlogImage = upload.single('blogImage');

