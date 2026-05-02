import { Router } from "express";
import { db } from "@workspace/db";
import { couponsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.post("/coupons/validate", async (req, res) => {
  try {
    const { code, orderAmount } = req.body;

    const [coupon] = await db
      .select()
      .from(couponsTable)
      .where(eq(couponsTable.code, code.toUpperCase()))
      .limit(1);

    if (!coupon || !coupon.isActive) {
      return res.json({ valid: false, message: "Invalid or expired coupon code" });
    }

    const now = new Date();
    if (coupon.validFrom && new Date(coupon.validFrom) > now) {
      return res.json({ valid: false, message: "Coupon is not yet active" });
    }
    if (coupon.validUntil && new Date(coupon.validUntil) < now) {
      return res.json({ valid: false, message: "Coupon has expired" });
    }
    if (coupon.maxUses && Number(coupon.usedCount) >= coupon.maxUses) {
      return res.json({ valid: false, message: "Coupon usage limit reached" });
    }
    if (Number(coupon.minOrderAmount) > orderAmount) {
      return res.json({ valid: false, message: `Minimum order amount is ₹${coupon.minOrderAmount}` });
    }

    let discountAmount = 0;
    if (coupon.discountType === "percentage") {
      discountAmount = (orderAmount * Number(coupon.discountValue)) / 100;
    } else {
      discountAmount = Math.min(Number(coupon.discountValue), orderAmount);
    }

    res.json({
      valid: true,
      discountType: coupon.discountType,
      discountValue: Number(coupon.discountValue),
      discountAmount: Math.round(discountAmount * 100) / 100,
      message: `Coupon applied! You save ₹${Math.round(discountAmount)}`,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
