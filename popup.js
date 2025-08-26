document.addEventListener('DOMContentLoaded', () => {
  const verifyBtn = document.getElementById('verify-btn');
  const verdictEl = document.getElementById('verdict');
  const confidenceEl = document.getElementById('confidence');
  const explanationEl = document.getElementById('explanation');
  const autoVerify = document.getElementById('auto-verify');
  
  // Load settings
  chrome.storage.sync.get(['autoVerify'], (result) => {
    autoVerify.checked = result.autoVerify || false;
  });
  
  // Save settings when changed
  autoVerify.addEventListener('change', () => {
    chrome.storage.sync.set({ autoVerify: autoVerify.checked });
  });
  
  // Verify button handler
  verifyBtn.addEventListener('click', verifyCurrentReel);
  
  // Auto-verify if enabled
  if (autoVerify.checked) {
    verifyCurrentReel();
  }
  
  async function verifyCurrentReel() {
    setStatus("Analyzing content...");
    
    try {
      // Send message to content script
      const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
      const response = await chrome.tabs.sendMessage(tab.id, {action: "verifyReel"});
      
      if (response.error) {
        showError(response.error);
        return;
      }
      
      // Simulate AI analysis (replace with real API call)
      const aiResponse = await analyzeContent(response);
      
      // Display results
      displayResults(aiResponse);
      
    } catch (error) {
      console.error("Verification failed:", error);
      showError("Couldn't analyze this reel. Make sure you're on a YouTube Short.");
    }
  }
  
  // Simulated AI analysis function
  async function analyzeContent(videoData) {
    // In a real implementation, this would call your backend API
    // For now, we'll simulate different responses
    
    // Simple detection based on keywords
    const fakeKeywords = ['shocking', 'you won\'t believe', 'secret', 'they don\'t want you to know'];
    const warningKeywords = ['might', 'could', 'possibly', 'allegedly'];
    
    const combinedText = `${videoData.title} ${videoData.description} ${videoData.transcript}`.toLowerCase();
    
    const isFake = fakeKeywords.some(kw => combinedText.includes(kw));
    const isWarning = !isFake && warningKeywords.some(kw => combinedText.includes(kw));
    
   
    return {
      verdict: isFake ? 'fake' : isWarning ? 'warning' : 'real',
      confidence: isFake ? 85 : isWarning ? 60 : 92,
      explanation: isFake 
        ? "This reel uses manipulative language commonly found in misinformation." 
        : isWarning 
          ? "This content contains unverified claims that need further checking." 
          : "This content appears consistent with reliable information sources.",
      details: {
        channelReputation: "unknown",
        claimCheck: isFake ? "Unverified sensational claim" : "Plausible information",
        emotionAnalysis: isFake ? "High emotional language" : "Neutral tone"
      }
    };
  }
  
  function displayResults(result) {
    // Update verdict display
    verdictEl.textContent = result.verdict === 'real' ? '✅ Real' : 
                           result.verdict === 'warning' ? '⚠️ Warning' : '❌ Fake';
    
    // Apply color coding
    verdictEl.className = 'verdict';
    verdictEl.classList.add(`verdict-${result.verdict}`);
    
    // Update confidence
    confidenceEl.textContent = `Confidence: ${result.confidence}%`;
    
    // Update explanation
    explanationEl.textContent = result.explanation;
    
    setStatus("Analysis complete");
  }
  
  function setStatus(message) {
    document.getElementById('status').textContent = message;
  }
  
  function showError(message) {
    setStatus("Error");
    verdictEl.textContent = "❌ Error";
    verdictEl.className = 'verdict verdict-fake';
    confidenceEl.textContent = "";
    explanationEl.textContent = message;
  }
});
