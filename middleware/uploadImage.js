// import librraries
const multer = require("multer");
const path = require('path');


// middleware for uploading the profileImg
const profileImgStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/profileImg");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const profileImgMaxSize = 30 * 1024 * 1024;
exports.upload_profileImg = multer({
  storage: profileImgStorage,
  fileFilter: (req, file, cb) => {
    if (
      file.originalname.match(
        /\.(png|PNG|JPG|jpg|pdf|jpeg|JPEG|tiff|TIFF|gif|GIF|bmp|BMP|eps|EPS)$/
      )
    ) {
      cb(null, true);
    } else {
      cb(null, false);
      return cb(new Error("This file extension is not allowed"));
    }
  },
  limits: { fileSize: profileImgMaxSize },
});

// middleware for uploading the aboutusImg
const aboutusImgStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/aboutusImg");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const aboutusImgMaxSize = 30 * 1024 * 1024;
exports.upload_aboutusImg = multer({
  storage: aboutusImgStorage,
  fileFilter: (req, file, cb) => {
    if (
      file.originalname.match(
        /\.(png|PNG|JPG|jpg|pdf|jpeg|JPEG|tiff|TIFF|gif|GIF|bmp|BMP|eps|EPS)$/
      )
    ) {
      cb(null, true);
    } else {
      cb(null, false);
      return cb(new Error("This file extension is not allowed"));
    }
  },
  limits: { fileSize: aboutusImgMaxSize },
});

// middleware for uploading the gallery images
const galleryStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/galleryImg");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const galleryMaxSize = 30 * 1024 * 1024;
exports.upload_gallery = multer({
  storage: galleryStorage,
  fileFilter: (req, file, cb) => {
    if (file.originalname.match(/\.(png|PNG|jpg|jpeg|pdf)$/)) {
      cb(null, true);
    } else {
      cb(null, false);
      return cb(new Error("This file extension is not allowed"));
    }
  },
  limits: { fileSize: galleryMaxSize },
});

// middleware for uploading the testimoniImg
const testimoniImgStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/testimoniImg");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const testimoniImgMaxSize = 30 * 1024 * 1024;
exports.upload_testimoniImg = multer({
  storage: testimoniImgStorage,
  fileFilter: (req, file, cb) => {
    if (
      file.originalname.match(
        /\.(png|PNG|JPG|jpg|pdf|jpeg|JPEG|tiff|TIFF|gif|GIF|bmp|BMP|eps|EPS)$/
      )
    ) {
      cb(null, true);
    } else {
      cb(null, false);
      return cb(new Error("This file extension is not allowed"));
    }
  },
  limits: { fileSize: testimoniImgMaxSize },
});

// middleware for uploading the testimoniImg
const serviceImgStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/serviceImg");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const serviceImgMaxSize = 30 * 1024 * 1024;
exports.upload_serviceImg = multer({
  storage: serviceImgStorage,
  fileFilter: (req, file, cb) => {
    if (
      file.originalname.match(
        /\.(png|PNG|JPG|jpg|pdf|jpeg|JPEG|tiff|TIFF|gif|GIF|bmp|BMP|eps|EPS)$/
      )
    ) {
      cb(null, true);
    } else {
      cb(null, false);
      return cb(new Error("This file extension is not allowed"));
    }
  },
  limits: { fileSize: serviceImgMaxSize },
});

// middleware for uploading the testimoniImg
const aboutusFeatureImgStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/aboutusFeatureImg");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const aboutusFeatureImgMaxSize = 30 * 1024 * 1024;
exports.upload_aboutusFeatureImg = multer({
  storage: aboutusFeatureImgStorage,
  fileFilter: (req, file, cb) => {
    if (
      file.originalname.match(
        /\.(png|PNG|JPG|jpg|pdf|jpeg|JPEG|tiff|TIFF|gif|GIF|bmp|BMP|eps|EPS)$/
      )
    ) {
      cb(null, true);
    } else {
      cb(null, false);
      return cb(new Error("This file extension is not allowed"));
    }
  },
  limits: { fileSize: aboutusFeatureImgMaxSize },
});

