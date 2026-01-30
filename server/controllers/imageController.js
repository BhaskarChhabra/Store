import Tesseract from 'tesseract.js';

/**
 * AI OCR Scanner: Extracts text from images and parses it into JSON
 */
export const scanInvoice = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No image uploaded" });

    // 1. Start OCR Recognition
    const { data: { text } } = await Tesseract.recognize(
      req.file.buffer,
      'eng',
      { 
        logger: m => {
            if (m.status === 'recognizing text') console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
        } 
      }
    );

    // 2. Advanced Parsing Logic
    const lines = text.split('\n');
    const detectedItems = [];

    lines.forEach(line => {
      /**
       * REGEX BREAKDOWN:
       * ([a-zA-Z\s\-]+)  -> Matches item names (letters, spaces, hyphens)
       * \s+              -> Matches space between name and numbers
       * (\d+)            -> Matches the first number (Quantity)
       * \s* -> Optional space
       * (\d+\.?\d*)?     -> Optional Price (matches 100, 100.50, etc.)
       */
      const match = line.match(/([a-zA-Z\s\-]+)\s+(\d+)\s*(\d+\.?\d*)?/);

      if (match) {
        const name = match[1].trim();
        const quantity = parseInt(match[2]);
        const price = match[3] ? parseFloat(match[3]) : 0;

        // Filtering noise: Item name should be longer than 2 chars and qty > 0
        if (name.length > 2 && !isNaN(quantity)) {
          detectedItems.push({
            name: name,
            quantity: quantity,
            price: price, // Owner can verify this in the Confirmation Step
            isNew: false  // Frontend can check this against DB later
          });
        }
      }
    });

    // 3. Clean and Send Results
    res.json({ 
      success: true, 
      count: detectedItems.length,
      items: detectedItems,
      rawText: text // Keep raw text for debugging if needed
    });

  } catch (error) {
    console.error("OCR Error:", error);
    res.status(500).json({ 
        message: "AI Scan failed", 
        error: error.message 
    });
  }
};