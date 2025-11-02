const { YoutubeTranscript } = require('youtube-transcript');

async function getTranscript() {
  try {
    console.error('Fetching transcript for nlz0vmffKBQ...');
    const transcript = await Promise.race([
      YoutubeTranscript.fetchTranscript('nlz0vmffKBQ'),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout after 30s')), 30000))
    ]);
    console.error('Transcript fetched, processing...');
    const fullText = transcript.map(item => item.text).join(' ');
    console.log(fullText);
    console.error(`Success! ${transcript.length} segments, ${fullText.split(' ').length} words`);
  } catch (error) {
    console.error('Error fetching transcript:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

getTranscript();
