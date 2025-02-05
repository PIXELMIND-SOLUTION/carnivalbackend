// importing models
const leadsModel = require("../../model/leads");
const { DateTime } = require("luxon");
const theatreModel = require("../../model/theatre");

// add leads
exports.addleads = async function (req, res) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });

    //theatre
    const theatre = await theatreModel.findOne(
      { _id: req.body.theatreId },
      { name: 1 }
    );

    const leadsObj = new leadsModel({
      theatreId: req.body.theatreId,
      theatreName: theatre ? theatre.name : "",
      date: req.body.date,
      time: req.body.time,
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      logCreatedDate: logDate,
      logModifiedDate: logDate,
    });

    const saveLeads = await leadsObj.save();
    if (saveLeads) {
      res.status(200).json({ success: true, message: "Added successfully" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

// get all leads for admin api
exports.getallleads = async function (req, res) {
  try {
    let condition = {};
    const { fromDate, toDate } = req.body;

    if (req.query.searchQuery) {
      let regex = new RegExp(req.query.searchQuery, "i");
      condition = {
        $or: [{ name: regex }, { email: regex }, { phone: regex }],
      };
    }

    var dates = req.body.logCreatedDate;

    var singleDate = req.body.singleDate;

    // Utility function to validate date format (YYYY-MM-DD)
    function isValidDate(dateString) {
      const regex = /^\d{4}-\d{2}-\d{2}$/;
      return regex.test(dateString);
    }

    // //-- Handle singleDate parameter ||// for a single date to get the records on the particular day
    if (singleDate && isValidDate(singleDate)) {
      // Single date provided, get records for the entire day
      condition.logCreatedDate = {
        $gte: new Date(singleDate + "T00:00:00.000Z").toISOString(),
        $lte: new Date(singleDate + "T23:59:59.999Z").toISOString(),
      };
    }

    // Ensure dates are valid and properly formatted
    if (Array.isArray(dates) && dates.length > 0) {
      if (dates.length > 1 && isValidDate(dates[0]) && isValidDate(dates[1])) {
        condition.logCreatedDate = {
          $gte: new Date(dates[0] + "T00:00:00.000Z").toISOString(),
          $lte: new Date(dates[1] + "T23:59:59.999Z").toISOString(),
        };
      } else if (dates.length === 1 && isValidDate(dates[0])) {
        condition.logCreatedDate = {
          $gte: new Date(dates[0] + "T00:00:00.000Z").toISOString(),
          $lte: new Date(dates[0] + "T23:59:59.999Z").toISOString(),
        };
      }
    }

    if (
      fromDate !== "" &&
      toDate !== "" &&
      isValidDate(fromDate) &&
      isValidDate(toDate)
    ) {
      if (fromDate === toDate) {
        // If fromDate and toDate are the same, filter for a single date
        condition.logCreatedDate = {
          $gte: new Date(fromDate + "T00:00:00.000Z").toISOString(),
          $lte: new Date(toDate + "T23:59:59.999Z").toISOString(),
        };
      } else {
        // If fromDate and toDate are different, filter for a date range
        condition.logCreatedDate = {
          $gte: new Date(fromDate + "T00:00:00.000Z").toISOString(),
          $lte: new Date(toDate + "T23:59:59.999Z").toISOString(),
        };
      }
    }

    const leads = await leadsModel.find(condition).sort({ logCreatedDate: -1 });
    if (leads) {
      return res.status(200).json({
        success: true,
        message: "Leads have been retrived successfully",
        leads: leads,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Something went wrong" });
  }
};

//delete leads admin api
exports.deleteleads = async function (req, res) {
  try {
    const lead = await leadsModel.findOneAndDelete({ _id: req.params.id });

    if (lead) {
      res.status(200).json({ success: true, message: "Deleted successfully" });
    } else {
      res.status(400).json({ success: false, message: "Bad request" });
    }
  } catch (err) {
    console.log(err);
    res.status(400).json({ success: false, message: "Sometihing went wrong" });
  }
};
