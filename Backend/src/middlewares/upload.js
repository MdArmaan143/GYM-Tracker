const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const { cloudinary, configureCloudinary } = require('../config/cloudinary');

configureCloudinary();

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => ({
    folder: 'gym-tracker',
    resource_type: 'image',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp']
  })
});

const upload = multer({ storage });

module.exports = { upload };


