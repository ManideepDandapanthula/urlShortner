import shortid from "shortid";
import Url from "../models/Url.js";

const BASE_URL = "http://localhost:5000";

export const getHome = async (req, res) => {
  const urls = await Url.find().sort({ date: -1 });
  res.render("index", { urls });
};

export const createShortUrl = async (req, res) => {
  const { longUrl } = req.body;
  console.log("📩 Received:", longUrl);  // 👀 log incoming data

  if (!longUrl) {
    console.log("⚠️ No URL provided");
    return res.redirect("/");
  }

  try {
    const shortCode = shortid.generate();
    const shortUrl = `http://localhost:5000/${shortCode}`;

    const newUrl = new Url({ longUrl, shortUrl });
    await newUrl.save();

    console.log("✅ Saved to DB:", newUrl);
    res.redirect("/");
  } catch (err) {
    console.error("❌ Save failed:", err.message);
    res.status(500).send("Something went wrong");
  }
};



export const redirectUrl = async (req, res) => {
  const { shortCode } = req.params;
  const url = await Url.findOne({ shortUrl: `${BASE_URL}/${shortCode}` });

  if (!url) return res.status(404).send("URL not found");

  url.clicks++;
  await url.save();

  res.redirect(url.longUrl);
};
