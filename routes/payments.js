const express = require('express');
const auth = require('../middleware/auth');
const Razorpay = require('razorpay');
const Invoice = require('../models/Invoice');
const crypto = require('crypto');

const router = express.Router();

const razor = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_SECRET
});

// @route   GET payments
// @desc    Get all payments for current user
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const Invoice = require('../models/Invoice');
        const data = await Invoice.find({ patientId: req.user.userId })
            .populate('patientId', 'name email patientId')
            .sort({ createdAt: -1 });

        res.json({ data });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// create order for invoice
router.post('/create-order', auth, async (req, res) => {
    const { invoiceId } = req.body;
    try {
        const inv = await Invoice.findById(invoiceId);
        if (!inv) return res.status(404).json({ message: 'Invoice not found' });
        const amount = Math.round(inv.totalAmount * 100); // in paise
        const options = {
            amount,
            currency: 'INR',
            receipt: `inv_${invoiceId}`
        };
        const order = await razor.orders.create(options);
        res.json(order);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Order creation failed' });
    }
});

// verify payment signature and update invoice
router.post('/verify', auth, async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, invoiceId } = req.body;
    try {
        const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_SECRET);
        hmac.update(razorpay_order_id + '|' + razorpay_payment_id);
        const generatedSignature = hmac.digest('hex');

        if (generatedSignature !== razorpay_signature) {
            return res.status(400).json({ message: 'Invalid signature' });
        }

        // update invoice
        const inv = await Invoice.findById(invoiceId);
        if (!inv) return res.status(404).json({ message: 'Invoice not found' });
        inv.paymentStatus = 'paid';
        inv.paymentMethod = 'online';
        await inv.save();

        res.json({ message: 'Payment verified', invoice: inv });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Verification failed' });
    }
});

module.exports = router;