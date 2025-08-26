  // Listen for messages from popup
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "verifyReel") {
      verifyCurrentReel().then(result => {
        sendResponse(result);
      });
      return true; // Keep message channel open for async response
    }
  });

  // Get current reel information
  async function verifyCurrentReel() {
    try {
      const videoId = getCurrentVideoId();
      const videoData = await getVideoData(videoId);
      
      
      let transcript = " ";
      try {
        transcript = await getVideoTranscript(videoId);
      } catch (e) {
        console.log("Couldn't get transcript", e);
      }
      
      return {
        videoId,
        title: videoData.title,
        description: videoData.description,
        channel: videoData.channel,
        transcript,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error("Verification error:", error);
      return { error: "Failed to analyze reel" };
    }
  }

  function getCurrentVideoId() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('v') || window.location.pathname.split('/').pop();
  }

  async function getVideoData(videoId) {
    
    return {
      title: document.querySelector('h1.title')?.innerText || 'Untitled',
      description: document.querySelector('#description')?.innerText || '',
      channel: document.querySelector('#text-container a')?.innerText || 'Unknown'
    };
  }

  async function getVideoTranscript(videoId) {
    // This would be replaced with actual transcript extraction
    return "This is a simulated transcript for prototype purposes.";
  }