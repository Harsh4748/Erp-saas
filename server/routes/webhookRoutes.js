const express = require("express");
const router = express.Router();
const { handleWebhook } = require("../controllers/webhookController");

router.post("/", handleWebhook);

// dev-only: simulate payment.failed webhook
router.get("/test", async (req, res) => {
  const fakePayload = {
    event: "payment.failed",
    payload: {
      payment: {
        entity: {
          subscription_id: req.query.subId || ""
        }
      }
    }
  };
  // call handler directly
  req.body = fakePayload;
  await handleWebhook(req, res);
});

module.exports = router;