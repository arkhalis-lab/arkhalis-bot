// @ts-ignore

import fs from 'fs';
import path from 'path';

interface Config {
    prefixes: {
        structural: string;
        container: string;
    };
}

export let config = loadConfig();

function loadConfig(): Config {
    console.log('[CONFIG] Loading config.json');
    if (config) return config;


    const configPath = path.join(process.cwd(), 'config.json');
    if (!fs.existsSync(configPath)) throw new Error('config.json introuvable');

    const raw = fs.readFileSync(configPath, 'utf-8');
    config = JSON.parse(raw) as Config;

    if (!config.prefixes.structural || !config.prefixes.container) {
        throw new Error('config.json invalide: prefixes structural et container requis');
    }

    return config;
}


