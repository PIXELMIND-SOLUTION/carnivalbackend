// importing models
const roleModel = require("../../model/roleAndPermission");
const adminModel = require("../../model/admin");
const { DateTime } = require("luxon");

// controller
exports.addrole = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });
    const time = istDateTime.toFormat("hh:mm a");

    const roleObj = new roleModel({
      roleName: req.body.roleName,
      rolesAndPermission: req.body.rolesAndPermission,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });

    const saverole = await roleObj.save();
    if (saverole) {
      res.status(200).json({ success: true, message: "Role has been added" });
    } else {
      res
        .status(400)
        .json({ success: false, message: "Role could not be add" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// getAll roles
exports.getAllroles = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery !== "") {
      condition = {
        $or: [{ roleName: regex }],
      };
    }
    console.log(condition);
    const roles = await roleModel.find(condition).sort({ logCreatedDate: -1 });
    if (roles) {
      res.status(200).json({
        success: true,
        message: "Roles's has been retrived successfully ",
        roles: roles,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// edit role
exports.editrole = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });
    const time = istDateTime.toFormat("hh:mm a");

    const role = await roleModel.findOneAndUpdate(
      { _id: req.params.id },
      {
        $set: {
          roleName: req.body.roleName,
          rolesAndPermission: req.body.rolesAndPermission,
          logModifiedDate: logDate,
        },
      },
      {
        new: true,
      }
    );
    if (role) {
      res.status(200).json({ success: true, message: "Role has been updated" });
    } else {
      res
        .status(400)
        .json({ success: false, message: "Role could not be update" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// delete role
exports.deleterole = async function (req, res) {
  try {
    const role = await roleModel.findOneAndDelete({
      _id: req.params.id,
    });
    if (role) {
      res.status(200).json({ success: true, message: "Role has been deleted" });
    } else {
      res
        .status(400)
        .json({ success: false, message: "Role could not be delete" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// get by id
exports.getRole = async function (req, res) {
  try {
    const data = await roleModel.findOne({ _id: req.body._id });

    if (data) {
      res.status(200).json({
        success: true,
        message: "Role details has been retrived",
        data: data,
      });
    } else {
      res.status(400).json({
        success: false,
        message: "Role details could not be retrived",
        data: data,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// getAll roles which are active
exports.getAllActiveRoles = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery !== "") {
      condition = {
        $or: [{ roleName: regex }],
      };
    }
    condition.status = "true";
    console.log(condition);
    const roles = await roleModel.find(condition).sort({ logCreatedDate: -1 });
    if (roles) {
      res.status(200).json({
        success: true,
        message: "Roles's has been retrived successfully ",
        roles: roles,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};
