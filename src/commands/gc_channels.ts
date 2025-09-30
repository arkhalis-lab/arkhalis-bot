import { SlashCommandBuilder, ChatInputCommandInteraction, ChannelType } from 'discord.js';
import { config } from "../config";

export const data = new SlashCommandBuilder()
    .setName('gc_channels')
    .setDescription('Supprime tous les channels et catégories inférieurs au rôle du bot, sauf ceux commençant par "_"');

export async function execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.guild) return;

    await interaction.deferReply({ flags: 64 });

    try {
        const botMember = interaction.guild.members.me;
        if (!botMember) return await interaction.editReply('Impossible de récupérer le membre du bot.');

        const channels = interaction.guild.channels.cache;

        let deletedCount = 0;

        for (const channel of channels.values()) {
            if (channel.type !== ChannelType.GuildCategory) {
                if (channel.name.startsWith('_')) continue;
                if (channel.parent && channel.parent.name.startsWith('_')) continue;
                if (!channel.permissionsFor(botMember)?.has('ManageChannels')) continue;

                try {
                    await channel.delete('Garbage collector channels command');
                    deletedCount++;
                    console.log(`[GC_CHANNELS] Supprimé: ${channel.name}`);
                } catch (err) {
                    console.warn(`[GC_CHANNELS] Impossible de supprimer le channel ${channel.name}:`, err);
                }
            }
        }

        for (const channel of channels.values()) {
            if (channel.type === ChannelType.GuildCategory) {
                if (channel.name.startsWith('_')) continue;

                const children = channels.filter(c => c.parentId === channel.id);
                const onlyUnderscore = children.size === 1 && children.first()!.name.startsWith('_');
                if (onlyUnderscore) continue;

                if (!channel.permissionsFor(botMember)?.has('ManageChannels')) continue;

                try {
                    await channel.delete('Garbage collector category command');
                    deletedCount++;
                    console.log(`[GC_CHANNELS] Catégorie supprimée: ${channel.name}`);
                } catch (err) {
                    console.warn(`[GC_CHANNELS] Impossible de supprimer la catégorie ${channel.name}:`, err);
                }
            }
        }

        await interaction.editReply(`✅ Suppression terminée. ${deletedCount} channels/catégories supprimés.`);
        console.log(`[GC_CHANNELS] Suppression terminée: ${deletedCount} channels/catégories.`);
    } catch (err) {
        console.error('[GC_CHANNELS] Erreur:', err);
        await interaction.editReply('❌ Une erreur est survenue lors de la suppression des channels.');
    }
}
