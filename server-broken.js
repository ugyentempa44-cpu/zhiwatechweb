require('dotenv').config();

const express = require('express');
const path = require('path');
const session = require('express-session');

const { admin, anon } = require('./config/supabase');
const requireAdmin = require('./middleware/admin');

const app = express();

const express = require('express');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.post(
  '/admin/hero',
  requireAdmin,
  upload.single('media'),
  async (req, res, next) => {
    let uploadedPath = null;

    try {
      if (!req.file) {
        return res.status(400).render('message', {
          title: 'No media selected',
          message:
            'Select one supported video or image before uploading.'
        });
      }

      const allowedTypes = new Set([
        'image/jpeg',
        'image/png',
        'image/webp',
        'video/mp4',
        'video/webm',
        'video/quicktime'
      ]);

      if (!allowedTypes.has(req.file.mimetype)) {
        return res.status(400).render('message', {
          title: 'Unsupported file',
          message:
            'Use JPG, PNG, WebP, MP4, WebM, or MOV.'
        });
      }

      const media = await saveMedia(
        req.file,
        'hero',
        'slides',
        Number(req.body.sort_order) || 0
      );

      uploadedPath = media.storage_path;

      const {
        error
      } = await admin
        .from('hero_slides')
        .insert({
          title:
            String(req.body.title || '').trim() || null,

          caption:
            String(req.body.caption || '').trim() || null,

          media_type: media.media_type,
          storage_path: media.storage_path,
          public_url: media.public_url,
          sort_order:
            Number(req.body.sort_order) || 0,
          active: true
        });

      if (error) {
        throw error;
      }

      return res.redirect('/admin?slideUploaded=1');
    } catch (error) {
      /*
       * Remove an uploaded Storage object when inserting its
       * database record fails.
       */
      if (uploadedPath) {
        await admin.storage
          .from('site-media')
          .remove([uploadedPath]);
      }
app.use((error, req, res, next) => {
  if (error?.name === 'MulterError') {
    console.error('Multer upload error:', {
      code: error.code,
      field: error.field,
      message: error.message
    });

    return res.status(400).render('message', {
      title: 'Upload error',
      message:
        error.code === 'LIMIT_UNEXPECTED_FILE'
          ? `Unexpected file field "${error.field}". ` +
            'The homepage slide input must use ' +
            'the field name "media".'
          : error.message
    });
  }

  return next(error);
});
      
      console.error('Homepage slide upload failed:', {
        message: error.message,
        code: error.code,
        field: error.field,
        details: error.details
      });

      return next(error);
    }
  }
);