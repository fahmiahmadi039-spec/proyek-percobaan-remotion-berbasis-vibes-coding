import {Config} from '@remotion/cli/config';
import {existsSync, readdirSync} from 'fs';
const base='/opt/pw-browsers';
const d=readdirSync(base).find(x=>x.startsWith('chromium_headless_shell-'));
if(d){const inner=readdirSync(`${base}/${d}`).find(x=>x.startsWith('chrome-headless-shell'));const p=`${base}/${d}/${inner}/chrome-headless-shell`;if(existsSync(p))Config.setBrowserExecutable(p);}
Config.setConcurrency(2);
