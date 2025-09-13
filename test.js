function isSignalMessage(message) {
    const lines = message.trim().split('\n');
  
    if (lines.length < 6) return false; // Minimum number of lines not met
  
    // Define regex patterns
    const line1 = /^[\u{1F1E6}-\u{1F1FF}]{2}?\s?[A-Z]{3}\/[A-Z]{3}\s?[\u{1F1E6}-\u{1F1FF}]{2}?.*$/u;
    const line2 = /^🕘 Expiration \d+[MHS]$/i;
    const line3 = /^⏺️ Entry at \d{1,2}:\d{2}$/;
    const line4 = /^🟩 BUY$|^🟥 SELL$/i;
    const line5 = /^$/; // Empty line
    const line6 = /^🔼 Martingale levels*/;
  
    // Check required lines
    console.log(1)
    if (!line1.test(lines[0])) return false;
    console.log(2)
    if (!line2.test(lines[1])) return false;
    console.log(3)
    if (!line3.test(lines[2])) return false;
    console.log(4)
    if (!line4.test(lines[3])) return false;
    console.log(5)
    if (!line5.test(lines[4])) return false;
    console.log(6)
    if (!line6.test(lines[5])) return false;
    console.log(7)
  
    // Optional: Check martingale levels (can be 0 or more)
    const martingalePattern = /^\d️⃣ level at \d{1,2}:\d{2}$/;
    for (let i = 6; i < lines.length; i++) {
      if (lines[i].trim() === '') continue;
      if (!martingalePattern.test(lines[i])) break; // If it doesn't match, break (the rest can be marketing)
    }
  
    return true;
  }
  
  // Example usage:
const sampleMessage = `🇨🇦 CAD/CAD 🇨🇦 OTC
🕘 Expiration 8M
⏺️ Entry at 16:15
🟥 SELL

🔼 Martingale levels 
1️⃣ level at 10:30  
2️⃣ level at 10:35  
3️⃣ level at 10:40
3️⃣ level at 10:45
  
💥 GET THIS SIGNAL HERE! (http://tinyurl.com/safe-bestbroker-register1)
💰 HOW TO START? (https://t.me/yousefftraderusa/69)`;
  
  console.log(isSignalMessage(sampleMessage)); // Should return true