// middleware for uploading the testimoniImg
const contactusImgStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/contactusImg");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const contactusImgMaxSize = 30 * 1024 * 1024;
exports.upload_contactusImg = multer({
  storage: contactusImgStorage,
  fileFilter: (req, file, cb) => {
    if (
      file.originalname.match(
        /\.(png|PNG|JPG|jpg|pdf|jpeg|JPEG|tiff|TIFF|gif|GIF|bmp|BMP|eps|EPS)$/
      )
    ) {
      cb(null, true);
    } else {
      cb(null, false);
      return cb(new Error("This file extension is not allowed"));
    }
  },
  limits: { fileSize: contactusImgMaxSize },
});

// middleware for uploading the homesliderImg
const homesliderImgStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/homesliderImg");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const homesliderImgMaxSize = 30 * 1024 * 1024;
exports.upload_homesliderImg = multer({
  storage: homesliderImgStorage,
  fileFilter: (req, file, cb) => {
    if (
      file.originalname.match(
        /\.(png|PNG|JPG|jpg|pdf|jpeg|JPEG|tiff|TIFF|gif|GIF|bmp|BMP|eps|EPS)$/
      )
    ) {
      cb(null, true);
    } else {
      cb(null, false);
      return cb(new Error("This file extension is not allowed"));
    }
  },
  limits: { fileSize: homesliderImgMaxSize },
});

// middleware for uploading the planImg
const planImgStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/planImg");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const planImgMaxSize = 30 * 1024 * 1024;
exports.upload_planImg = multer({
  storage: planImgStorage,
  fileFilter: (req, file, cb) => {
    if (
      file.originalname.match(
        /\.(png|PNG|JPG|jpg|pdf|jpeg|JPEG|tiff|TIFF|gif|GIF|bmp|BMP|eps|EPS)$/
      )
    ) {
      cb(null, true);
    } else {
      cb(null, false);
      return cb(new Error("This file extension is not allowed"));
    }
  },
  limits: { fileSize: planImgMaxSize },
});

// middleware for uploading the occasionImg
const occasionImgStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/occasionImg");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const occasionImgMaxSize = 30 * 1024 * 1024;
exports.upload_occasionImg = multer({
  storage: occasionImgStorage,
  fileFilter: (req, file, cb) => {
    if (
      file.originalname.match(
        /\.(png|PNG|JPG|jpg|pdf|jpeg|JPEG|tiff|TIFF|gif|GIF|bmp|BMP|eps|EPS)$/
      )
    ) {
      cb(null, true);
    } else {
      cb(null, false);
      return cb(new Error("This file extension is not allowed"));
    }
  },
  limits: { fileSize: occasionImgMaxSize },
});

// middleware for uploading the theatreImg
const theatreImgStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/theatreImg");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const theatreImgMaxSize = 30 * 1024 * 1024;
exports.upload_theatreImg = multer({
  storage: theatreImgStorage,
  fileFilter: (req, file, cb) => {
    // ✅ Allowed extensions
    const allowedExtensions = /\.(jpg|jpeg|png|gif|bmp|tiff|svg|webp|pdf|doc|docx|xls|xlsx|ppt|pptx|txt|csv|mp4|mov|avi|mkv|wmv|flv|webm|zip|rar|7z)$/i;

    if (file.originalname.match(allowedExtensions)) {
      cb(null, true);
    } else {
      cb(null, false);
      return cb(new Error("This file extension is not allowed"));
    }
  },
  limits: { fileSize: theatreImgMaxSize },
});
// middleware for uploading the cakeImg
const cakeImgStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/cakeImg");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const cakeImgMaxSize = 30 * 1024 * 1024;
exports.upload_cakeImg = multer({
  storage: cakeImgStorage,
  fileFilter: (req, file, cb) => {
    if (
      file.originalname.match(
        /\.(png|PNG|JPG|jpg|pdf|jpeg|JPEG|tiff|TIFF|gif|GIF|bmp|BMP|eps|EPS)$/
      )
    ) {
      cb(null, true);
    } else {
      cb(null, false);
      return cb(new Error("This file extension is not allowed"));
    }
  },
  limits: { fileSize: cakeImgMaxSize },
});

