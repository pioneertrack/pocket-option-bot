const { executeTrade } = require('./trader');

async function handleSignal(signalText) {
  try {
    const result = await executeTrade(signalText.trim());
    return result;
  } catch (err) {
    console.error('Trade error:', err);
    return 'Error executing trade.';
  }
}

module.exports = { handleSignal };
