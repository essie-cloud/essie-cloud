const https = require('https');

function fetchTranscript(videoId) {
  return new Promise((resolve, reject) => {
    const url = `https://www.youtube.com/watch?v=${videoId}`;

    https.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    }, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          // Find caption tracks
          const captionMatch = data.match(/"captionTracks":(\[.*?\])/);
          if (!captionMatch) {
            reject(new Error('No captions found'));
            return;
          }

          // Parse caption tracks
          const captionTracks = JSON.parse(captionMatch[1]);
          if (captionTracks.length === 0) {
            reject(new Error('No caption tracks available'));
            return;
          }

          const baseUrl = captionTracks[0].baseUrl;
          console.error(`Found caption URL, fetching transcript...`);

          // Fetch the transcript
          https.get(baseUrl, {
            headers: {
              'User-Agent': 'Mozilla/5.0'
            }
          }, (transcriptRes) => {
            let transcriptData = '';

            transcriptRes.on('data', (chunk) => {
              transcriptData += chunk;
            });

            transcriptRes.on('end', () => {
              try {
                // Parse XML and extract text
                const textMatches = [...transcriptData.matchAll(/<text[^>]*>([^<]*)<\/text>/g)];
                const texts = textMatches.map(match => {
                  return match[1]
                    .replace(/&amp;/g, '&')
                    .replace(/&lt;/g, '<')
                    .replace(/&gt;/g, '>')
                    .replace(/&quot;/g, '"')
                    .replace(/&#39;/g, "'")
                    .replace(/&nbsp;/g, ' ')
                    .trim();
                });

                const fullText = texts.join(' ');
                resolve(fullText);
              } catch (parseError) {
                reject(new Error(`Failed to parse transcript: ${parseError.message}`));
              }
            });
          }).on('error', (err) => {
            reject(new Error(`Failed to fetch transcript: ${err.message}`));
          });
        } catch (error) {
          reject(new Error(`Failed to process page: ${error.message}`));
        }
      });
    }).on('error', (err) => {
      reject(new Error(`Failed to fetch video page: ${err.message}`));
    });
  });
}

// Main execution
fetchTranscript('nlz0vmffKBQ')
  .then(transcript => {
    console.log(transcript);
    console.error(`\nTranscript extracted: ${transcript.split(' ').length} words`);
  })
  .catch(error => {
    console.error('Error:', error.message);
    process.exit(1);
  });
