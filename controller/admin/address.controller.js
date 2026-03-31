
const { DateTime } = require("luxon");
const AddressModel = require('../../model/address')
// Add address
exports.addAddress = async (req, res) => {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    console.log(req.files);
    console.log(req.body);

    // Handle image upload
    let imagePath = "";
    const uploadImageFile =
      req.files && req.files.image ? req.files.image[0] : null;
    if (uploadImageFile) {
      imagePath = uploadImageFile.path;
    }

    // Create addressId
    const count = await AddressModel.countDocuments();
    const data = await AddressModel.findOne().sort({ _id: -1 });
    const bookingNum =
      count > 0 ? (parseInt(data.addressId.substring(5)) || 0) + 1 : 1;
    const cId = String(bookingNum).padStart(5, "0");
    const addressId = "ADDRS" + cId;

    const addressObj = new AddressModel({
      addressId,
      name: req.body.name,
      phone: req.body.phone,
      addressLine1: req.body.addressLine1,
      addressLine2: req.body.addressLine2,
      city: req.body.city,
      state: req.body.state,
      postalCode: req.body.postalCode,
      country: req.body.country,
      landmark: req.body.landmark,
      image: imagePath,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });

    const address = await addressObj.save();
    if (address) {
      res
        .status(200)
        .json({ success: true, message: "Address has been added", data: address });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};



exports.getAllAddresses = async (req, res) => {
  try {
    const addresses = await AddressModel.find();
    res.status(200).json({ success: true, data: addresses });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};



exports.updateAddress = async (req, res) => {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const { addressId } = req.params;

    if (!addressId) {
      return res.status(400).json({ success: false, message: "Address ID is required" });
    }

    // ✅ Log for debugging
    console.log("Files received:", req.files);
    console.log("Body received:", req.body);

    // ✅ Handle image update
    let imagePath = "";
    const uploadImageFile =
      req.files && req.files.image && req.files.image.length > 0
        ? req.files.image[0]
        : null;

    if (uploadImageFile) {
      imagePath = uploadImageFile.path;
    }

    // ✅ Find the address by ID
    const address = await AddressModel.findOne({ _id: addressId });

    if (!address) {
      return res.status(404).json({ success: false, message: "Address not found" });
    }

    // ✅ Update fields if provided
    address.name = req.body.name || address.name;
    address.phone = req.body.phone || address.phone;
    address.addressLine1 = req.body.addressLine1 || address.addressLine1;
    address.addressLine2 = req.body.addressLine2 || address.addressLine2;
    address.city = req.body.city || address.city;
    address.state = req.body.state || address.state;
    address.postalCode = req.body.postalCode || address.postalCode;
    address.country = req.body.country || address.country;
    address.landmark = req.body.landmark || address.landmark;

    if (imagePath) {
      address.image = imagePath; // ✅ Overwrite existing image path
    }

    address.logModifiedDate = logDate;

    // ✅ Save updated address
    const updatedAddress = await address.save();

    return res.status(200).json({
      success: true,
      message: "Address has been updated",
      data: updatedAddress,
    });

  } catch (err) {
    console.error("Update address error:", err);
    return res.status(500).json({ success: false, message: "Something went wrong", error: err.message });
  }
};

exports.deleteAddress = async (req, res) => {
  try {
    const { addressId } = req.params;

    const deletedAddress = await AddressModel.findOneAndDelete({ _id: addressId });
    if (!deletedAddress) {
      return res.status(404).json({ success: false, message: "Address not found" });
    }

    res
      .status(200)
      .json({ success: true, message: "Address deleted successfully" });
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};


