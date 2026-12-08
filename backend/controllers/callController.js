const crypto = require("crypto");

const DEFAULT_STUN_SERVERS = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
  { urls: "stun:stun2.l.google.com:19302" },
];

/**
 * Generates dynamic time-limited Coturn HMAC-SHA1 credentials if TURN_SECRET is configured,
 * or returns static TURN credentials from environment variables.
 * Never exposes TURN_SECRET to the client.
 */
exports.getIceServers = async (req, res) => {
  try {
    const userId = String(req.user?._id || req.user?.id || "anon");
    const iceServers = [...DEFAULT_STUN_SERVERS];
    let hasTurn = false;

    const rawTurnUrls = (process.env.TURN_URLS || process.env.TURN_URL || "")
      .split(",")
      .map((u) => u.trim())
      .filter(Boolean);

    const ttl = Math.max(300, Number(process.env.TURN_TTL || 3600));

    if (rawTurnUrls.length > 0 && process.env.TURN_SECRET) {
      const expiry = Math.floor(Date.now() / 1000) + ttl;
      const username = `${expiry}:${userId}`;
      const credential = crypto
        .createHmac("sha1", process.env.TURN_SECRET)
        .update(username)
        .digest("base64");

      iceServers.push({
        urls: rawTurnUrls,
        username,
        credential,
      });
      hasTurn = true;
    } else if (
      rawTurnUrls.length > 0 &&
      process.env.TURN_USERNAME &&
      process.env.TURN_CREDENTIAL
    ) {
      iceServers.push({
        urls: rawTurnUrls,
        username: process.env.TURN_USERNAME,
        credential: process.env.TURN_CREDENTIAL,
      });
      hasTurn = true;
    }

    return res.status(200).json({
      success: true,
      iceServers,
      hasTurn,
      ttl,
    });
  } catch (err) {
    console.error("Error generating ICE servers:", err);
    return res.status(200).json({
      success: true,
      iceServers: DEFAULT_STUN_SERVERS,
      hasTurn: false,
      ttl: 300,
    });
  }
};
