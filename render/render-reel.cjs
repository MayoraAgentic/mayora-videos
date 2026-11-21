// Vertical reel defaults, using the same frame capture as the landscape demos.
process.env.FILM_ENTRY = 'reel/index.html';
process.env.SIZE = '1080x1920';
process.env.DURATION ||= '30';
process.env.SOURCE_AUDIO ||= 'output/reel/mix.wav';
process.env.QA_DIR ||= 'output/reel';
process.env.TIMES ||= '0,4,7.7,12,15.3,18.1,22.6,28';
process.env.OUTPUT ||= process.env.FPS === '30'
  ? 'output/Mayora-Instagram-Reel-30s-draft.mp4'
  : 'output/Mayora-Instagram-Reel-30s-60fps-Regular.mp4';
require('./render-sales.cjs');