// middleware for uploading the addonImg
const addonImgStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/addonImg");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const addonImgMaxSize = 30 * 1024 * 1024;
exports.upload_addonImg = multer({
  storage: addonImgStorage,
  fileFilter: (req, file, cb) => {
    if (
      file.originalname.match(
        /\.(png|PNG|JPG|jpg|pdf|jpeg|JPEG|tiff|TIFF|gif|GIF|bmp|BMP|eps|EPS)$/
      )
    ) {
      cb(null, true);
    } else {
      cb(null, false);
      return cb(new Error("This file extension is not allowed"));
    }
  },
  limits: { fileSize: addonImgMaxSize },
});

// middleware for uploading the highlightImg
const highlightImgStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/highlightImg");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const highlightImgMaxSize = 30 * 1024 * 1024;
exports.upload_highlightImg = multer({
  storage: highlightImgStorage,
  fileFilter: (req, file, cb) => {
    if (
      file.originalname.match(
        /\.(png|PNG|JPG|jpg|pdf|jpeg|JPEG|tiff|TIFF|gif|GIF|bmp|BMP|eps|EPS)$/
      )
    ) {
      cb(null, true);
    } else {
      cb(null, false);
      return cb(new Error("This file extension is not allowed"));
    }
  },
  limits: { fileSize: highlightImgMaxSize },
});

// middleware for uploading the categoryImg
const categoryImgStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/categoryImg");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const categoryImgMaxSize = 30 * 1024 * 1024;
exports.upload_categoryImg = multer({
  storage: categoryImgStorage,
  fileFilter: (req, file, cb) => {
    if (
      file.originalname.match(
        /\.(png|PNG|JPG|jpg|pdf|jpeg|JPEG|tiff|TIFF|gif|GIF|bmp|BMP|eps|EPS)$/
      )
    ) {
      cb(null, true);
    } else {
      cb(null, false);
      return cb(new Error("This file extension is not allowed"));
    }
  },
  limits: { fileSize: categoryImgMaxSize },
});

// middleware for uploading the producctIMage
const productImgStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/productImg");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const productImgMaxSize = 30 * 1024 * 1024;
exports.upload_productImg = multer({
  storage: productImgStorage,
  fileFilter: (req, file, cb) => {
    if (
      file.originalname.match(
        /\.(png|PNG|JPG|jpg|pdf|jpeg|JPEG|tiff|TIFF|gif|GIF|bmp|BMP|eps|EPS)$/
      )
    ) {
      cb(null, true);
    } else {
      cb(null, false);
      return cb(new Error("This file extension is not allowed"));
    }
  },
  limits: { fileSize: productImgMaxSize },
});

// middleware for uploading the staff
const staffStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/staff");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const staffMaxSize = 30 * 1024 * 1024;
exports.upload_staff = multer({
  storage: staffStorage,
  fileFilter: (req, file, cb) => {
    if (file.originalname.match(/\.(png|PNG|jpg|jpeg|pdf)$/)) {
      cb(null, true);
    } else {
      cb(null, false);
      return cb(new Error("This file extension is not allowed"));
    }
  },
  limits: { fileSize: staffMaxSize },
});

// middleware for uploading the staff
const foodcategoryStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/foodcategory");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const foodcategoryMaxSize = 30 * 1024 * 1024;
exports.upload_foodcategory = multer({
  storage: foodcategoryStorage,
  fileFilter: (req, file, cb) => {
    if (file.originalname.match(/\.(png|PNG|jpg|jpeg|pdf)$/)) {
      cb(null, true);
    } else {
      cb(null, false);
      return cb(new Error("This file extension is not allowed"));
    }
  },
  limits: { fileSize: foodcategoryMaxSize },
});

// middleware for uploading the staff
const foodproductStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/foodproduct");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const foodproductMaxSize = 30 * 1024 * 1024;
exports.upload_foodproduct = multer({
  storage: foodproductStorage,
  fileFilter: (req, file, cb) => {
    if (file.originalname.match(/\.(png|PNG|jpg|jpeg|pdf)$/)) {
      cb(null, true);
    } else {
      cb(null, false);
      return cb(new Error("This file extension is not allowed"));
    }
  },
  limits: { fileSize: foodproductMaxSize },
});

