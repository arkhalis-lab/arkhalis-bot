import 'dotenv/config';
import { Client, GatewayIntentBits, Collection, ChatInputCommandInteraction } from 'discord.js';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const token = process.env.DISCORD_TOKEN;
if (!token) throw new Error('DISCORD_TOKEN is not set in .env');

interface Command {
    data: any;
    execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
}

const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent]
});

const commands = new Collection<string, Command>();
const commandsPath = path.join(process.cwd(), 'src', 'commands');

console.log('[INIT] Loading commands from:', commandsPath);

if (fs.existsSync(commandsPath)) {
    const commandFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith('.ts') || f.endsWith('.js'));
    console.log('[INIT] Command files found:', commandFiles);

    for (const file of commandFiles) {
        const filePath = path.join(commandsPath, file);
        console.log('[INIT] Importing command file:', filePath);

        const commandModule = await import(pathToFileURL(filePath).href);
        const command = commandModule.default ?? commandModule;

        if (command?.data && command?.execute) {
            commands.set(command.data.name, command as Command);
            console.log(`[INIT] Command loaded: ${command.data.name}`);
        } else {
            console.warn(`[INIT] Command not loaded (missing data or execute): ${file}`);
        }
    }
}

// @ts-ignore
client.commands = commands;

client.on('clientReady', () => {
    console.log(`[READY] Logged in as ${client.user?.tag}`);
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    console.log(`[INTERACTION] Received command: ${interaction.commandName}`);

    // @ts-ignore
    const cmd = client.commands.get(interaction.commandName) as Command;
    if (!cmd) {
        console.warn(`[INTERACTION] Command not found: ${interaction.commandName}`);
        return;
    }

    console.log(`[INTERACTION] Executing command: ${interaction.commandName}`);

    try {
        await cmd.execute(interaction);
        console.log(`[INTERACTION] Command executed successfully: ${interaction.commandName}`);
    } catch (err) {
        console.error(`[ERROR] Command execution failed: ${interaction.commandName}`, err);
        if (interaction.replied || interaction.deferred) {
            await interaction.followUp({ content: "Erreur lors de l'exécution.", ephemeral: true });
        } else {
            await interaction.reply({ content: "Erreur lors de l'exécution.", ephemeral: true });
        }
    }
});

await client.login(token);
