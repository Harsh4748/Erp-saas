const Payment = require("../models/Payment");
const PDFDocument = require("pdfkit");

// Generate a simple PDF invoice for a payment
exports.generateInvoice = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id).populate("plan");
    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }

    // create PDF in memory
    const doc = new PDFDocument();
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=invoice_${payment._id}.pdf`
    );

    doc.fontSize(20).text("Invoice", { align: "center" });
    doc.moveDown();
    doc.fontSize(12).text(`Date: ${payment.createdAt.toLocaleDateString()}`);
    doc.text(`Tenant ID: ${payment.tenant}`);
    doc.text(`Plan: ${payment.plan ? payment.plan.name : "N/A"}`);
    doc.text(`Amount: ₹${payment.amount / 100}`);
    doc.end();

    doc.pipe(res);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};