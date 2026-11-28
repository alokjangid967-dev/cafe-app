const cloudinary = require("../config/cloudinary");


// Upload Image
const uploadToCloudinary = (fileBuffer, folder) => {

  return new Promise((resolve, reject) => {

    const stream = cloudinary.uploader.upload_stream(
      {
        folder: folder,
        resource_type: "image"
      },
      (error, result) => {

        if (error) {
          reject(error);
        } else {
          resolve(result.secure_url);
        }

      }
    );

    stream.end(fileBuffer);

  });

};



// Delete Image
const deleteFromCloudinary = async (imageUrl) => {

  try {

    if (!imageUrl) return;

    const urlParts = imageUrl.split("/");

    const fileNameWithExtension = urlParts.pop();

    const folder = urlParts.pop();

    const fileName = fileNameWithExtension.split(".")[0];

    const publicId = `${folder}/${fileName}`;

    await cloudinary.uploader.destroy(publicId);

  } catch (error) {

    console.error("Cloudinary delete error:", error.message);

  }

};


module.exports = {
  uploadToCloudinary,
  deleteFromCloudinary
};