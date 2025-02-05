const ejs = require("ejs");
const fs = require("fs");
const path = require("path");
require("dotenv").config();
const nodemailer = require("nodemailer");
const { DateTime } = require("luxon");
const bookingModel = require("../../model/booking");
const puppeteer = require("puppeteer");
const pdf = require("html-pdf");

//generate invoice for admin booking
exports.generateInvoice = async function (saveInvoice, bookingId) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });
    const time = istDateTime.toFormat("hh:mm a");
    const date = istDateTime.toFormat("YYYY-MM-DD");

    const invoiceNo = `IN${DateTime.now().toMillis()}`;

    const invoiceHTML = await ejs.renderFile(
      path.join(__dirname, "../../views/invoiceTemplate.ejs"),
      // path.join(__dirname, "../../views/invoiceTem.ejs"),
      saveInvoice
    );

    const options = {
      format: "Letter",
    };
    let dir;

    // console.log("PhantomJS Path:", phantomPath);
    // console.log("Current Working Directory:", process.cwd());

    const browser = await puppeteer.launch({
      headless: true,
      channel: 'chrome-beta', 
      executablePath: '/usr/bin/google-chrome-beta',
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
      timeout: 60000, // Increase the timeout to 60 seconds
    });
    const page = await browser.newPage();

    await page.setContent(invoiceHTML, {
      waitUntil: "networkidle0",
      timeout: 60000,
    });

    // Ensure the 'invoices' folder exists
    const folderPath = path.join(__dirname, "../../uploads/invoices");

    // Define the path to save the PDF
    console.log(folderPath);
    const filePath = path.join(folderPath, `${invoiceNo}.pdf`);

    // Generate the PDF and save it to the specified folder
    await page.pdf({ path: `${filePath}`, format: "A4" });

    await browser.close();
    console.log(`Invoice generated successfully and saved to ${filePath}`);



    //console.log(updateInvoice,"updateInvoice++++++++++++++++++++++++++++++++++++++");

    console.log(
      "https://api.carnivalcastle.com/uploads/invoices/" + invoiceNo + ".pdf"
    );
    return "https://api.carnivalcastle.com/uploads/invoices/" + invoiceNo + ".pdf";

  } catch (err) {
    console.log(err);
    return null;
  }
};

//--------- new funcitonality @generate invoice  used for website booking --------------//
exports.newgenerateInvoice = async function (saveInvoice, req, bookingId) {
  try {
    const istDateTime = DateTime.now().setZone("Asia/Kolkata");
    const logDate = istDateTime.toISO({ includeOffset: true });
    const time = istDateTime.toFormat("hh:mm a");
    const date = istDateTime.toFormat("YYYY-MM-DD");

    //const invoiceNo = `IN${DateTime.now().toMillis()}`;
    var ejsfile="invoiceTem.ejs";
    if(saveInvoice.booking.userPhone =="8500241093")
    {
      ejsfile="invoice.ejs";
    }

    console.log(ejsfile,"ejsfile+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++");

    const invoiceHTML = await ejs.renderFile(
      path.join(__dirname, "../../views/invoiceTem.ejs"),
      saveInvoice
    );

    const options = {
      format: "Letter",
    };
    let dir;

    // console.log("PhantomJS Path:", phantomPath);
    // console.log("Current Working Directory:", process.cwd());

    const browser = await puppeteer.launch({
      headless: true,

      args: ["--no-sandbox", "--disable-setuid-sandbox"],
      timeout: 60000, // Increase the timeout to 60 seconds
    });
    const page = await browser.newPage();

    await page.setContent(invoiceHTML, {
      waitUntil: "networkidle0",
      timeout: 60000,
    });

    // Ensure the 'invoices' folder exists
    const folderPath = path.join(__dirname, "../../uploads/invoices");

    // Define the path to save the PDF
    console.log(folderPath);
    const filePath = path.join(folderPath, `${saveInvoice.invoiceNumber}.pdf`);

    // Generate the PDF and save it to the specified folder
    await page.pdf({ path: `${filePath}`, format: "A4" });

    await browser.close();
    console.log(`Invoice generated successfully and saved to ${filePath}`);

    console.log(
      "https://api.carnivalcastle.com/uploads/invoices/" + saveInvoice.invoiceNumber + ".pdf"
    );
    return "https://api.carnivalcastle.com/uploads/invoices/" + saveInvoice.invoiceNumber + ".pdf";
  } catch (err) {
    console.log(err);
    return null;
  }
};
