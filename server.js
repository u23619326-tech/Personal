import express from 'express';
import multer from 'multer';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// Allowed file types for UP-02
const allowedTypes = ['application/pdf'];

// Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    // UP-04: check if file with same name exists
    const existingFiles = fs.readdirSync(uploadDir);
    if (existingFiles.includes(file.originalname)) {
      return cb(new Error('Duplicate file name'));
    }
    cb(null, file.originalname); // keep original name
  }
});

// Multer filter for UP-02
const fileFilter = (req, file, cb) => {
  if (!allowedTypes.includes(file.mimetype)) {
    return cb(new Error('Invalid file type'));
  }
  cb(null, true);
};

const upload = multer({ storage, fileFilter });

app.post('/upload', upload.single('file'), (req, res) => {
  console.log('File uploaded:', req.file);
  res.json({
    message: 'File uploaded successfully',
    file: {
      originalName: req.file.originalname,
      path: path.join(uploadDir, req.file.filename),
      size: req.file.size,
    },
  });
});

// Delete file
app.delete('/delete', (req, res) => {
  const filePath = req.query.path;
  if (!filePath) return res.status(400).json({ error: 'No file path provided' });

  fs.unlink(filePath, (err) => {
    if (err) return res.status(500).json({ error: 'Failed to delete file' });
    res.json({ success: true });
  });
});

// Rename file
app.post('/rename', (req, res) => {
  const { oldPath, newName } = req.body;
  if (!oldPath || !newName) return res.status(400).json({ error: 'Missing oldPath or newName' });

  const dir = path.dirname(oldPath);
  const newPath = path.join(dir, newName);

  fs.rename(oldPath, newPath, (err) => {
    if (err) return res.status(500).json({ error: 'Failed to rename file' });
    res.json({ newPath });
  });
});

app.use('/uploads', express.static(uploadDir));

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
