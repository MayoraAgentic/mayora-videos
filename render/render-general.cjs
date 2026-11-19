// The general film has a separate entry, score and output; the sales film stays intact.
process.env.FILM_ENTRY='Mayora General.html';
process.env.OUTPUT=process.env.OUTPUT||'Mayora-General-Demo-55s-v2.mp4';
process.env.SOURCE_AUDIO=process.env.SOURCE_AUDIO||'render/general-score.wav';
process.env.QA_DIR=process.env.QA_DIR||'render/qa/general';
if(process.env.PREVIEW&&!process.env.TIMES)process.env.TIMES='2.4,5.7,9.1,14.8,18.5,19.6,21.9,24.9,26.9,30.1,34.2,39.2,40.2,42.3,46.5,49.05,52';
require('./render-sales.cjs');
