const express = require('express');
const mongoose = require('mongoose');
const crypto = require('crypto');
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const { logAudit } = require('../middleware/auditLog');
const Invoice = require('../models/Invoice');
const User = require('../models/User');
const PDFDocument = require('pdfkit');
const moment = require('moment');
const razorpay = require('../config/razorpay');

const router = express.Router();

/* =========================================
   GET ALL INVOICES
========================================= */
router.get('/', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId);

        let filter = {};
        if (req.user.hospitalId) {
            filter.hospitalId = req.user.hospitalId;
        }

        if (user.role === 'patient') {
            filter.patientId = user._id;
        }

        if (req.query.status) {
            filter.paymentStatus = req.query.status;
        }

        const invoices = await Invoice.find(filter).sort({ createdAt: -1 });

        res.json(invoices);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

/* =========================================
   GET SINGLE INVOICE
========================================= */
router.get('/single/:id', auth, async (req, res) => {
    try {
        const id = req.params.id.trim();

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid invoice ID' });
        }

        const user = await User.findById(req.user.userId);
        const invoice = await Invoice.findById(id);

        if (!invoice) {
            return res.status(404).json({ message: 'Invoice not found' });
        }

        if (user.role === 'patient' && invoice.patientId.toString() !== user._id.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        res.json(invoice);

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

/* =========================================   GET INVOICES FOR A SPECIFIC PATIENT
========================================= */
router.get('/:patientId', auth, async (req, res) => {
    try {
        const patientId = req.params.patientId.trim();

        if (!mongoose.Types.ObjectId.isValid(patientId)) {
            return res.status(400).json({ message: 'Invalid patient ID' });
        }

        const user = await User.findById(req.user.userId);

        if (user.role === 'patient' && user._id.toString() !== patientId) {
            return res.status(403).json({ message: 'Access denied' });
        }

        let filter = { patientId };
        if (req.query.status) filter.paymentStatus = req.query.status;

        const invoices = await Invoice.find(filter).sort({ createdAt: -1 });

        res.json(invoices);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

/* =========================================
   GET ALL INVOICES FOR ADMIN/DOCTOR
========================================= */
router.get('/all', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId);

        if (!['admin', 'doctor'].includes(user.role)) {
            return res.status(403).json({ message: 'Access denied' });
        }

        let filter = {};
        if (req.user.hospitalId) filter.hospitalId = req.user.hospitalId;

        const invoices = await Invoice.find(filter).sort({ createdAt: -1 });
        res.json(invoices);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

/* =========================================   CREATE INVOICE
========================================= */
router.post('/', [
    auth,
    body('patientId').notEmpty(),
    body('items').isArray({ min: 1 }),
    body('items.*.name').notEmpty(),
    body('items.*.amount').isNumeric(),
    body('subtotal').isNumeric(),
    body('tax').isNumeric(),
    body('totalAmount').isNumeric()
], async (req, res) => {

    const errs = validationResult(req);
    if (!errs.isEmpty()) {
        return res.status(400).json({ message: 'Validation failed', errors: errs.array() });
    }

    try {

        if (!mongoose.Types.ObjectId.isValid(req.body.patientId)) {
            return res.status(400).json({ message: "Invalid patientId" });
        }

        const user = await User.findById(req.user.userId);

        if (!['doctor', 'admin', 'receptionist'].includes(user.role)) {
            return res.status(403).json({ message: "Access denied" });
        }

        const patient = await User.findById(req.body.patientId);

        if (!patient || patient.role !== 'patient') {
            return res.status(400).json({ message: "Invalid patient" });
        }

        const invoice = new Invoice({
            patientId: req.body.patientId,
            items: req.body.items,
            subtotal: req.body.subtotal,
            tax: req.body.tax,
            totalAmount: req.body.totalAmount,
            paymentStatus: req.body.paymentStatus || 'unpaid',
            paymentMethod: req.body.paymentMethod || 'cash',
            hospitalId: req.user.hospitalId || null,
            appointmentId: req.body.appointmentId || null,
            createdBy: user._id
        });

        await invoice.save();

        await logAudit(req, "CREATE_INVOICE", "Invoice", invoice._id, {
            patientId: req.body.patientId,
            amount: req.body.totalAmount
        }, 201, null);

        res.status(201).json(invoice);

    } catch (err) {
        console.error("Invoice creation error:", err);

        if (err.name === 'CastError') {
            return res.status(400).json({
                message: `Invalid ObjectId for field: ${err.path}`
            });
        }

        res.status(500).json({ message: "Server error while creating invoice" });
    }
});

/* =========================================
   PAY INVOICE (MANUAL)
========================================= */
router.put('/:id/pay', auth, async (req, res) => {
    try {
        const id = req.params.id.trim();

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid invoice ID' });
        }

        const user = await User.findById(req.user.userId);
        const invoice = await Invoice.findById(id);

        if (!invoice) {
            return res.status(404).json({ message: "Invoice not found" });
        }

        if (user.role === "patient" && invoice.patientId.toString() !== user._id.toString()) {
            return res.status(403).json({ message: "Access denied" });
        }

        const allowedStatus = ['unpaid', 'paid', 'partial'];
        if (req.body.paymentStatus && !allowedStatus.includes(req.body.paymentStatus)) {
            return res.status(400).json({ message: 'Invalid payment status' });
        }

        invoice.paymentStatus = req.body.paymentStatus || invoice.paymentStatus;
        invoice.paymentMethod = req.body.paymentMethod || invoice.paymentMethod;

        await invoice.save();

        res.json(invoice);

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

/* =========================================
   PDF GENERATION
========================================= */
router.get('/:id/pdf', auth, async (req, res) => {
    try {
        const id = req.params.id.trim();

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid invoice ID' });
        }

        const user = await User.findById(req.user.userId);

        const inv = await Invoice.findById(id)
            .populate('patientId')
            .populate('createdBy');

        if (!inv) {
            return res.status(404).json({ message: "Invoice not found" });
        }

        if (user.role === "patient" && inv.patientId._id.toString() !== user._id.toString()) {
            return res.status(403).json({ message: "Access denied" });
        }

        const doc = new PDFDocument({ size: "A4", margin: 50 });

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `attachment; filename=invoice-${inv._id}.pdf`);

        doc.pipe(res);

        doc.fontSize(22).text("Invoice", { align: "center" }).moveDown();

        doc.fontSize(12)
            .text(`Invoice ID: ${inv._id}`)
            .text(`Date: ${moment(inv.createdAt).format("DD/MM/YYYY")}`)
            .moveDown();

        doc.text(`Patient: ${inv.patientId?.name || "Unknown"}`);
        doc.text(`Patient ID: ${inv.patientId?.patientId || "N/A"}`).moveDown();

        inv.items.forEach(item => {
            doc.text(`${item.name} - ₹${item.amount}`);
        });

        doc.moveDown();

        doc.text(`Subtotal: ₹${inv.subtotal}`);
        doc.text(`Tax: ₹${inv.tax}`);
        doc.text(`Total: ₹${inv.totalAmount}`);

        doc.end();

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

/* =========================================
   CREATE RAZORPAY ORDER
========================================= */
router.post('/:id/create-order', auth, async (req, res) => {
    try {
        const id = req.params.id.trim();

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid invoice ID' });
        }

        const user = await User.findById(req.user.userId);
        const invoice = await Invoice.findById(id);

        if (!invoice) return res.status(404).json({ message: 'Invoice not found' });

        if (user.role === 'patient' && invoice.patientId.toString() !== user._id.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        if (invoice.paymentStatus === 'paid') {
            return res.status(400).json({ message: 'Invoice already paid' });
        }

        const order = await razorpay.orders.create({
            amount: Math.round(invoice.totalAmount * 100),
            currency: 'INR',
            receipt: `receipt_${invoice._id}`
        });

        res.json({
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            key: process.env.RAZORPAY_KEY_ID
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error creating order' });
    }
});

/* =========================================
   VERIFY PAYMENT
========================================= */
router.post('/:id/verify-payment', auth, async (req, res) => {
    try {
        const id = req.params.id.trim();

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid invoice ID' });
        }

        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

        const generated = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest('hex');

        if (generated !== razorpay_signature) {
            return res.status(400).json({ message: 'Invalid signature' });
        }

        const invoice = await Invoice.findById(id);

        invoice.paymentStatus = 'paid';
        invoice.paymentMethod = 'online';

        await invoice.save();

        res.json({ message: 'Payment successful', invoice });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Payment verification failed' });
    }
});

module.exports = router;