import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setConcurrency(2);
Config.setOverwriteOutput(true);
// Bila chrome headless bawaan bermasalah:
// Config.setBrowserExecutable('/path/ke/chrome-headless-shell');
