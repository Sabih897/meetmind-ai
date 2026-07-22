const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const ApiError = require('../utils/ApiError');
const { uploadDir, maxUploadSizeMb, allowedUploadTypes } = require('../config/env');

const resolvedUploadDir = path.resolve(process.cwd(), uploadDir);
if (!fs.existsSync(resolvedUploadDir)) {
  fs.mkdirSync(resolvedUploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, resolvedUploadDir),
  filename: (req, file, cb) => {
    // Never trust the original filename for the path on disk - only for display.
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uuidv4()}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (!allowedUploadTypes.includes(file.mimetype)) {
    return cb(
      new ApiError(
        415,
        `Unsupported file type "${file.mimetype}". Allowed: TXT, PDF, DOCX, or audio (mp3/wav/m4a).`
      )
    );
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: maxUploadSizeMb * 1024 * 1024 },
});

module.exports = { upload, resolvedUploadDir };
