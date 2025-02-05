// model
const departmentModel = require("../../model/department");
const adminAuthModel = require("../../model/admin");
const { DateTime } = require("luxon");

exports.adddepartment = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    if (new RegExp(req.body.departmentName, "i").test("superadmin")) {
      return res.status(400).json({
        succcess: false,
        message: "Super admin should not be used as department name",
      });
    }
    if (new RegExp(req.body.departmentName, "i").test("super admin")) {
      return res.status(400).json({
        succcess: false,
        message: "Super admin should not be used as department name",
      });
    }

    const department = await departmentModel.findOne({
      departmentName: req.body.departmentName,
    });
    if (department !== null) {
      return res.status(400).json({
        succcess: false,
        message: "Department already exist!",
      });
    }

    const departmentObj = new departmentModel({
      departmentName: req.body.departmentName,
      createdBy: req.userId,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
      rolesandPermision: {
        Dashview: false,
      },
    });

    const savedepartment = departmentObj.save();
    if (savedepartment) {
      res
        .status(200)
        .json({ succcess: true, message: "Department has been added" });
    } else {
      res.status(400).json({ succcess: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ succcess: false, message: "Something went wrong" });
  }
};

//
exports.getdepartments = async function (req, res) {
  try {
    let condition = {};
    let regex = new RegExp(req.query.searchQuery, "i");
    if (req.query.searchQuery !== "") {
      condition.departmentName = regex;
    }
    console.log(condition);

    const departments = await departmentModel
      .find(condition)
      .sort({ logCreatedDate: -1 });

    res.status(200).json({
      succcess: true,
      message: "Departments has retrived successfully",
      departments: departments,
    });
  } catch (err) {
    console.log(err);
    res.status(400).json({ succcess: false, message: "Something went wrong" });
  }
};

// edit department
exports.editdepartment = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    const departments = await departmentModel.updateOne(
      { _id: req.params.id },
      {
        $set: {
          departmentName: req.body.departmentName,
          logModifiedDate: logDate,
        },
      },
      { new: true }
    );

    if (departments) {
      const data = await adminAuthModel.updateMany(
        { departmentId: req.params.id },
        {
          $set: {
            departmentName: req.body.departmentName,
            logModifiedDate: logDate,
          },
        },
        { multi: true }
      );

      res.status(200).json({ succcess: true, message: "Updated successfully" });
    } else {
      res
        .status(400)
        .json({ succcess: false, message: "department could not be updated" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ succcess: false, message: "Something went wrong" });
  }
};

// delete department
exports.deletedepartment = async function (req, res) {
  try {
    const departments = await departmentModel.findByIdAndDelete({
      _id: req.params.id,
    });

    if (departments) {
      res.status(200).json({
        succcess: true,
        message: "Deleted successfully",
      });
    } else {
      res.status(400).json({ succcess: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ succcess: false, message: "Something went wrong" });
  }
};

// edit roles
exports.editRolePermit = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });
    // console.log(req.body);

    const changeDeptinfo = await departmentModel.updateOne(
      { _id: req.params.id },
      {
        $set: {
          rolesandPermision: req.body.rolesandPermision,
          logModifiedDate: logDate,
        },
      },
      { new: true }
    );

    if (changeDeptinfo) {
      const data = await adminAuthModel.updateMany(
        { departmentId: req.params.id },
        {
          $set: {
            rolesAndPermission: req.body.rolesandPermision,
            logModifiedDate: logDate,
          },
        },
        { multi: true }
      );

      res.status(200).json({
        success: true,
        message: "Roles and permissions has been updated successfully",
      });
    } else {
      res.status(400).json({
        success: false,
        message: "Roles and permissions could not be updated",
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({
      success: false,
      message: "Something went wrong",
    });
  }
};
