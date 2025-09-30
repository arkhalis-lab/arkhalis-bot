import { SlashCommandBuilder, ChatInputCommandInteraction } from 'discord.js';

export const data = new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Répond pong');

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
    await interaction.reply('Pong!');
}
