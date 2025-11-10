const express = require('express')
const router = express.Router()
const {GoogleGenAI} = require('@google/genai');
const ValidateToken = require('../middleware/auth');
const Chat = require('../models/chat')

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

router.route('/').post(async (req, res)=> {
  const {message} = req.body 
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: message,
  });
  res.json(response.text)
})

// Create new chat
router.post("/new", ValidateToken, async (req, res) => {

  try {
    const chat = new Chat()
    chat.chatId = req.user.id
    await chat.save();
    res.json(chat);
  } catch (err) {
    res.status(500).json({ error: "Failed to create chat" });
  }
});

router.post('/new/:id', ValidateToken, async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.id); 

    if (!chat) {
      return res.status(404).json({ error: "Chat not found" });
    }

    if (req.body.title) chat.title = req.body.title;
    if (req.body.message) chat.messages.push(req.body.message);

    await chat.save(); // ✅
    res.json(chat);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update chat" });
  }
});


// Get all chats
router.get("/all", ValidateToken, async (req, res) => {
  const chats = await Chat.find({chatId: req.user.id}).sort({ createdAt: -1 });
  res.json(chats);
});

// Get single chat
router.get("/:id", ValidateToken, async (req, res) => {
  const chat = await Chat.findById(req.params.id);
  res.json(chat);
});

router.delete("/delete/:id", ValidateToken, async (req, res) => {
  try {
    const chat = await Chat.findByIdAndDelete(req.params.id);
    if (!chat) return res.status(404).json({ message: "Chat not found" });
    res.status(200).json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete chat", error: err.message });
  }
});

router.get("/all/search", ValidateToken, async (req, res) => {
  try {
    const userId = req.user?.id; 
    const { query } = req.query; 
    if (!query) {
      return res.status(400).json({ message: "Query parameter is required" });
    }

    // Perform case-insensitive search in messages for this user
    const chats = await Chat.find({
      chatId: userId, // ✅ matches the user's chats only
      $or: [
        { "messages.content": { $regex: query, $options: "i" } },
      ],
    }).sort({ createdAt: -1 });

    res.status(200).json(chats);
  } catch (error) {
    console.error("Error searching chats:", error);
    res.status(500).json({ message: "Server error" });
  }
});


module.exports = router