// middleware for uploading the staff
const popupStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/popup");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const popupMaxSize = 30 * 1024 * 1024;
exports.upload_popup = multer({
  storage: popupStorage,
  fileFilter: (req, file, cb) => {
    if (file.originalname.match(/\.(png|PNG|jpg|jpeg|pdf)$/)) {
      cb(null, true);
    } else {
      cb(null, false);
      return cb(new Error("This file extension is not allowed"));
    }
  },
  limits: { fileSize: popupMaxSize },
});



//address imgs

// Define storage for address image
const addressImgStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/addressImages/"); // change path if needed
  },
  filename: function (req, file, cb) {
    cb(
      null,
      file.fieldname + "-" + Date.now() + path.extname(file.originalname)
    );
  },
});

// Define max size for address image (30MB)
const addressImgMaxSize = 30 * 1024 * 1024;

// Create the multer uploader
exports.upload_addressImg = multer({
  storage: addressImgStorage,
  fileFilter: (req, file, cb) => {
    if (
      file.originalname.match(
        /\.(png|PNG|JPG|jpg|pdf|jpeg|JPEG|tiff|TIFF|gif|GIF|bmp|BMP|eps|EPS)$/
      )
    ) {
      cb(null, true);
    } else {
      cb(null, false);
      return cb(new Error("This file extension is not allowed"));
    }
  },
  limits: { fileSize: addressImgMaxSize },
});



// Define storage for blog images
const blogImgStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/blogImages/");
  },
  filename: function (req, file, cb) {
    cb(
      null,
      "blog-" + Date.now() + "-" + Math.round(Math.random() * 1E9) + path.extname(file.originalname)
    );
  },
});

// Define max size for blog image (30MB)
const blogImgMaxSize = 30 * 1024 * 1024;

// Create the multer uploader for blog images
exports.upload_blogImg = multer({
  storage: blogImgStorage,
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype.startsWith('image/') &&
      file.originalname.match(/\.(png|PNG|JPG|jpg|jpeg|JPEG|gif|GIF|bmp|BMP|webp|WEBP)$/)
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed (PNG, JPG, JPEG, GIF, BMP, WEBP)"), false);
    }
  },
  limits: { fileSize: blogImgMaxSize },
});

// For multiple blog images (if needed for gallery)
exports.upload_blogMultiple = multer({
  storage: blogImgStorage,
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype.startsWith('image/') &&
      file.originalname.match(/\.(png|PNG|JPG|jpg|jpeg|JPEG|gif|GIF|bmp|BMP|webp|WEBP)$/)
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"), false);
    }
  },
  limits: { fileSize: blogImgMaxSize },
}).array('blogImages', 10); // Max 10 images



// Storage config
const bannerImgStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/bannerImages/");
  },
  filename: function (req, file, cb) {
    cb(
      null,
      "banner-" + Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname)
    );
  },
});

// Max file size (30MB each)
const bannerImgMaxSize = 30 * 1024 * 1024;

// Multer uploader — multiple files
exports.upload_bannerImg = multer({
  storage: bannerImgStorage,
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype.startsWith("image/") &&
      file.originalname.match(/\.(png|PNG|jpg|JPG|jpeg|JPEG|gif|GIF|bmp|BMP|webp|WEBP)$/)
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed (PNG, JPG, JPEG, GIF, BMP, WEBP)"), false);
    }
  },
  limits: { fileSize: bannerImgMaxSize },
});



// Storage config for custom cake images
const customCakeStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/customcakes/");
  },
  filename: function (req, file, cb) {
    cb(
      null,
      "cake-" + Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname)
    );
  },
});

// Max file size (10MB each)
const customCakeMaxSize = 10 * 1024 * 1024;

// Multer uploader — single file
exports.upload_customcake = multer({
  storage: customCakeStorage,
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype.startsWith("image/") &&
      file.originalname.match(/\.(png|PNG|jpg|JPG|jpeg|JPEG|gif|GIF|bmp|BMP|webp|WEBP)$/)
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed (PNG, JPG, JPEG, GIF, BMP, WEBP)"), false);
    }
  },
  limits: { fileSize: customCakeMaxSize },
});




///////////////////////////////////////////////////////////////////////////////
