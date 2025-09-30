import 'dotenv/config';
import { REST, Routes, SlashCommandBuilder } from 'discord.js';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
const guildId = process.env.GUILD_ID;

if (!token || !clientId) throw new Error('DISCORD_TOKEN and CLIENT_ID must be set in .env');

const commands: any[] = [];
const commandsPath = path.join(process.cwd(), 'src', 'commands');

if (fs.existsSync(commandsPath)) {
    const files = fs.readdirSync(commandsPath).filter(f => f.endsWith('.ts') || f.endsWith('.js'));

    for (const file of files) {
        const commandPath = pathToFileURL(path.join(commandsPath, file)).href;
        const commandModule = await import(commandPath);
        if (commandModule?.data) {
            commands.push(commandModule.data.toJSON());
        }
    }
}

const rest = new REST({ version: '10' }).setToken(token);

if (guildId) {
    await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
    console.log('Commands registered to guild', guildId);
} else {
    await rest.put(Routes.applicationCommands(clientId), { body: commands });
    console.log('Commands registered globally');
}
