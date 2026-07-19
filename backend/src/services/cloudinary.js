const cloudinary = require('cloudinary').v2;

// Configure from env vars — returns null if not configured
function getCloudinary() {
  const name = process.env.CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;

  if (!name || !key || !secret) {
    return null;
  }

  cloudinary.config({
    cloud_name: name,
    api_key: key,
    api_secret: secret,
  });

  return cloudinary;
}

/**
 * Upload a base64 image to Cloudinary.
 * @param {string} base64Data - Base64-encoded image string (with or without data URI prefix)
 * @param {string} folder - Cloudinary folder name
 * @returns {Promise<object>} Upload result with secure_url, public_id
 */
async function uploadImage(base64Data, folder = 'fifa-pulse') {
  const cl = getCloudinary();
  if (!cl) {
    throw new Error('Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.');
  }

  const result = await cl.uploader.upload(base64Data, {
    folder,
    resource_type: 'image',
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
  };
}

module.exports = { getCloudinary, uploadImage };
